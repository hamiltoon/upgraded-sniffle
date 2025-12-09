# Architecture Documentation

This document explains the architecture, data flow, and design decisions of this full-stack template.

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Component Architecture](#component-architecture)
4. [Data Flow](#data-flow)
5. [Authentication Flow](#authentication-flow)
6. [Deployment Architecture](#deployment-architecture)
7. [Technology Stack](#technology-stack)
8. [Design Decisions](#design-decisions)

---

## System Overview

This is a full-stack application template consisting of:
- **Frontend**: React SPA (Single Page Application) built with Vite
- **Backend**: GraphQL API running on Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite-compatible serverless database)
- **Authentication**: GitHub OAuth 2.0 with JWT tokens
- **Deployment**: GitHub Pages (frontend) + Cloudflare Workers (backend)

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User's Browser                           │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    React Application                        │ │
│  │                                                              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │ │
│  │  │   App    │  │  Header  │  │   Auth   │  │    API   │  │ │
│  │  │Component │  │Component │  │  Library │  │  Client  │  │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │ │
│  │                                                              │ │
│  │  Built with Vite, deployed to GitHub Pages                 │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Cloudflare Network                          │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                  Cloudflare Worker                          │ │
│  │                                                              │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │ │
│  │  │  GraphQL    │  │  Resolvers  │  │    Auth     │        │ │
│  │  │   Yoga      │  │             │  │  Handlers   │        │ │
│  │  └─────────────┘  └─────────────┘  └─────────────┘        │ │
│  │         │                  │                  │             │ │
│  │         └──────────────────┴──────────────────┘             │ │
│  │                            │                                 │ │
│  └────────────────────────────┼─────────────────────────────────┘ │
│                               │                                   │
│                               ▼                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                  Cloudflare D1 Database                     │ │
│  │                   (SQLite-compatible)                        │ │
│  │                                                              │ │
│  │  ┌──────────┐                                               │ │
│  │  │  users   │  User authentication data                     │ │
│  │  └──────────┘                                               │ │
│  │                                                              │ │
│  │  ┌──────────┐                                               │ │
│  │  │your_table│  Your application data (TODO)                 │ │
│  │  └──────────┘                                               │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ OAuth Flow
                              ▼
                   ┌────────────────────┐
                   │   GitHub OAuth     │
                   │      Service       │
                   └────────────────────┘
```

---

## Component Architecture

### Frontend Components

```
web/
├── src/
│   ├── App.jsx                    # Main application component
│   ├── main.jsx                   # Application entry point
│   ├── components/
│   │   ├── Header.jsx             # Top navigation and auth UI
│   │   ├── ErrorBoundary.jsx      # Error handling wrapper
│   │   └── [YourComponents].jsx  # Your custom components
│   ├── lib/
│   │   ├── auth.js                # Authentication utilities
│   │   └── api.js                 # GraphQL API client
│   └── [styles]
└── index.html                     # HTML entry point
```

### Backend Structure

```
api/
├── src/
│   ├── index.js                   # Worker entry point
│   ├── schema.js                  # GraphQL schema builder
│   ├── schema.graphql             # GraphQL type definitions
│   ├── resolvers.js               # Query/Mutation resolvers
│   ├── auth.js                    # JWT utilities
│   └── auth-resolvers.js          # OAuth flow handlers
├── schema.sql                     # Database schema
└── wrangler.toml                  # Cloudflare configuration
```

---

## Data Flow

### Query Flow (Reading Data)

```
┌─────────┐
│ Browser │
└────┬────┘
     │ 1. User action triggers data fetch
     ▼
┌─────────────┐
│ React App   │
└────┬────────┘
     │ 2. Call API function (e.g., loadTasks())
     ▼
┌──────────────┐
│  api.js      │ 3. Build GraphQL query
│ fetchGraphQL │    Add Authorization header
└────┬─────────┘
     │ 4. POST to /graphql endpoint
     ▼
┌──────────────────┐
│ Cloudflare       │ 5. Worker receives request
│ Worker           │    GraphQL Yoga parses query
└────┬─────────────┘
     │ 6. Execute resolver
     ▼
┌──────────────┐
│ Resolvers.js │ 7. Verify JWT token
│              │    Extract user ID
└────┬─────────┘
     │ 8. Query database
     ▼
┌──────────────┐
│ D1 Database  │ 9. Execute SQL query
└────┬─────────┘
     │ 10. Return results
     ▼
┌──────────────┐
│ Resolver     │ 11. Transform to GraphQL format
└────┬─────────┘
     │ 12. Return response
     ▼
┌──────────────┐
│ React App    │ 13. Update state
└────┬─────────┘     Render UI
     ▼
┌─────────┐
│ Browser │ 14. Display data to user
└─────────┘
```

### Mutation Flow (Writing Data)

```
User Action → React Component → API Function → GraphQL Mutation
     ↓
Cloudflare Worker → Validate Auth → Execute Resolver
     ↓
Database Write → Return Response → Update React State → Re-render UI
```

---

## Authentication Flow

### Initial Authentication (GitHub OAuth)

```
┌─────────┐
│  User   │
└────┬────┘
     │ 1. Click "Sign in with GitHub"
     ▼
┌─────────────┐
│ React App   │ 2. Generate state token
│  auth.js    │    Store in sessionStorage
└────┬────────┘
     │ 3. Redirect to GitHub OAuth
     │    with client_id and state
     ▼
┌──────────────┐
│   GitHub     │ 4. User authorizes app
│    OAuth     │
└────┬─────────┘
     │ 5. Redirect back with code and state
     ▼
┌─────────────┐
│ React App   │ 6. Verify state matches
│ (callback)  │    Extract code from URL
└────┬────────┘
     │ 7. Send code to API
     ▼
┌──────────────────┐
│ GraphQL API      │ 8. authenticateGitHub mutation
│ auth-resolvers   │
└────┬─────────────┘
     │ 9. Exchange code for GitHub access token
     ▼
┌──────────────┐
│   GitHub     │ 10. Return access token
│     API      │
└────┬─────────┘
     │ 11. Fetch user profile
     ▼
┌──────────────┐
│ auth-        │ 12. Create or update user in D1
│ resolvers    │     Generate JWT token
└────┬─────────┘
     │ 13. Return { token, user }
     ▼
┌─────────────┐
│ React App   │ 14. Store token in localStorage
│             │     Store user in state
└────┬────────┘
     │ 15. Remove code from URL
     ▼
┌─────────┐
│  User   │ 16. Now authenticated!
└─────────┘
```

### Authenticated Requests

```
┌─────────────┐
│ React App   │ 1. User makes request
└────┬────────┘
     │ 2. Add Authorization: Bearer <token>
     ▼
┌──────────────┐
│ GraphQL API  │ 3. Extract token from header
│              │    Verify JWT signature
└────┬─────────┘
     │ 4. Decode token to get user ID
     ▼
┌──────────────┐
│  Resolver    │ 5. Use user ID in queries
│              │    Ensure user owns data
└────┬─────────┘
     │ 6. Return data
     ▼
┌─────────────┐
│ React App   │ 7. Display data
└─────────────┘
```

### Token Refresh Strategy

- JWT tokens are stored in localStorage
- No automatic expiration (you can add this)
- User must sign in again if token is invalid
- Token is sent with every API request

---

## Deployment Architecture

### Development Environment

```
┌──────────────────┐         ┌──────────────────┐
│   localhost:5173 │         │   localhost:8787 │
│                  │  HTTP   │                  │
│   Vite Dev       ├────────►│  Wrangler Dev    │
│   Server         │         │  Server          │
│                  │         │                  │
│  (React app)     │         │  (GraphQL API)   │
└──────────────────┘         └────────┬─────────┘
                                      │
                                      ▼
                             ┌──────────────────┐
                             │  Local D1        │
                             │  Database        │
                             │  (.wrangler/     │
                             │   state/)        │
                             └──────────────────┘
```

### Production Environment

```
┌────────────────────────────────────────┐
│         GitHub Pages                   │
│  https://user.github.io/repo-name/     │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │   Static React Bundle            │ │
│  │   (HTML, CSS, JS)                │ │
│  └──────────────────────────────────┘ │
└──────────────┬─────────────────────────┘
               │ HTTPS requests
               ▼
┌────────────────────────────────────────┐
│    Cloudflare Workers Global Network   │
│  https://api.workers.dev/              │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │   GraphQL Worker                 │ │
│  │   (Deployed to edge locations)   │ │
│  └──────────────┬───────────────────┘ │
│                 │                      │
│                 ▼                      │
│  ┌──────────────────────────────────┐ │
│  │   Production D1 Database         │ │
│  │   (Distributed globally)         │ │
│  └──────────────────────────────────┘ │
└────────────────────────────────────────┘
```

### CI/CD Pipeline

```
┌─────────────┐
│  git push   │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│  GitHub Actions  │
│  (.github/       │
│   workflows/     │
│   deploy.yml)    │
└──────┬───────────┘
       │
       ├─────► Build web app (npm run build)
       │
       ├─────► Deploy to GitHub Pages
       │
       └─────► (Manual: Deploy API via wrangler)
```

---

## Technology Stack

### Frontend

| Technology | Purpose | Why |
|-----------|---------|-----|
| React 18 | UI framework | Component-based, popular, great ecosystem |
| Vite | Build tool | Fast development, modern bundler |
| Radix UI | Component library | Accessible, unstyled primitives |
| Modern CSS | Styling | CSS variables for theming |

### Backend

| Technology | Purpose | Why |
|-----------|---------|-----|
| Cloudflare Workers | Runtime | Edge computing, global distribution |
| GraphQL Yoga | GraphQL server | Lightweight, modern, easy to use |
| Cloudflare D1 | Database | Serverless SQLite, zero config |
| JWT | Authentication | Stateless, scalable |

### Development Tools

| Tool | Purpose |
|------|---------|
| npm | Package management |
| Wrangler | Cloudflare CLI |
| ESLint | Code linting |
| Prettier | Code formatting |
| Vitest | Testing framework |

---

## Design Decisions

### Why GraphQL over REST?

- **Type safety**: Schema-first development
- **Flexible queries**: Clients request exactly what they need
- **Single endpoint**: Simplified API surface
- **Great tooling**: GraphiQL, schema introspection
- **Batching**: Multiple queries in one request

### Why Cloudflare Workers?

- **Edge computing**: Low latency worldwide
- **Generous free tier**: 100,000 requests/day
- **Integrated D1**: Serverless database included
- **No cold starts**: Fast response times
- **Simple deployment**: One command deploy

### Why GitHub OAuth?

- **Developer-friendly**: Target audience already has accounts
- **No password management**: Delegate to GitHub
- **Quick setup**: Easy OAuth app creation
- **Profile data**: Get avatar, email, username automatically

### Why JWT over Sessions?

- **Stateless**: No server-side session storage
- **Scalable**: Works with edge computing
- **Simple**: Standard format, easy to implement
- **Cross-domain**: Works with separate frontend/backend

### Why SQLite (D1)?

- **Serverless**: No database server to manage
- **Familiar**: Standard SQL syntax
- **Cheap**: Free tier included with Workers
- **Fast**: Runs at the edge
- **Easy**: Simple schema migrations

### Why Vite over Create React App?

- **Speed**: Much faster dev server
- **Modern**: ESM-native, optimized builds
- **Plugins**: Great ecosystem
- **HMR**: Fast hot module replacement
- **Smaller bundles**: Better optimization

---

## Security Considerations

### Authentication Security

- JWT secret must be cryptographically random
- Tokens stored in localStorage (consider httpOnly cookies for extra security)
- State parameter prevents CSRF in OAuth flow
- GitHub token not exposed to frontend

### Database Security

- All queries use user_id from JWT
- Parameterized queries prevent SQL injection
- Foreign key constraints ensure data integrity
- Row-level security via user_id checks

### API Security

- CORS configured for specific origins
- Rate limiting available via Cloudflare
- Input validation in resolvers
- Error messages don't leak sensitive data

### Deployment Security

- HTTPS enforced on both frontend and backend
- Environment variables not committed to git
- Secrets managed via GitHub Actions and Wrangler
- OAuth secrets kept server-side only

---

## Performance Considerations

### Frontend Optimization

- Code splitting (lazy loading)
- Image optimization
- CSS minification
- Tree shaking
- Gzip compression

### Backend Optimization

- Edge computing (low latency)
- Database indexed queries
- GraphQL field-level caching
- Minimal dependencies
- Optimized bundle size

### Database Optimization

- Indexes on frequently queried columns
- Efficient queries (avoid N+1)
- Connection pooling handled by D1
- Query result limits

---

## Scalability

This architecture scales horizontally:

- **Frontend**: CDN-distributed, scales automatically
- **Backend**: Edge workers, auto-scales with traffic
- **Database**: D1 replication handles load
- **Cost**: Pay-per-use, generous free tier

---

## Monitoring and Debugging

### Development

- Vite dev server with HMR
- Wrangler dev with local D1
- Browser DevTools
- GraphiQL playground

### Production

- Cloudflare Workers Analytics
- Real User Monitoring (RUM)
- Error tracking via console.error
- D1 query analytics

---

## Future Enhancements

Potential improvements:

1. **TypeScript**: Full type safety
2. **Testing**: Unit and integration tests
3. **Caching**: Redis or KV storage
4. **Subscriptions**: Real-time with WebSockets
5. **File uploads**: R2 storage integration
6. **Email**: Email notifications
7. **Monitoring**: Sentry or similar
8. **CI/CD**: Automated API deployment

---

## References

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [D1 Database Docs](https://developers.cloudflare.com/d1/)
- [GraphQL Yoga Docs](https://the-guild.dev/graphql/yoga-server)
- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)

---

This architecture provides a solid foundation for building modern full-stack applications with excellent performance, scalability, and developer experience.
