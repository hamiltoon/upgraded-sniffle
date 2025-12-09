# GraphQL API - Cloudflare Workers

GraphQL API template for full-stack applications, deployed on Cloudflare Workers with D1 database.

## Technology Stack

- **Platform**: Cloudflare Workers (Edge Computing)
- **GraphQL Server**: GraphQL Yoga v5
- **Database**: Cloudflare D1 (SQLite-compatible)
- **Authentication**: GitHub OAuth + JWT
- **Deployment**: Wrangler CLI

## Project Structure

```
api/
├── src/
│   ├── index.js          # Worker entry point
│   ├── schema.js         # GraphQL schema builder
│   ├── schema.graphql    # GraphQL type definitions (TODO: customize)
│   ├── resolvers.js      # GraphQL resolvers (TODO: implement)
│   ├── auth.js           # JWT utilities
│   └── auth-resolvers.js # GitHub OAuth flow
├── schema.sql            # D1 database schema (TODO: customize)
├── wrangler.toml         # Cloudflare configuration
├── package.json          # Dependencies
└── README.md             # This file
```

## Prerequisites

1. **Cloudflare Account** (free tier works great!)
   - Sign up at https://dash.cloudflare.com/sign-up

2. **Node.js** v18+ and npm

3. **Wrangler CLI**
   ```bash
   npm install -g wrangler
   # or use npx wrangler
   ```

4. **GitHub OAuth App** (for authentication)
   - Create at https://github.com/settings/developers

## Setup Instructions

### Step 1: Install Dependencies

```bash
cd api
npm install
```

### Step 2: Authenticate with Cloudflare

```bash
npx wrangler login
```

This will open your browser to authenticate.

### Step 3: Create D1 Database

```bash
npx wrangler d1 create your-database-name
```

**Important:** Copy the `database_id` from the output and update it in `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "your-database-name"
database_id = "YOUR_DATABASE_ID_HERE"  # ← Paste the ID here
```

### Step 4: Create Database Schema

```bash
npx wrangler d1 execute your-database-name --file=schema.sql --remote
```

This creates the `users` table and any custom tables you've defined.

### Step 5: Configure Secrets

Set up your environment secrets:

```bash
# JWT Secret for token signing
npx wrangler secret put JWT_SECRET
# Enter a random string (use: openssl rand -base64 32)

# GitHub OAuth credentials
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
```

### Step 6: Test Locally

For local development, create `.env` file from `.env.example`:

```bash
cp .env.example .env
# Edit .env with your values
```

Then start the dev server:

```bash
npm run dev
```

The API will be available at `http://localhost:8787/graphql`

Visit the GraphQL playground in your browser to test queries.

### Step 7: Deploy to Production

```bash
npm run deploy
# or
npx wrangler deploy
```

Your API will be deployed to: `https://your-worker-name.YOUR_SUBDOMAIN.workers.dev`

## Development Workflow

### Local Development

```bash
# Start dev server
npm run dev

# Test with curl
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ health }"}'
```

### Database Management

```bash
# Create a new database
npm run d1:create

# Run migrations
npm run d1:migrate

# Query the database directly
npx wrangler d1 execute your-database-name --command="SELECT * FROM users"
```

### Deployment Environments

This setup uses two environments:

1. **Local Development** - Uses `.wrangler/state/v3/d1` for local D1
2. **Production** - Uses remote D1 database on Cloudflare

## Customizing the API

### 1. Define Your Data Model

Edit `schema.sql` to add your tables:

```sql
CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 2. Update GraphQL Schema

Edit `src/schema.graphql`:

```graphql
type Item {
  id: ID!
  name: String!
  userId: String
  createdAt: String!
}

type Query {
  items: [Item!]!
}
```

### 3. Implement Resolvers

Edit `src/resolvers.js` to implement your queries and mutations. Follow the commented examples.

### 4. Deploy

```bash
npm run deploy
```

## Environment Variables

Set these via `wrangler secret put`:

- `JWT_SECRET` - Secret for signing JWT tokens (required)
- `GITHUB_CLIENT_ID` - GitHub OAuth App ID (required)
- `GITHUB_CLIENT_SECRET` - GitHub OAuth App Secret (required)

## CORS Configuration

CORS is configured in `src/index.js`. Update allowed origins for your deployment:

```javascript
origin: 'https://yourusername.github.io',
```

## Performance

Cloudflare Workers offer:
- **Global edge network** - Low latency worldwide
- **Auto-scaling** - Handles traffic spikes automatically
- **No cold starts** - Fast response times
- **Free tier** - 100,000 requests/day

## Monitoring

View analytics in Cloudflare Dashboard:
1. Go to Workers & Pages
2. Select your worker
3. View Analytics tab

Metrics include:
- Requests per second
- CPU time usage
- Error rates
- Response times

## Troubleshooting

### Database not found
- Check `database_id` in `wrangler.toml` matches your D1 database
- Verify database exists: `npx wrangler d1 list`

### Authentication errors
- Verify secrets are set: `npx wrangler secret list`
- Check GitHub OAuth App settings match your URLs

### CORS errors
- Update allowed origins in `src/index.js`
- Ensure credentials are properly configured

## Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [D1 Database Docs](https://developers.cloudflare.com/d1/)
- [GraphQL Yoga Docs](https://the-guild.dev/graphql/yoga-server)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/wrangler/)

## Next Steps

1. Customize `schema.sql` with your data model
2. Update `schema.graphql` with your GraphQL types
3. Implement resolvers in `resolvers.js`
4. Deploy and test!

See [TEMPLATE-GUIDE.md](../TEMPLATE-GUIDE.md) for detailed customization instructions.
