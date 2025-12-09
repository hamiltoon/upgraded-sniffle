# Full-Stack React + GraphQL Template

A production-ready, **agentic-coding-first** template for building full-stack applications with React, GraphQL, and Cloudflare Workers. Designed to work seamlessly with Claude Code for AI-assisted development.

> **Perfect for**: Web apps, SaaS products, dashboards, CRUD applications, and any project needing authentication, a database, and a modern frontend.

## ✨ Features

- **🎯 Agentic Coding Ready** - Comprehensive Claude Code integration with custom commands
- **⚛️ Modern React App** - Vite, Radix UI components, CSS variables theming
- **🔄 GraphQL API** - Running on Cloudflare Workers with D1 database
- **🔐 GitHub OAuth** - Built-in authentication with JWT tokens
- **🚀 Automated Deployment** - GitHub Actions for web, simple CLI for API
- **📝 TypeScript Ready** - Complete tsconfig for both frontend and backend
- **🧪 Testing Setup** - Vitest with example tests included
- **📚 Comprehensive Docs** - TEMPLATE-GUIDE.md, ARCHITECTURE.md, and inline examples

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Radix UI |
| **Backend** | Cloudflare Workers, GraphQL Yoga |
| **Database** | Cloudflare D1 (SQLite-compatible) |
| **Auth** | GitHub OAuth + JWT |
| **Deployment** | GitHub Pages + Cloudflare Workers |
| **AI Tools** | Claude Code with custom commands |
| **Testing** | Vitest, React Testing Library |

## 🚀 Quick Start

### 1. Use This Template

Click "Use this template" button on GitHub, or clone:

```bash
git clone https://github.com/yourusername/your-repo-name.git
cd your-repo-name
```

### 2. Install Dependencies

```bash
# Install web dependencies
cd web && npm install

# Install API dependencies
cd ../api && npm install
```

### 3. Set Up Environment

Copy environment files and configure:

```bash
# Web environment
cp web/.env.example web/.env

# API environment
cp api/.env.example api/.env
```

Edit the `.env` files with your values. See [TEMPLATE-GUIDE.md](TEMPLATE-GUIDE.md) for detailed setup instructions.

### 4. Start Development

Use Claude Code commands or run manually:

```bash
# Using Claude Code
/run-dev

# Or manually
cd web && npm run dev        # Frontend: http://localhost:5173
cd api && npm run dev        # Backend: http://localhost:8787
```

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [TEMPLATE-GUIDE.md](TEMPLATE-GUIDE.md) | Step-by-step customization guide |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture and design decisions |
| [SETUP.md](SETUP.md) | Detailed setup instructions |
| [web/README.md](web/README.md) | Frontend-specific documentation |
| [api/README.md](api/README.md) | Backend-specific documentation |
| [api/GRAPHQL.md](api/GRAPHQL.md) | GraphQL API reference |

## 🤖 Claude Code Commands

This template includes powerful Claude Code commands for development:

| Command | Description |
|---------|-------------|
| `/init-project` | Initialize project with your app name and details |
| `/generate-schema` | Generate GraphQL schema and resolvers from requirements |
| `/generate-component` | Scaffold new React components with best practices |
| `/add-migration` | Create database migration files |
| `/test-component` | Generate tests for React components |
| `/run-dev` | Start local development servers |
| `/test-api` | Test GraphQL API with example queries |
| `/deploy-web` | Deploy web app to GitHub Pages |
| `/deploy-api` | Deploy API to Cloudflare Workers |
| `/review-code` | Review recent code changes |

## 📂 Project Structure

