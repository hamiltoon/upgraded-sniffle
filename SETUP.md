# Setup Guide

Step-by-step guide to configure and deploy this template.

## Prerequisites

- Node.js 18+ installed
- GitHub account
- Cloudflare account (free tier works)
- Git installed

## Step 1: Clone and Setup

```bash
git clone <your-repo-url>
cd <your-repo-name>
```

## Step 2: Configure GitHub OAuth

1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: Your App Name
   - **Homepage URL**: `https://yourusername.github.io/your-repo/`
   - **Authorization callback URL**: `https://yourusername.github.io/your-repo/`
4. Click "Register application"
5. Copy the **Client ID**
6. Generate a **Client Secret** and copy it

## Step 3: Update Configuration Files

### Web App Configuration

**`web/src/lib/auth.js`**:
```javascript
const API_URL = 'https://your-api-name.your-subdomain.workers.dev/graphql';
const GITHUB_CLIENT_ID = 'paste-your-client-id-here';
const REDIRECT_URL = 'https://yourusername.github.io/your-repo/';
```

**`web/vite.config.js`**:
```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ...
});
```

**`web/index.html`**:
Update the title tag with your app name.

### API Configuration

**`api/wrangler.toml`**:
```toml
name = "your-api-name"
database_name = "your-database-name"
database_id = "will-be-filled-after-d1-create"
```

## Step 4: Install Dependencies

```bash
# Web app
cd web
npm install

# API
cd ../api
npm install
```

## Step 5: Setup Cloudflare D1 Database

```bash
cd api

# Login to Cloudflare
npx wrangler login

# Create D1 database
npx wrangler d1 create your-database-name

# Copy the database_id from the output and update wrangler.toml
# Then initialize the database schema
npx wrangler d1 execute your-database-name --file=schema.sql --remote

# Set GitHub OAuth secret
npx wrangler secret put GITHUB_CLIENT_SECRET
# Paste your GitHub OAuth client secret when prompted

# Set JWT secret (generate a random string)
npx wrangler secret put JWT_SECRET
# Paste a random string (e.g., use: openssl rand -base64 32)
```

## Step 6: Deploy API

```bash
cd api
npx wrangler deploy
```

Copy the deployment URL (e.g., `https://your-api-name.your-subdomain.workers.dev`)

Update `web/src/lib/auth.js` with this URL (add `/graphql` to the end).

## Step 7: Enable GitHub Pages

1. Go to your GitHub repository settings
2. Navigate to "Pages" in the left sidebar
3. Under "Build and deployment":
   - Source: "GitHub Actions"
4. Save

## Step 8: Deploy Web App

```bash
cd web
npm run build

# Commit and push to trigger deployment
git add .
git commit -m "Initial setup"
git push origin main
```

GitHub Actions will automatically deploy to GitHub Pages.

## Step 9: Test

1. Visit `https://yourusername.github.io/your-repo/`
2. Click "Sign in with GitHub"
3. Authorize the OAuth app
4. You should be redirected back and signed in

## Step 10: Customize

### Update Branding

- **Header**: Edit `web/src/components/Header.jsx`
- **Page Title**: Edit `web/index.html`
- **Colors**: Edit `web/src/index.css` CSS variables

### Add Your Data Model

1. Update `api/schema.sql` with your tables
2. Run migration: `npx wrangler d1 execute your-database-name --file=schema.sql --remote`
3. Update `api/src/schema.graphql` with your GraphQL types
4. Update `api/src/resolvers.js` with your logic
5. Update `web/src/lib/api.js` with your queries

## Troubleshooting

### OAuth Errors

- Verify GitHub OAuth app callback URL matches your deployment URL exactly
- Check that `GITHUB_CLIENT_SECRET` is set in Cloudflare Workers secrets
- Ensure `REDIRECT_URL` in `web/src/lib/auth.js` matches OAuth app settings

### API Errors

- Check Cloudflare Workers logs: `cd api && npx wrangler tail`
- Verify database is initialized: `npx wrangler d1 execute your-database-name --command "SELECT * FROM users LIMIT 1"`
- Ensure JWT_SECRET is set: `npx wrangler secret list`

### Deployment Issues

- Check GitHub Actions logs in your repository's "Actions" tab
- Verify `vite.config.js` base path matches repository name
- Ensure GitHub Pages is enabled and set to "GitHub Actions"

## Next Steps

- Review the [README.md](README.md) for full documentation
- Explore `.claude/commands/` for helpful development commands
- Check `.claude/prompts/` for code templates
- Read `web/README.md` for frontend development guide
- Read `api/README.md` for backend development guide

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review Cloudflare Workers documentation
3. Check GitHub Actions logs
4. Review browser console for frontend errors
