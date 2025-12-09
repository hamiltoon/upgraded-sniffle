# Claude Code Configuration

This directory contains configuration for Claude Code, making this template perfect for AI-assisted development.

## Files

- `settings.json` - Project-specific settings and context
- `commands/` - Custom slash commands for common workflows
- `prompts/` - Reusable prompt templates for code generation

## 🤖 Custom Commands

This template includes powerful slash commands for rapid development:

### Project Setup
- `/init-project` - Initialize the template with your app details
  - Updates project name, descriptions, and configuration
  - Creates .env files from examples
  - Guides through OAuth and database setup

### Code Generation
- `/generate-schema` - Generate GraphQL schema and resolvers
  - Takes natural language description
  - Creates schema.graphql types
  - Implements resolvers with auth
  - Updates database schema

- `/generate-component` - Scaffold React components
  - Creates component with props and state
  - Generates matching CSS file
  - Creates API functions if needed
  - Follows project conventions

- `/add-migration` - Create database migrations
  - Generates timestamped migration files
  - Shows how to run locally and remotely
  - Updates schema.sql

- `/test-component` - Generate component tests
  - Creates test file with Vitest
  - Includes rendering and interaction tests
  - Mocks API calls

### Development
- `/run-dev` - Start both web and API dev servers
- `/test-api` - Test GraphQL API with example queries
- `/review-code` - Review recent code changes

### Deployment
- `/deploy-web` - Deploy web app to GitHub Pages
- `/deploy-api` - Deploy API to Cloudflare Workers

## 📝 Prompt Templates

Located in `prompts/`:

- `component-template.md` - Template for creating React components
- `graphql-mutation.md` - Template for adding GraphQL mutations

Use these templates as guides when asking Claude to generate code.

## 🎯 Project Context

This is a full-stack template with:

### Architecture
- **Frontend**: React 18 + Vite + Radix UI
- **Backend**: GraphQL API on Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **Auth**: GitHub OAuth + JWT tokens
- **Deployment**: GitHub Pages (web) + Cloudflare Workers (API)

### Code Style
- 2-space indentation
- Single quotes
- Semicolons required
- Trailing commas (ES5)
- Functional components with hooks

### Key Patterns
1. All API queries require authentication
2. User ID from JWT used for data isolation
3. GraphQL for all client-server communication
4. CSS variables for theming
5. ErrorBoundary for error handling

## 🚀 Quick Start with Claude

1. **Initialize your project:**
   ```
   /init-project
   ```

2. **Define your data model:**
   ```
   /generate-schema
   [Describe your data: "I need a Task with title, description, status, and due date"]
   ```

3. **Build your UI:**
   ```
   /generate-component
   [Describe component: "TaskList that shows all tasks in a grid"]
   ```

4. **Test it:**
   ```
   /run-dev
   /test-api
   ```

5. **Deploy:**
   ```
   /deploy-web
   /deploy-api
   ```

## 📚 Context Files

Claude automatically has context from these key files:
- `README.md` - Project overview
- `TEMPLATE-GUIDE.md` - Customization guide
- `ARCHITECTURE.md` - System architecture
- `web/src/App.jsx` - Main app component
- `api/src/schema.graphql` - GraphQL schema
- `api/src/resolvers.js` - API resolvers
- `api/schema.sql` - Database schema

## 💡 Tips for Working with Claude

1. **Be Specific**: "Add a Task model with fields X, Y, Z" works better than "Add tasks"

2. **Use Commands**: Let the slash commands do the heavy lifting

3. **Iterate**: Start simple, then refine with Claude's help

4. **Review**: Always review generated code before deploying

5. **Context**: Claude knows your project structure - reference files by path

## 🔧 Customizing Commands

To add your own commands:

1. Create a new `.md` file in `commands/`
2. Add frontmatter with description:
   ```markdown
   ---
   description: Your command description
   ---

   Command prompt goes here...
   ```

3. Use it with `/your-command-name`

## 📖 Learn More

- [Claude Code Documentation](https://github.com/anthropics/claude-code)
- [TEMPLATE-GUIDE.md](../TEMPLATE-GUIDE.md) - How to customize this template
- [ARCHITECTURE.md](../ARCHITECTURE.md) - System design and decisions

---

**This template is designed for agentic coding** - let Claude help you build faster and better!
