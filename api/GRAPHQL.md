# GraphQL API Reference

This template uses GraphQL for all client-server communication.

## Endpoints

- **Local Development**: `http://localhost:8787/graphql`
- **Production**: `https://your-worker-name.YOUR_SUBDOMAIN.workers.dev/graphql`
- **GraphQL Playground**: Visit the endpoint in your browser for interactive testing

## Authentication

Most queries and all mutations require authentication via JWT token in the Authorization header:

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" ...
```

Get a JWT token by completing the GitHub OAuth flow via the `authenticateGitHub` mutation.

## Schema

### User Type

Built-in user type for authentication:

```graphql
type User {
  id: ID!
  githubId: String!
  username: String!
  email: String
  avatarUrl: String
  name: String
  createdAt: String!
  lastLogin: String!
}
```

### Your Custom Types

TODO: Define your custom types in `src/schema.graphql`

Example:

```graphql
type Item {
  id: ID!
  name: String!
  description: String
  userId: String
  user: User
  createdAt: String!
  updatedAt: String
}
```

## Queries

### Built-in Queries

#### Health Check

Check if the API is running (no auth required):

```graphql
query {
  health
}
```

**Example curl:**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ health }"}'
```

**Response:**
```json
{
  "data": {
    "health": "GraphQL API is running on Cloudflare Workers"
  }
}
```

#### Get Current User

Get the authenticated user's profile (requires auth):

```graphql
query {
  me {
    id
    username
    email
    avatarUrl
    name
    createdAt
  }
}
```

**Example curl:**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"query": "{ me { id username email } }"}'
```

### Your Custom Queries

TODO: Add your queries to `src/schema.graphql` and implement in `src/resolvers.js`

Example:

```graphql
query {
  items {
    id
    name
    createdAt
  }
}

query {
  item(id: "abc123") {
    id
    name
    description
  }
}
```

## Mutations

### Built-in Mutations

#### GitHub OAuth Authentication

Exchange GitHub OAuth code for JWT token (no prior auth required):

```graphql
mutation {
  authenticateGitHub(code: "GITHUB_OAUTH_CODE") {
    success
    token
    user {
      id
      username
      email
    }
    error
  }
}
```

**Example curl:**
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "mutation { authenticateGitHub(code: \"abc123\") { success token error } }"}'
```

**Response:**
```json
{
  "data": {
    "authenticateGitHub": {
      "success": true,
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "user123",
        "username": "johndoe",
        "email": "john@example.com"
      },
      "error": null
    }
  }
}
```

### Your Custom Mutations

TODO: Add your mutations to `src/schema.graphql` and implement in `src/resolvers.js`

Example:

```graphql
mutation {
  createItem(input: { name: "My Item", description: "Description" }) {
    success
    id
    item {
      id
      name
    }
    error
  }
}

mutation {
  updateItem(id: "abc123", input: { name: "Updated Name" }) {
    success
    item {
      id
      name
    }
    error
  }
}

mutation {
  deleteItem(id: "abc123") {
    success
    error
  }
}
```

## Error Handling

All mutations return a response type with `success`, `error`, and optional data fields:

```graphql
type ItemResponse {
  success: Boolean!
  id: ID
  item: Item
  error: String
}
```

**Success response:**
```json
{
  "data": {
    "createItem": {
      "success": true,
      "id": "abc123",
      "item": { ... },
      "error": null
    }
  }
}
```

**Error response:**
```json
{
  "data": {
    "createItem": {
      "success": false,
      "id": null,
      "item": null,
      "error": "Unauthorized"
    }
  }
}
```

## Rate Limiting

Cloudflare Workers free tier includes:
- 100,000 requests per day
- 10ms CPU time per request

For higher limits, upgrade to the Workers Paid plan.

## CORS

CORS is pre-configured to allow requests from:
- Your GitHub Pages deployment
- Localhost (for development)

Update allowed origins in `src/index.js`:

```javascript
origin: 'https://yourusername.github.io'
```

## Testing

### Using GraphQL Playground

Visit your API endpoint in a browser to access the interactive GraphQL Playground.

### Using curl

Health check:
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ health }"}'
```

With authentication:
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"query": "{ me { username } }"}'
```

With variables:
```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"query": "mutation($input: ItemInput!) { createItem(input: $input) { success } }", "variables": {"input": {"name": "Test"}}}'
```

## Performance Optimization

- Queries are executed at the edge for low latency
- Database queries use prepared statements
- Indexes are defined for commonly queried fields
- Field-level resolvers allow efficient data fetching

## Best Practices

1. **Always require authentication** for queries that access user data
2. **Use input types** for mutations to ensure type safety
3. **Return success/error** responses from mutations
4. **Index frequently queried fields** in your database schema
5. **Limit query depth** to prevent overly complex queries
6. **Use DataLoader** for batch loading if implementing N+1 query patterns

## Next Steps

1. Define your GraphQL schema in `src/schema.graphql`
2. Implement resolvers in `src/resolvers.js`
3. Test locally with the GraphQL Playground
4. Deploy to production

See [TEMPLATE-GUIDE.md](../TEMPLATE-GUIDE.md) for detailed instructions.