```
.
├── web/                      # React frontend
│   ├── src/
│   │   ├── App.jsx           # Main app (placeholder)
│   │   ├── components/       # React components
│   │   │   ├── Header.jsx    # Navigation and auth
│   │   │   └── ErrorBoundary.jsx
│   │   ├── lib/
│   │   │   ├── auth.js       # GitHub OAuth utilities
│   │   │   └── api.js        # GraphQL client
│   │   └── __tests__/        # Test files
│   └── vite.config.js        # Vite configuration
│
├── api/                      # GraphQL API
│   ├── src/
│   │   ├── index.js          # Worker entry point
│   │   ├── schema.graphql    # GraphQL schema (TODO markers)
│   │   ├── resolvers.js      # Resolvers (with examples)
│   │   ├── auth.js           # JWT utilities
│   │   └── auth-resolvers.js # OAuth handlers
│   ├── schema.sql            # Database schema (placeholder)
│   └── wrangler.toml         # Cloudflare config
│
├── .claude/                  # Claude Code configuration
│   ├── commands/             # Custom slash commands
│   ├── prompts/              # Reusable templates
│   └── settings.json         # Project settings
│
├── TEMPLATE-GUIDE.md         # Customization guide
├── ARCHITECTURE.md           # Architecture documentation
└── README.md                 # This file
```

## 🎨 Customizing This Template

### Step 1: Define Your Data Model

Edit `api/schema.sql` to add your tables:

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Step 2: Create GraphQL Schema

Edit `api/src/schema.graphql`:

```graphql
type Task {
  id: ID!
  title: String!
  createdAt: String!
}

type Query {
  tasks: [Task!]!
}
```

### Step 3: Implement Resolvers

Uncomment and customize examples in `api/src/resolvers.js`.

### Step 4: Build Frontend

Create components in `web/src/components/` and API functions in `web/src/lib/api.js`.

**Or use Claude Code:**
- `/generate-schema` - AI generates schema from description
- `/generate-component` - AI scaffolds React components
- Let Claude help you build faster!

See [TEMPLATE-GUIDE.md](TEMPLATE-GUIDE.md) for the complete customization process.

## 🚢 Deployment

### Deploy Web App

```bash
# Using Claude Code
/deploy-web

# Or manually
cd web
npm run build
npm run deploy
```

### Deploy API

```bash
# Using Claude Code
/deploy-api

# Or manually
cd api
npm run deploy
```

See [SETUP.md](SETUP.md) for detailed deployment instructions.

## 🧪 Testing

```bash
# Run web tests
cd web && npm test

# Run API tests
cd api && npm test

# Generate coverage
npm test -- --coverage
```

## 🛠️ Development Tools

### TypeScript Support

Rename files to `.tsx` or `.ts` to enable TypeScript. Configurations are already included:
- `web/tsconfig.json`
- `api/tsconfig.json`

### Linting & Formatting

```bash
# Lint code
npm run lint

# Format code
npm run format
```

Configurations included:
- `.eslintrc.json`
- `.prettierrc`

## 📋 Requirements

- Node.js 18+
- npm or yarn
- Cloudflare account (free tier works)
- GitHub account

## 🤝 Contributing

This is a template repository. Feel free to:
1. Fork and customize for your needs
2. Submit PRs for template improvements
3. Open issues for bugs or suggestions

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🌟 Why This Template?

### For Developers
- **Start Fast**: Skip boilerplate, start building features
- **Best Practices**: Authentication, deployment, testing all configured
- **Modern Stack**: Latest tools and patterns
- **Well Documented**: Every piece explained

### For Agentic Coding
- **Claude Code First**: Custom commands for common workflows
- **Clear Structure**: Easy for AI to navigate and modify
- **TODO Markers**: Clear guidance on what to customize
- **Example Code**: Commented examples throughout

### For Production
- **Edge Computing**: Global low-latency via Cloudflare
- **Scalable**: Serverless architecture scales automatically
- **Secure**: OAuth, JWT, parameterized queries
- **Cost Effective**: Generous free tiers

## 🔗 Resources

- [Claude Code Documentation](https://github.com/anthropics/claude-code)
- [React Documentation](https://react.dev)
- [GraphQL Documentation](https://graphql.org)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Vite Documentation](https://vitejs.dev)

## 💡 Next Steps

1. **Read** [TEMPLATE-GUIDE.md](TEMPLATE-GUIDE.md) for customization instructions
2. **Review** [ARCHITECTURE.md](ARCHITECTURE.md) to understand the system
3. **Run** `/init-project` to set up your project details
4. **Build** your features with Claude Code assistance
5. **Deploy** early and often

---

**Happy Building!** 🚀

Need help? Check the docs or open an issue on GitHub.
