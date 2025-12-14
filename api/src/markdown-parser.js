/**
 * Markdown Parser
 *
 * Utilities for parsing and generating markdown files with YAML frontmatter.
 * Used for ticket files in retrospectives.
 */

import matter from 'gray-matter';
import { nanoid } from 'nanoid';

/**
 * Parse markdown file with frontmatter
 * @param {string} content - Raw markdown content
 * @returns {object} Parsed data and content
 */
export function parseMarkdown(content) {
  const { data, content: body } = matter(content);

  return {
    frontmatter: data,
    content: body.trim(),
  };
}

/**
 * Generate markdown file with frontmatter
 * @param {object} frontmatter - YAML frontmatter data
 * @param {string} content - Markdown content
 * @returns {string} Complete markdown file
 */
export function generateMarkdown(frontmatter, content) {
  return matter.stringify(content, frontmatter);
}

/**
 * Create a ticket markdown file
 * @param {object} params - Ticket parameters
 * @returns {object} Ticket data and markdown content
 */
export function createTicket({
  author,
  authorGithubId = null,
  authorType = 'github',
  category,
  content,
}) {
  const now = new Date().toISOString();
  const id = `ticket-${nanoid(10)}`;

  const frontmatter = {
    author,
    authorType,
    createdAt: now,
    updatedAt: now,
    category,
    id,
  };

  // Add GitHub ID if authenticated
  if (authorGithubId) {
    frontmatter.authorGithubId = authorGithubId;
  }

  const markdown = generateMarkdown(frontmatter, content);

  return {
    id,
    filename: `${Date.now()}-${id}.md`,
    content: markdown,
    frontmatter,
  };
}

/**
 * Update ticket content
 * @param {string} existingMarkdown - Current markdown content
 * @param {string} newContent - New ticket content
 * @returns {string} Updated markdown
 */
export function updateTicket(existingMarkdown, newContent) {
  const { frontmatter } = parseMarkdown(existingMarkdown);

  // Update timestamp
  frontmatter.updatedAt = new Date().toISOString();

  return generateMarkdown(frontmatter, newContent);
}

/**
 * Parse a ticket file
 * @param {string} markdown - Markdown content
 * @returns {object} Ticket object
 */
export function parseTicket(markdown) {
  const { frontmatter, content } = parseMarkdown(markdown);

  return {
    id: frontmatter.id,
    author: frontmatter.author,
    authorGithubId: frontmatter.authorGithubId || null,
    authorType: frontmatter.authorType,
    category: frontmatter.category,
    content,
    createdAt: frontmatter.createdAt,
    updatedAt: frontmatter.updatedAt,
  };
}

/**
 * Create initial metadata.json for a retro
 */
export function createRetroMetadata({
  id,
  creator,
  creatorGithubId,
  branch,
  prNumber = null,
  title = null,
}) {
  const now = new Date().toISOString();

  return {
    id,
    title: title || `Retrospective ${new Date().toLocaleDateString()}`,
    creator,
    creatorGithubId,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    status: 'adding-tickets',
    phase: 1,
    participants: [
      {
        name: creator,
        githubId: creatorGithubId,
        type: 'github',
        joinedAt: now,
      },
    ],
    branch,
    prNumber,
    settings: {
      votesPerParticipant: 5,
      allowGuestUsers: true,
      autoMergeOnClose: true,
    },
  };
}

/**
 * Create initial votes.json
 */
export function createVotesData() {
  return {};
}

/**
 * Create initial action-items.md
 */
export function createActionItemsMarkdown(retroTitle) {
  const date = new Date().toLocaleDateString();
  return `# Retrospective Action Items - ${date}\n\n${retroTitle}\n\n_No action items yet._\n`;
}

/**
 * Create a group JSON object
 */
export function createGroup({ name, createdBy }) {
  const now = new Date().toISOString();
  const id = `group-${nanoid(10)}`;

  return {
    id,
    name,
    createdBy,
    createdAt: now,
    tickets: [],
    votes: 0,
    comments: [],
    actionItems: [],
  };
}

/**
 * Create an action item
 */
export function createActionItem({
  title,
  description = null,
  assignee = null,
  createdBy,
  dueDate = null,
}) {
  const now = new Date().toISOString();
  const id = `action-${nanoid(10)}`;

  return {
    id,
    title,
    description,
    assignee,
    createdBy,
    createdAt: now,
    dueDate,
    status: 'open',
  };
}

/**
 * Add action item to action-items.md
 */
export function addActionItemToMarkdown(
  currentMarkdown,
  actionItem,
  groupName = null
) {
  let updated = currentMarkdown;

  // Remove "No action items yet" message if present
  updated = updated.replace('_No action items yet._\n', '');

  // Add group header if needed
  if (groupName && !updated.includes(`## ${groupName}`)) {
    updated += `\n## ${groupName}\n\n`;
  } else if (groupName) {
    // Find the group section
    const groupHeader = `## ${groupName}`;
    const groupIndex = updated.indexOf(groupHeader);
    if (groupIndex !== -1) {
      // Find the next group or end of file
      const afterHeader = updated.substring(groupIndex + groupHeader.length);
      const nextGroupIndex = afterHeader.indexOf('\n## ');
      const insertIndex = nextGroupIndex === -1
        ? updated.length
        : groupIndex + groupHeader.length + nextGroupIndex;

      // Insert action item
      const item = formatActionItem(actionItem);
      updated = updated.slice(0, insertIndex) + '\n' + item + updated.slice(insertIndex);
      return updated;
    }
  }

  // Add action item
  const item = formatActionItem(actionItem);
  updated += item + '\n';

  return updated;
}

/**
 * Format an action item as markdown
 */
function formatActionItem(actionItem) {
  const checkbox = actionItem.status === 'completed' ? '[x]' : '[ ]';
  let line = `- ${checkbox} ${actionItem.title}`;

  if (actionItem.assignee) {
    line += ` (@${actionItem.assignee})`;
  }

  if (actionItem.dueDate) {
    line += ` (due: ${actionItem.dueDate})`;
  }

  if (actionItem.description) {
    line += `\n  - ${actionItem.description}`;
  }

  line += `\n  - Created by: @${actionItem.createdBy}`;

  return line;
}
