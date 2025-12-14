/**
 * Retrospective Service
 *
 * Business logic for retrospective operations.
 * Coordinates GitHub API calls and file parsing.
 */

import { GitHubService, generateRetroBranchName } from './github-service.js';
import {
  createTicket,
  updateTicket,
  parseTicket,
  createRetroMetadata,
  createVotesData,
  createActionItemsMarkdown,
  createGroup,
  createActionItem,
  addActionItemToMarkdown,
} from './markdown-parser.js';

const RETRO_BASE_PATH = '.retros';

/**
 * Retro Service Class
 */
export class RetroService {
  constructor(githubService) {
    this.github = githubService;
  }

  /**
   * Create a new retrospective
   */
  async createRetrospective(creator, creatorGithubId, title = null) {
    try {
      // Generate unique branch name
      const branchName = await generateRetroBranchName(this.github);
      const retroId = branchName.replace('retro/', '');

      // Create branch
      await this.github.createBranch(branchName);

      // Create initial metadata
      const metadata = createRetroMetadata({
        id: retroId,
        creator,
        creatorGithubId,
        branch: branchName,
        title,
      });

      // Create initial files
      const basePath = `${RETRO_BASE_PATH}/${retroId}`;

      // Commit metadata.json
      await this.github.createOrUpdateFile(
        `${basePath}/metadata.json`,
        JSON.stringify(metadata, null, 2),
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      // Create empty directories by adding .gitkeep files
      await this.github.createOrUpdateFile(
        `${basePath}/tickets/start/.gitkeep`,
        '',
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      await this.github.createOrUpdateFile(
        `${basePath}/tickets/stop/.gitkeep`,
        '',
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      await this.github.createOrUpdateFile(
        `${basePath}/tickets/continue/.gitkeep`,
        '',
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      await this.github.createOrUpdateFile(
        `${basePath}/groups/.gitkeep`,
        '',
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      // Create votes.json
      await this.github.createOrUpdateFile(
        `${basePath}/votes.json`,
        JSON.stringify(createVotesData(), null, 2),
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      // Create action-items.md
      await this.github.createOrUpdateFile(
        `${basePath}/action-items.md`,
        createActionItemsMarkdown(metadata.title),
        `Initialize retrospective: ${retroId}`,
        branchName
      );

      // Create pull request
      const prBody = this.generatePRBody(metadata);
      const pr = await this.github.createPullRequest(
        `Retrospective: ${metadata.title}`,
        prBody,
        branchName
      );

      // Update metadata with PR number
      metadata.prNumber = pr.number;
      metadata.prUrl = pr.html_url;

      await this.github.createOrUpdateFile(
        `${basePath}/metadata.json`,
        JSON.stringify(metadata, null, 2),
        `Add PR number to retrospective metadata`,
        branchName,
        (await this.github.getFileContent(`${basePath}/metadata.json`, branchName)).sha
      );

      return { success: true, metadata, pr };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get retrospective by ID
   */
  async getRetrospective(retroId) {
    try {
      const branchName = `retro/${retroId}`;
      const basePath = `${RETRO_BASE_PATH}/${retroId}`;

      // Get metadata
      const metadataFile = await this.github.getFileContent(
        `${basePath}/metadata.json`,
        branchName
      );

      if (!metadataFile) {
        return { success: false, error: 'Retrospective not found' };
      }

      const metadata = JSON.parse(metadataFile.content);

      // Get all tickets
      const tickets = await this.getAllTickets(retroId, branchName);

      // Get all groups
      const groups = await this.getAllGroups(retroId, branchName);

      // Get votes
      const votes = await this.getVotes(retroId, branchName);

      // Get action items
      const actionItems = await this.getActionItems(retroId, branchName);

      return {
        success: true,
        retro: {
          ...metadata,
          tickets,
          groups,
          votes,
          actionItems,
        },
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * List all retrospectives
   */
  async listRetrospectives() {
    try {
      const retroBranches = await this.github.listBranches('retro/');

      const retros = await Promise.all(
        retroBranches.map(async (branch) => {
          const retroId = branch.replace('retro/', '');
          const result = await this.getRetrospective(retroId);
          return result.success ? result.retro : null;
        })
      );

      return retros.filter(r => r !== null);
    } catch (error) {
      console.error('Failed to list retrospectives:', error);
      return [];
    }
  }

  /**
   * Add a ticket to a retrospective
   */
  async addTicket(retroId, author, authorGithubId, authorType, category, content) {
    try {
      const branchName = `retro/${retroId}`;
      const basePath = `${RETRO_BASE_PATH}/${retroId}`;

      // Create ticket
      const ticket = createTicket({
        author,
        authorGithubId,
        authorType,
        category,
        content,
      });

      // Save to git
      const ticketPath = `${basePath}/tickets/${category}/${ticket.filename}`;
      await this.github.createOrUpdateFile(
        ticketPath,
        ticket.content,
        `Add ticket: ${ticket.id}`,
        branchName
      );

      return { success: true, ticket: { ...ticket.frontmatter, content } };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Update a ticket
   */
  async updateTicketContent(retroId, ticketId, newContent) {
    try {
      const branchName = `retro/${retroId}`;
      const basePath = `${RETRO_BASE_PATH}/${retroId}`;

      // Find the ticket file
      const ticketFile = await this.findTicketFile(retroId, ticketId, branchName);

      if (!ticketFile) {
        return { success: false, error: 'Ticket not found' };
      }

      // Get current content
      const currentFile = await this.github.getFileContent(ticketFile.path, branchName);

      // Update content
      const updatedMarkdown = updateTicket(currentFile.content, newContent);

      // Save back to git
      await this.github.createOrUpdateFile(
        ticketFile.path,
        updatedMarkdown,
        `Update ticket: ${ticketId}`,
        branchName,
        currentFile.sha
      );

      const parsed = parseTicket(updatedMarkdown);

      return { success: true, ticket: parsed };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete a ticket
   */
  async deleteTicket(retroId, ticketId) {
    try {
      const branchName = `retro/${retroId}`;

      // Find the ticket file
      const ticketFile = await this.findTicketFile(retroId, ticketId, branchName);

      if (!ticketFile) {
        return { success: false, error: 'Ticket not found' };
      }

      // Get file to get SHA
      const file = await this.github.getFileContent(ticketFile.path, branchName);

      // Delete from git
      await this.github.deleteFile(
        ticketFile.path,
        `Delete ticket: ${ticketId}`,
        branchName,
        file.sha
      );

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Advance to next phase
   */
  async advancePhase(retroId) {
    try {
      const branchName = `retro/${retroId}`;
      const basePath = `${RETRO_BASE_PATH}/${retroId}`;

      // Get current metadata
      const metadataFile = await this.github.getFileContent(
        `${basePath}/metadata.json`,
        branchName
      );

      const metadata = JSON.parse(metadataFile.content);

      // Advance phase
      const phaseMap = {
        'adding-tickets': { phase: 2, status: 'grouping' },
        'grouping': { phase: 3, status: 'voting' },
        'voting': { phase: 4, status: 'discussing' },
        'discussing': { phase: 5, status: 'discussing' }, // Stay in discussing
      };

      const nextPhase = phaseMap[metadata.status];

      if (!nextPhase) {
        return { success: false, error: 'Cannot advance phase' };
      }

      metadata.phase = nextPhase.phase;
      metadata.status = nextPhase.status;
      metadata.updatedAt = new Date().toISOString();

      // Save updated metadata
      await this.github.createOrUpdateFile(
        `${basePath}/metadata.json`,
        JSON.stringify(metadata, null, 2),
        `Advance to phase: ${metadata.status}`,
        branchName,
        metadataFile.sha
      );

      return { success: true, metadata };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Close retrospective and merge PR
   */
  async closeRetrospective(retroId) {
    try {
      const branchName = `retro/${retroId}`;
      const basePath = `${RETRO_BASE_PATH}/${retroId}`;

      // Get metadata
      const metadataFile = await this.github.getFileContent(
        `${basePath}/metadata.json`,
        branchName
      );

      const metadata = JSON.parse(metadataFile.content);

      // Update status to completed
      metadata.status = 'completed';
      metadata.phase = 6;
      metadata.completedAt = new Date().toISOString();
      metadata.updatedAt = metadata.completedAt;

      // Save metadata
      await this.github.createOrUpdateFile(
        `${basePath}/metadata.json`,
        JSON.stringify(metadata, null, 2),
        `Close retrospective: ${retroId}`,
        branchName,
        metadataFile.sha
      );

      // Get stats for PR comment
      const stats = await this.getRetroStats(retroId, branchName);

      // Add comment to PR
      if (metadata.prNumber) {
        await this.github.addPRComment(
          metadata.prNumber,
          this.generateCompletionComment(stats)
        );

        // Merge PR
        await this.github.mergePullRequest(
          metadata.prNumber,
          `Retrospective completed: ${metadata.title}`,
          `Completed on ${new Date().toLocaleDateString()}\n\n${this.generateCompletionComment(stats)}`
        );
      }

      return { success: true, metadata };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Helper methods

  async getAllTickets(retroId, branchName) {
    const basePath = `${RETRO_BASE_PATH}/${retroId}`;
    const tickets = [];

    for (const category of ['start', 'stop', 'continue']) {
      const files = await this.github.listFiles(
        `${basePath}/tickets/${category}`,
        branchName
      );

      for (const file of files) {
        if (file.name === '.gitkeep') continue;

        const content = await this.github.getFileContent(file.path, branchName);
        const ticket = parseTicket(content.content);
        tickets.push(ticket);
      }
    }

    return tickets;
  }

  async getAllGroups(retroId, branchName) {
    const basePath = `${RETRO_BASE_PATH}/${retroId}`;
    const groups = [];

    const files = await this.github.listFiles(`${basePath}/groups`, branchName);

    for (const file of files) {
      if (file.name === '.gitkeep') continue;

      const content = await this.github.getFileContent(file.path, branchName);
      const group = JSON.parse(content.content);
      groups.push(group);
    }

    return groups;
  }

  async getVotes(retroId, branchName) {
    const basePath = `${RETRO_BASE_PATH}/${retroId}`;

    try {
      const content = await this.github.getFileContent(
        `${basePath}/votes.json`,
        branchName
      );
      return JSON.parse(content.content);
    } catch (error) {
      return {};
    }
  }

  async getActionItems(retroId, branchName) {
    const groups = await this.getAllGroups(retroId, branchName);
    const actionItems = [];

    for (const group of groups) {
      if (group.actionItems && group.actionItems.length > 0) {
        actionItems.push(...group.actionItems);
      }
    }

    return actionItems;
  }

  async findTicketFile(retroId, ticketId, branchName) {
    const basePath = `${RETRO_BASE_PATH}/${retroId}`;

    for (const category of ['start', 'stop', 'continue']) {
      const files = await this.github.listFiles(
        `${basePath}/tickets/${category}`,
        branchName
      );

      for (const file of files) {
        if (file.name.includes(ticketId)) {
          return file;
        }
      }
    }

    return null;
  }

  async getRetroStats(retroId, branchName) {
    const tickets = await this.getAllTickets(retroId, branchName);
    const groups = await this.getAllGroups(retroId, branchName);
    const actionItems = await this.getActionItems(retroId, branchName);

    return {
      ticketCount: tickets.length,
      groupCount: groups.length,
      actionItemCount: actionItems.length,
    };
  }

  generatePRBody(metadata) {
    return `# Retrospective: ${metadata.title}

**Status:** 🚧 In Progress - ${metadata.status}

**Started:** ${new Date(metadata.createdAt).toLocaleDateString()}

**Creator:** @${metadata.creator}

## Phases

1. ✅ Start - Create retrospective
2. ${metadata.phase >= 2 ? '✅' : '⏸️'} Add Tickets - Team adds feedback
3. ${metadata.phase >= 3 ? '✅' : '⏸️'} Group - Organize related tickets
4. ${metadata.phase >= 4 ? '✅' : '⏸️'} Vote - Prioritize topics
5. ${metadata.phase >= 5 ? '✅' : '⏸️'} Discuss - Talk through action items
6. ${metadata.phase >= 6 ? '✅' : '⏸️'} Close - Finalize and merge

---

_This retrospective is being conducted using the git-based retro tool._
`;
  }

  generateCompletionComment(stats) {
    return `## ✅ Retrospective Completed

**Summary:**
- 📝 ${stats.ticketCount} tickets created
- 📦 ${stats.groupCount} groups formed
- ✅ ${stats.actionItemCount} action items identified

Thank you all for participating!
`;
  }
}
