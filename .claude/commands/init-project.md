---
description: Initialize a new project from this template
---

Guide the user through initializing their project from this template:

1. Ask the user for their project details:
   - Project name
   - Project description
   - GitHub repository name (for deployment)

2. Update the following files with the project information:
   - `package.json` files (name, description)
   - `README.md` (project title and description)
   - `web/index.html` (title)
   - `web/src/components/Header.jsx` (app name and tagline)
   - `api/wrangler.toml` (worker name)
   - `.claude/settings.json` (project name and description)

3. Create `.env` files from `.env.example`:
   - Copy `web/.env.example` to `web/.env`
   - Copy `api/.env.example` to `api/.env`

4. Remind the user to:
   - Set up GitHub OAuth App
   - Generate JWT secret
   - Configure Cloudflare D1 database
   - Read TEMPLATE-GUIDE.md for next steps

5. Offer to help with any of these setup steps.
