/**
 * GitHub Service
 *
 * Handles all GitHub API operations for retrospective management.
 * All retro data is stored as files in git branches.
 */

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * GitHub Service Class
 * Provides methods for branch, file, and PR operations
 */
export class GitHubService {
  constructor(token, owner, repo) {
    this.token = token;
    this.owner = owner;
    this.repo = repo;
    this.headers = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  /**
   * Get the default branch SHA
   */
  async getDefaultBranchSHA() {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/git/refs/heads/main`,
      { headers: this.headers }
    );

    if (!response.ok) {
      throw new Error(`Failed to get default branch: ${response.statusText}`);
    }

    const data = await response.json();
    return data.object.sha;
  }

  /**
   * Create a new branch
   * @param {string} branchName - Name of the branch to create
   * @param {string} fromSHA - SHA to branch from (defaults to main)
   */
  async createBranch(branchName, fromSHA = null) {
    // Get main branch SHA if not provided
    const sha = fromSHA || await this.getDefaultBranchSHA();

    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/git/refs`,
      {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({
          ref: `refs/heads/${branchName}`,
          sha: sha,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to create branch: ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Check if a branch exists
   */
  async branchExists(branchName) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/git/refs/heads/${branchName}`,
      { headers: this.headers }
    );

    return response.ok;
  }

  /**
   * List all branches matching a pattern
   * @param {string} pattern - Branch pattern (e.g., 'retro/')
   */
  async listBranches(pattern = null) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/git/refs/heads`,
      { headers: this.headers }
    );

    if (!response.ok) {
      throw new Error(`Failed to list branches: ${response.statusText}`);
    }

    const refs = await response.json();
    const branches = refs.map(ref => ref.ref.replace('refs/heads/', ''));

    if (pattern) {
      return branches.filter(branch => branch.startsWith(pattern));
    }

    return branches;
  }

  /**
   * Get file content from a branch
   * @param {string} path - File path
   * @param {string} branch - Branch name
   */
  async getFileContent(path, branch) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/contents/${path}?ref=${branch}`,
      { headers: this.headers }
    );

    if (response.status === 404) {
      return null; // File doesn't exist
    }

    if (!response.ok) {
      throw new Error(`Failed to get file content: ${response.statusText}`);
    }

    const data = await response.json();

    // Decode base64 content
    const content = Buffer.from(data.content, 'base64').toString('utf-8');

    return {
      content,
      sha: data.sha,
    };
  }

  /**
   * List files in a directory
   * @param {string} path - Directory path
   * @param {string} branch - Branch name
   */
  async listFiles(path, branch) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/contents/${path}?ref=${branch}`,
      { headers: this.headers }
    );

    if (response.status === 404) {
      return []; // Directory doesn't exist
    }

    if (!response.ok) {
      throw new Error(`Failed to list files: ${response.statusText}`);
    }

    const files = await response.json();
    return files.map(file => ({
      name: file.name,
      path: file.path,
      type: file.type,
      sha: file.sha,
    }));
  }

  /**
   * Create or update a file in a branch
   * @param {string} path - File path
   * @param {string} content - File content
   * @param {string} message - Commit message
   * @param {string} branch - Branch name
   * @param {string} sha - Current file SHA (for updates)
   */
  async createOrUpdateFile(path, content, message, branch, sha = null) {
    const body = {
      message,
      content: Buffer.from(content).toString('base64'),
      branch,
    };

    if (sha) {
      body.sha = sha;
    }

    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/contents/${path}`,
      {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Failed to create/update file: ${error.message || response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Delete a file from a branch
   * @param {string} path - File path
   * @param {string} message - Commit message
   * @param {string} branch - Branch name
   * @param {string} sha - Current file SHA
   */
  async deleteFile(path, message, branch, sha) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/contents/${path}`,
      {
        method: 'DELETE',
        headers: this.headers,
        body: JSON.stringify({
          message,
          sha,
          branch,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to delete file: ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Create a pull request
   * @param {string} title - PR title
   * @param {string} body - PR description
   * @param {string} head - Source branch
   * @param {string} base - Target branch (default: main)
   */
  async createPullRequest(title, body, head, base = 'main') {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/pulls`,
      {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({
          title,
          body,
          head,
          base,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Failed to create PR: ${error.message || response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Get pull request by number
   */
  async getPullRequest(prNumber) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/pulls/${prNumber}`,
      { headers: this.headers }
    );

    if (!response.ok) {
      throw new Error(`Failed to get PR: ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Update pull request
   */
  async updatePullRequest(prNumber, updates) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/pulls/${prNumber}`,
      {
        method: 'PATCH',
        headers: this.headers,
        body: JSON.stringify(updates),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to update PR: ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Merge a pull request
   * @param {number} prNumber - PR number
   * @param {string} commitTitle - Merge commit title
   * @param {string} commitMessage - Merge commit message
   */
  async mergePullRequest(prNumber, commitTitle, commitMessage) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/pulls/${prNumber}/merge`,
      {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify({
          commit_title: commitTitle,
          commit_message: commitMessage,
          merge_method: 'squash', // Can be 'merge', 'squash', or 'rebase'
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Failed to merge PR: ${error.message || response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Add a comment to a pull request
   */
  async addPRComment(prNumber, body) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/issues/${prNumber}/comments`,
      {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ body }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to add PR comment: ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Get latest commit SHA for a branch
   */
  async getLatestCommitSHA(branch) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/git/refs/heads/${branch}`,
      { headers: this.headers }
    );

    if (!response.ok) {
      throw new Error(`Failed to get latest commit: ${response.statusText}`);
    }

    const data = await response.json();
    return data.object.sha;
  }

  /**
   * Compare two commits to get changes
   */
  async compareCommits(base, head) {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/compare/${base}...${head}`,
      { headers: this.headers }
    );

    if (!response.ok) {
      throw new Error(`Failed to compare commits: ${response.statusText}`);
    }

    return await response.json();
  }
}

/**
 * Helper function to generate next available retro branch name
 */
export async function generateRetroBranchName(githubService) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  let counter = 1;
  let branchName = `retro/${today}-${counter}`;

  while (await githubService.branchExists(branchName)) {
    counter++;
    branchName = `retro/${today}-${counter}`;
  }

  return branchName;
}
