# GitHub App Setup Guide

This guide explains how to set up a GitHub App for the Retro Tool instead of using a Personal Access Token.

## Why Use a GitHub App?

**Advantages over Personal Access Token:**
- ✅ Fine-grained permissions per repository
- ✅ Separate identity from your personal account
- ✅ Better security with short-lived tokens
- ✅ Can be installed organization-wide
- ✅ Doesn't count against personal rate limits
- ✅ Automatic token refresh every hour

## Step 1: Create a GitHub App

1. Go to **https://github.com/settings/apps/new**

2. Fill in the basic information:
   - **GitHub App name**: `Retro Tool` (or `Retro Tool - YourUsername` if taken)
   - **Homepage URL**: `http://localhost:5173` (for development)
   - **Callback URL**: `http://localhost:5173`
   - **Setup URL**: Leave empty
   - **Webhook**: Uncheck "Active" (we don't need webhooks)

3. Set **Permissions**:

   **Repository permissions:**
   - **Contents**: Read and write ✓
     - Needed to: Create branches, commit files, read file contents
   - **Pull requests**: Read and write ✓
     - Needed to: Create PRs, merge PRs, update PR descriptions

   **Account permissions:**
   - **Email addresses**: Read-only ✓
     - Needed to: Get user email for commits

4. **Where can this GitHub App be installed?**
   - Select **"Only on this account"** (for personal use)
   - Or **"Any account"** (if you want to share it)

5. Click **"Create GitHub App"**

## Step 2: Note the App ID

After creating the app, you'll see the app settings page.

- **App ID** is displayed at the top of the page
- Copy this number (e.g., `12345`)

## Step 3: Generate a Private Key

1. Scroll down to the **"Private keys"** section
2. Click **"Generate a private key"**
3. A `.pem` file will be downloaded to your computer
4. **Important**: Keep this file secure! It's like a password.

## Step 4: Install the App

1. Click **"Install App"** in the left sidebar
2. Select your account
3. Choose **"Only select repositories"**
4. Select the `upgraded-sniffle` repository
5. Click **"Install"**

## Step 5: Get the Installation ID

After installation, you'll be redirected to a URL like:
```
https://github.com/settings/installations/XXXXX
```

The number at the end (`XXXXX`) is your **Installation ID**. Copy it.

## Step 6: Configure Environment Variables

Open `api/.dev.vars` and add your GitHub App credentials:

```bash
# GitHub Authentication - Choose ONE method:
# Option 2: GitHub App (recommended for production)
GITHUB_APP_ID=12345
GITHUB_APP_INSTALLATION_ID=67890
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA...
...your full private key content here...
...keep all the line breaks...
-----END RSA PRIVATE KEY-----"
```

**Important Notes:**
- The private key must be wrapped in quotes
- Keep all line breaks in the private key (don't make it one line)
- If using GitHub App, you can comment out or remove `GITHUB_TOKEN`

### How to Get Private Key Content

Open the downloaded `.pem` file in a text editor and copy the entire contents, including the `-----BEGIN RSA PRIVATE KEY-----` and `-----END RSA PRIVATE KEY-----` lines.

**Example:**
```bash
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA1234567890abcdefghijklmnopqrstuvwxyz...
...multiple lines...
...keep the formatting...
-----END RSA PRIVATE KEY-----"
```

## Step 7: Restart the API Server

After updating `.dev.vars`, restart your API server:

```bash
# Kill the running API server (Ctrl+C)
cd api
npm run dev
```

The server will now use GitHub App authentication instead of a Personal Access Token.

## Verification

To verify it's working:

1. Open http://localhost:5173 in your browser
2. Sign in with GitHub
3. Click "+ Start Retrospective"
4. You should see a new branch and PR created in your repository

Check the API logs - you should see no authentication errors.

## Troubleshooting

### "GitHub App authentication failed"

**Causes:**
- App ID is incorrect
- Installation ID is incorrect
- Private key format is wrong
- Private key quotes are missing

**Solution:**
- Double-check all three values
- Ensure private key includes the BEGIN/END lines
- Make sure private key is wrapped in quotes
- Check for extra spaces or line breaks

### "GitHub configuration missing"

**Cause:** Environment variables not loaded

**Solution:**
- Verify `.dev.vars` file is in the `api/` directory
- Restart the API server after changing `.dev.vars`
- Check for typos in variable names

### "Failed to create branch" or "Permission denied"

**Cause:** GitHub App doesn't have correct permissions

**Solution:**
1. Go to your GitHub App settings
2. Check **Repository permissions** → **Contents** is "Read and write"
3. Check **Repository permissions** → **Pull requests** is "Read and write"
4. If you changed permissions, reinstall the app on your repository

### Rate limit errors

GitHub Apps have their own rate limits (5000 requests/hour per installation).

**Solution:**
- This should be more than enough for development
- If you hit limits, wait an hour or use a PAT temporarily

## Switching Back to PAT

If you want to switch back to using a Personal Access Token:

1. Open `api/.dev.vars`
2. Comment out the GitHub App variables:
   ```bash
   # GITHUB_APP_ID=12345
   # GITHUB_APP_INSTALLATION_ID=67890
   # GITHUB_APP_PRIVATE_KEY="..."
   ```
3. Uncomment and set your PAT:
   ```bash
   GITHUB_TOKEN=ghp_your_token_here
   ```
4. Restart the API server

The code will automatically fall back to PAT authentication.

## Production Deployment

For production (Cloudflare Workers):

1. Set environment variables in Cloudflare dashboard or via wrangler:
   ```bash
   wrangler secret put GITHUB_APP_ID
   wrangler secret put GITHUB_APP_INSTALLATION_ID
   wrangler secret put GITHUB_APP_PRIVATE_KEY
   ```

2. Update your GitHub App settings:
   - **Homepage URL**: Your production URL
   - **Callback URL**: Your production URL

3. The private key will be stored securely as a Cloudflare secret

## Security Best Practices

1. **Never commit** the `.pem` file or private key to git
2. **Never share** your private key
3. **Rotate keys** if you suspect they've been compromised
4. **Use GitHub App** for production (more secure than PAT)
5. **Limit repository access** to only what's needed

## Additional Resources

- [GitHub Apps Documentation](https://docs.github.com/en/apps)
- [Authenticating with GitHub Apps](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app)
- [GitHub App Permissions](https://docs.github.com/en/rest/overview/permissions-required-for-github-apps)
