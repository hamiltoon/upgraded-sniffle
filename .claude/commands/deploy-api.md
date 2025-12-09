---
description: Deploy the GraphQL API to Cloudflare Workers
---

Deploy the API to Cloudflare Workers.

Steps:
1. Navigate to the api directory
2. Run `npx wrangler deploy`
3. Verify deployment succeeds
4. Test the API at your deployed URL (shown in deployment output)

After deployment, update your web app's API URL in:
- `web/.env` (VITE_API_URL)
- `web/src/lib/auth.js` (if using hardcoded URLs)
