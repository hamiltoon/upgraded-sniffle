/**
 * Retrospective GraphQL Resolvers
 */

import { GitHubService } from './github-service.js';
import { RetroService } from './retro-service.js';
import { getCachedInstallationToken } from './github-app-auth.js';

/**
 * Get GitHub token from user context
 * Supports both Personal Access Token and GitHub App authentication
 */
async function getGitHubToken(context) {
  const env = context.env || process.env;

  // Check if using GitHub App
  const appId = env.GITHUB_APP_ID;
  const privateKey = env.GITHUB_APP_PRIVATE_KEY;
  const installationId = env.GITHUB_APP_INSTALLATION_ID;

  if (appId && privateKey && installationId) {
    // Use GitHub App authentication
    try {
      const token = await getCachedInstallationToken(appId, privateKey, installationId);
      return token;
    } catch (error) {
      console.error('Failed to get GitHub App token:', error);
      throw new Error('GitHub App authentication failed');
    }
  }

  // Fall back to Personal Access Token
  const pat = env.GITHUB_TOKEN;
  if (!pat) {
    throw new Error('GitHub authentication not configured. Set either GITHUB_TOKEN or GitHub App credentials.');
  }

  return pat;
}

/**
 * Get GitHub repo info
 */
function getGitHubRepo(context) {
  return {
    owner: context.env.GITHUB_REPO_OWNER || process.env.GITHUB_REPO_OWNER,
    repo: context.env.GITHUB_REPO_NAME || process.env.GITHUB_REPO_NAME,
  };
}

/**
 * Create RetroService instance from context
 */
async function createRetroService(context) {
  const token = await getGitHubToken(context);
  const { owner, repo } = getGitHubRepo(context);

  if (!token || !owner || !repo) {
    throw new Error('GitHub configuration missing');
  }

  const githubService = new GitHubService(token, owner, repo);
  return new RetroService(githubService);
}

/**
 * Get user from context (requires authentication)
 */
async function getAuthenticatedUser(context) {
  // Get user from database using auth token
  const { getUserFromToken } = await import('./auth.js');

  const userId = await getUserFromToken(
    context.request.headers.get('Authorization'),
    context.env.JWT_SECRET
  );

  if (!userId) {
    throw new Error('Authentication required');
  }

  // Get user details from database
  const result = await context.env.DB
    .prepare('SELECT * FROM users WHERE id = ?')
    .bind(userId)
    .first();

  if (!result) {
    throw new Error('User not found');
  }

  return {
    id: result.id,
    githubId: parseInt(result.github_id),
    username: result.username,
    email: result.email,
    avatarUrl: result.avatar_url,
    name: result.name,
  };
}

/**
 * Transform retro data for GraphQL response
 */
function transformRetro(retroData, users) {
  return {
    id: retroData.id,
    title: retroData.title,
    creator: users[retroData.creatorGithubId] || {
      id: String(retroData.creatorGithubId),
      name: retroData.creator,
      username: retroData.creator,
    },
    createdAt: retroData.createdAt,
    completedAt: retroData.completedAt,
    updatedAt: retroData.updatedAt,
    status: retroData.status.toUpperCase().replace(/-/g, '_'),
    phase: retroData.phase,
    branch: retroData.branch,
    prNumber: retroData.prNumber,
    prUrl: retroData.prUrl,
    participants: retroData.participants || [],
    tickets: retroData.tickets || [],
    groups: retroData.groups || [],
    actionItems: retroData.actionItems || [],
    settings: retroData.settings || {
      votesPerParticipant: 5,
      allowGuestUsers: true,
      autoMergeOnClose: true,
    },
  };
}

