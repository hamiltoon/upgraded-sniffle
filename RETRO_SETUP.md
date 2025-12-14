# Retrospective Tool - Setup Instructions

This guide will help you set up and run the git-based retrospective tool.

## Prerequisites

1. **GitHub Account** with a repository for storing retros
2. **GitHub Personal Access Token** with `repo` and `user:email` scopes
3. **GitHub OAuth App** (for authentication)
4. **Node.js 18+** installed

## Step 1: Configure GitHub Personal Access Token

1. Go to https://github.com/settings/tokens/new
2. Give it a name like "Retro Tool API"
3. Select scopes:
   - `repo` (Full control of private repositories)
   - `user:email` (Access user email addresses)
4. Click "Generate token"
5. **Copy the token** (starts with `ghp_`)

## Step 2: Configure GitHub OAuth App

1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - **Application name**: Retro Tool (Local Dev)
   - **Homepage URL**: `http://localhost:5173`
   - **Authorization callback URL**: `http://localhost:5173`
4. Click "Register application"
5. **Copy the Client ID**
6. Generate a **Client Secret** and copy it

## Step 3: Configure API Environment Variables

Edit `api/.dev.vars` and fill in your values:

```bash
# GitHub OAuth (from OAuth App)
GITHUB_CLIENT_ID=your_github_client_id_here
GITHUB_CLIENT_SECRET=your_github_client_secret_here

# GitHub Personal Access Token (from Step 1)
GITHUB_TOKEN=ghp_your_personal_access_token_here

# Repository for retrospectives (where retro branches will be created)
GITHUB_REPO_OWNER=your_github_username
GITHUB_REPO_NAME=upgraded-sniffle

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 32)

# Environment
ENVIRONMENT=development
```

## Step 4: Configure Frontend Environment Variables

Create `web/.env` with:

```bash
VITE_API_URL=http://localhost:8787/graphql
VITE_GITHUB_CLIENT_ID=your_github_client_id_here
VITE_REDIRECT_URL=http://localhost:5173
```

## Step 5: Install Dependencies

```bash
# Install API dependencies
cd api
npm install

# Install Web dependencies
cd ../web
npm install
```

## Step 6: Start the Development Servers

**Terminal 1 - API Server:**
```bash
cd api
npm run dev
```

The API will start at http://localhost:8787

**Terminal 2 - Web Server:**
```bash
cd web
npm run dev
```

The web app will start at http://localhost:5173

## Step 7: Test the Setup

1. Open http://localhost:5173 in your browser
2. Click "Sign in with GitHub"
3. Authorize the OAuth app
4. You should be redirected back and see "Welcome, [Your Name]!"
5. Click "+ Start Retrospective"
6. A new branch and PR should be created in your repository
7. The PR URL will open in a new tab

## Troubleshooting

### API won't start
- Check that all environment variables in `api/.dev.vars` are set
- Verify your GitHub token has the correct scopes
- Check the terminal for error messages

### OAuth callback fails
- Verify `VITE_GITHUB_CLIENT_ID` matches your OAuth app
- Ensure the callback URL in GitHub matches `http://localhost:5173`
- Check browser console for errors

### "Failed to create retrospective"
- Verify `GITHUB_TOKEN` has `repo` scope
- Check that `GITHUB_REPO_OWNER` and `GITHUB_REPO_NAME` are correct
- Ensure you have write access to the repository
- Check API terminal for detailed error messages

### Can't see retros list
- Open browser DevTools → Network tab
- Look for GraphQL requests
- Check for any 401/403 errors (authentication issues)
- Verify JWT_SECRET is set and matches between requests

## How It Works

1. **Start Retro**: Creates a branch `retro/YYYY-MM-DD-N` in your repository
2. **Branch Structure**: Contains `.retros/` folder with retro metadata and tickets
3. **Pull Request**: Automatically created and tracks the retro progress
4. **Git Storage**: All retro data stored as files (markdown tickets, JSON metadata)
5. **Real-time**: Changes committed to git, visible in PR

## Next Steps

After confirming the basic flow works:
- Add ticket creation UI
- Implement grouping, voting, and discussion phases
- Add real-time polling for multi-user collaboration
- Build retro board with Start/Stop/Continue columns

## Support

If you run into issues:
1. Check the terminal output for both API and web servers
2. Look at browser DevTools console
3. Verify all environment variables are correctly set
4. Ensure your GitHub token has the required permissions
