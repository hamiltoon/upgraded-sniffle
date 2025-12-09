---
description: Test the GraphQL API with common queries
---

Test the GraphQL API with various queries and mutations.

Use curl or the GraphQL playground to test:

**Health Check:**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ health }"}'
```

**Get Current User (requires auth):**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"query": "{ me { id username email } }"}'
```

**Example Custom Query (after you add your schema):**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"query": "{ yourQuery { id field1 field2 } }"}'
```

**Example Mutation:**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"query": "mutation { yourMutation(input: { field: \"value\" }) { success } }"}'
```

**For production, replace with your deployed URL:**
```bash
curl -X POST https://your-api.your-subdomain.workers.dev/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ health }"}'
```

Or open the interactive GraphQL playground at:
- Local: http://localhost:8787/graphql
- Production: https://your-api.your-subdomain.workers.dev/graphql