export const retroResolvers = {
  Query: {
    /**
     * Get all retrospectives
     */
    retrospectives: async (_, __, context) => {
      try {
        const retroService = await createRetroService(context);
        const retros = await retroService.listRetrospectives();

        // Transform for GraphQL
        return retros.map(retro => transformRetro(retro, {}));
      } catch (error) {
        console.error('Failed to list retrospectives:', error);
        return [];
      }
    },

    /**
     * Get a specific retrospective
     */
    retrospective: async (_, { id }, context) => {
      try {
        const retroService = await createRetroService(context);
        const result = await retroService.getRetrospective(id);

        if (!result.success) {
          return null;
        }

        return transformRetro(result.retro, {});
      } catch (error) {
        console.error('Failed to get retrospective:', error);
        return null;
      }
    },

    /**
     * Get active retrospectives (not completed)
     */
    activeRetrospectives: async (_, __, context) => {
      try {
        const retroService = await createRetroService(context);
        const retros = await retroService.listRetrospectives();

        // Filter for active retros
        const active = retros.filter(retro => retro.status !== 'completed');

        return active.map(retro => transformRetro(retro, {}));
      } catch (error) {
        console.error('Failed to list active retrospectives:', error);
        return [];
      }
    },
  },

  Mutation: {
    /**
     * Create a new retrospective
     */
    createRetrospective: async (_, { input }, context) => {
      try {
        const user = await getAuthenticatedUser(context);
        const retroService = await createRetroService(context);

        const result = await retroService.createRetrospective(
          user.username,
          user.githubId,
          input?.title
        );

        if (!result.success) {
          return {
            success: false,
            retro: null,
            error: result.error,
          };
        }

        return {
          success: true,
          retro: transformRetro(result.metadata, { [user.githubId]: user }),
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          retro: null,
          error: error.message,
        };
      }
    },

    /**
     * Advance to next phase
     */
    advancePhase: async (_, { retroId }, context) => {
      try {
        await getAuthenticatedUser(context);
        const retroService = await createRetroService(context);

        const result = await retroService.advancePhase(retroId);

        if (!result.success) {
          return {
            success: false,
            retro: null,
            error: result.error,
          };
        }

        return {
          success: true,
          retro: transformRetro(result.metadata, {}),
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          retro: null,
          error: error.message,
        };
      }
    },

    /**
     * Close retrospective
     */
    closeRetrospective: async (_, { retroId }, context) => {
      try {
        const user = await getAuthenticatedUser(context);
        const retroService = await createRetroService(context);

        // Get retro to check creator
        const retroResult = await retroService.getRetrospective(retroId);
        if (!retroResult.success) {
          return {
            success: false,
            retro: null,
            error: 'Retrospective not found',
          };
        }

        // Check if user is creator
        if (retroResult.retro.creatorGithubId !== user.githubId) {
          return {
            success: false,
            retro: null,
            error: 'Only the creator can close the retrospective',
          };
        }

        const result = await retroService.closeRetrospective(retroId);

        if (!result.success) {
          return {
            success: false,
            retro: null,
            error: result.error,
          };
        }

        return {
          success: true,
          retro: transformRetro(result.metadata, { [user.githubId]: user }),
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          retro: null,
          error: error.message,
        };
      }
    },

    /**
     * Add a ticket
     */
    addTicket: async (_, { input }, context) => {
      try {
        let author, authorGithubId, authorType;

        // Try to get authenticated user
        try {
          const user = await getAuthenticatedUser(context);
          author = user.username;
          authorGithubId = user.githubId;
          authorType = 'github';
        } catch (error) {
          // Guest user
          if (!input.guestName) {
            return {
              success: false,
              ticket: null,
              error: 'Guest name required for unauthenticated users',
            };
          }
          author = input.guestName;
          authorGithubId = null;
          authorType = 'guest';
        }

        const retroService = await createRetroService(context);

        const result = await retroService.addTicket(
          input.retroId,
          author,
          authorGithubId,
          authorType,
          input.category.toLowerCase(),
          input.content
        );

        if (!result.success) {
          return {
            success: false,
            ticket: null,
            error: result.error,
          };
        }

        return {
          success: true,
          ticket: result.ticket,
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          ticket: null,
          error: error.message,
        };
      }
    },

    /**
     * Update a ticket
     */
    updateTicket: async (_, { input }, context) => {
      try {
        const retroService = await createRetroService(context);

        const result = await retroService.updateTicketContent(
          input.retroId,
          input.ticketId,
          input.content
        );

        if (!result.success) {
          return {
            success: false,
            ticket: null,
            error: result.error,
          };
        }

        return {
          success: true,
          ticket: result.ticket,
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          ticket: null,
          error: error.message,
        };
      }
    },

    /**
     * Delete a ticket
     */
    deleteTicket: async (_, { retroId, ticketId }, context) => {
      try {
        const retroService = await createRetroService(context);

        const result = await retroService.deleteTicket(retroId, ticketId);

        if (!result.success) {
          return {
            success: false,
            retro: null,
            error: result.error,
          };
        }

        // Fetch updated retro
        const retroResult = await retroService.getRetrospective(retroId);

        return {
          success: true,
          retro: retroResult.success ? transformRetro(retroResult.retro, {}) : null,
          error: null,
        };
      } catch (error) {
        return {
          success: false,
          retro: null,
          error: error.message,
        };
      }
    },

    // TODO: Implement remaining mutations
    // - createGroup
    // - updateGroup
    // - deleteGroup
    // - vote
    // - unvote
    // - addComment
    // - createActionItem
  },
};
