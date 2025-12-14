// GraphQL Resolvers for Cloudflare D1
import { getUserFromToken } from './auth.js';
import { retroResolvers } from './retro-resolvers.js';

// Helper function to generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function createResolvers(db, env) {
  //  Prepare context with user lookup helper
  const getUserContext = async (request) => {
    const userId = await getUserFromToken(
      request.headers.get('Authorization'),
      env.JWT_SECRET
    );

    if (!userId) {
      return null;
    }

    const result = await db
      .prepare('SELECT * FROM users WHERE id = ?')
      .bind(userId)
      .first();

    if (!result) {
      return null;
    }

    return {
      id: result.id,
      githubId: parseInt(result.github_id),
      username: result.username,
      email: result.email,
      avatarUrl: result.avatar_url,
      name: result.name,
      createdAt: result.created_at,
      lastLogin: result.last_login,
    };
  };

  // Merge retro resolvers with base resolvers
  const baseResolvers = {
    Query: {
      health: () => 'GraphQL API is running on Cloudflare Workers with Retro support',

      me: async (_, __, context) => {
        return await getUserContext(context.request);
      },

      // Retro queries - these will be merged from retroResolvers
      ...retroResolvers.Query,
    },

    Mutation: {
      // Retro mutations - these will be merged from retroResolvers
      ...retroResolvers.Mutation,
    },
  };

  return baseResolvers;
}
