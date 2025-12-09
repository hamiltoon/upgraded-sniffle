# Template Customization Guide

This guide will help you transform this template into your own application. Follow these steps to customize the template for your specific use case.

## Quick Start Checklist

- [ ] Clone this repository
- [ ] Copy `.env.example` files and configure environment variables
- [ ] Set up GitHub OAuth application
- [ ] Set up Cloudflare account and D1 database
- [ ] Customize the application name and branding
- [ ] Define your data model
- [ ] Implement your business logic
- [ ] Deploy your application

---

## 1. Environment Setup

### 1.1 Copy Environment Files

```bash
# Web app environment
cp web/.env.example web/.env

# API environment
cp api/.env.example api/.env
```

### 1.2 Configure GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the application details:
   - **Application name**: Your App Name
   - **Homepage URL**: `http://localhost:5173` (for development)
   - **Authorization callback URL**: `http://localhost:5173` (for development)
4. Copy the Client ID and Client Secret
5. Update your `.env` files with these values

### 1.3 Generate JWT Secret

```bash
# Generate a secure random string for JWT_SECRET
openssl rand -base64 32
```

Add this to `api/.env` as `JWT_SECRET`.

---

## 2. Customize Application Branding

### 2.1 Update Application Name

Update these files with your app name:

- `web/index.html` - Update the `<title>` tag (line 6)
- `web/src/components/Header.jsx` - Update the app name and tagline (lines 15-16)
- `package.json` files in both `web/` and `api/` directories

### 2.2 Update README

Edit `README.md` to reflect your application's purpose and features.

---

## 3. Define Your Data Model

### 3.1 Create Database Schema

Edit `api/schema.sql` to add your tables:

```sql
-- Example: Creating a "tasks" table
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
```

### 3.2 Define GraphQL Schema

Edit `api/src/schema.graphql` to define your types:

```graphql
# Define your data type
type Task {
  id: ID!
  title: String!
  description: String
  status: String!
  userId: String
  user: User
  createdAt: String!
  updatedAt: String!
}

# Define input types for mutations
input TaskInput {
  title: String!
  description: String
  status: String
}

input TaskUpdateInput {
  title: String
  description: String
  status: String
}

# Define response type
type TaskResponse {
  success: Boolean!
  id: ID
  task: Task
  error: String
}

# Add queries
type Query {
  me: User
  health: String!
  tasks: [Task!]!
  task(id: ID!): Task
}

# Add mutations
type Mutation {
  authenticateGitHub(code: String!): AuthResponse!
  createTask(input: TaskInput!): TaskResponse!
  updateTask(id: ID!, input: TaskUpdateInput!): TaskResponse!
  deleteTask(id: ID!): TaskResponse!
}
```

### 3.3 Implement Resolvers

Edit `api/src/resolvers.js` to implement your business logic. Follow the commented examples for:
- Query resolvers (fetching data)
- Mutation resolvers (creating, updating, deleting data)
- Type resolvers (resolving nested fields)

---

## 4. Build Your Frontend

### 4.1 Create Components

Add your React components in `web/src/components/`:

```bash
# Example: Create a TaskList component
web/src/components/TaskList.jsx
web/src/components/TaskList.css
web/src/components/TaskItem.jsx
web/src/components/TaskItem.css
```

Use the ErrorBoundary component:

```jsx
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <YourComponents />
    </ErrorBoundary>
  );
}
```

### 4.2 Create API Functions

Edit `web/src/lib/api.js` to add your API calls:

```javascript
export async function loadTasks() {
  const query = `
    query {
      tasks {
        id
        title
        description
        status
        createdAt
      }
    }
  `;
  return await fetchGraphQL(query);
}

export async function createTask(input) {
  const mutation = `
    mutation CreateTask($input: TaskInput!) {
      createTask(input: $input) {
        success
        id
        task {
          id
          title
          status
        }
        error
      }
    }
  `;
  return await fetchGraphQL(mutation, { input });
}
```

### 4.3 Update App.jsx

Replace the placeholder content in `web/src/App.jsx` with your application logic:

```jsx
import { TaskList } from './components/TaskList';
import { loadTasks } from './lib/api';

function App() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  async function fetchTasks() {
    try {
      const data = await loadTasks();
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    }
  }

  // ... rest of your app logic
}
```

### 4.4 Add Styling

Edit `web/src/App.css` to add your custom styles, or create component-specific CSS files.

---

## 5. Database Setup

### 5.1 Create D1 Database

```bash
cd api
npx wrangler d1 create your-database-name
```

### 5.2 Update wrangler.toml

Edit `api/wrangler.toml` and update the database binding:

```toml
[[d1_databases]]
binding = "DB"
database_name = "your-database-name"
database_id = "your-database-id-from-previous-step"
```

### 5.3 Run Migrations

```bash
# Local database
npx wrangler d1 execute your-database-name --local --file=./schema.sql

# Production database
npx wrangler d1 execute your-database-name --remote --file=./schema.sql
```

---

## 6. Development Workflow

### 6.1 Local Development

Use the provided Claude Code commands:

```bash
# Start both web and API servers
/run-dev

# Or run manually:
cd web && npm run dev
cd api && npm run dev
```

### 6.2 Testing Your API

```bash
# Use the Claude Code command
/test-api

# Or test manually with curl
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ health }"}'
```

---

## 7. Deployment

### 7.1 Deploy Web App

```bash
# Use Claude Code command
/deploy-web

# Or deploy manually
cd web && npm run build && npm run deploy
```

### 7.2 Deploy API

```bash
# Use Claude Code command
/deploy-api

# Or deploy manually
cd api && npm run deploy
```

### 7.3 Update Production OAuth

1. Go to your GitHub OAuth App settings
2. Update the URLs to your production URLs:
   - **Homepage URL**: `https://yourusername.github.io/your-repo-name/`
   - **Authorization callback URL**: `https://yourusername.github.io/your-repo-name/`

---

## 8. Advanced Customization

### 8.1 Add TypeScript Support

This template is TypeScript-ready. Configuration files are provided in the root directory:
- `web/tsconfig.json` - Frontend TypeScript config
- `api/tsconfig.json` - API TypeScript config

To use TypeScript:
1. Rename `.jsx` files to `.tsx`
2. Rename `.js` files to `.ts`
3. Add type annotations

### 8.2 Add Testing

Example test files are provided in:
- `web/src/__tests__/` - Frontend tests
- `api/src/__tests__/` - API tests

Install testing dependencies:

```bash
# Web tests
cd web && npm install --save-dev vitest @testing-library/react @testing-library/jest-dom

# API tests
cd api && npm install --save-dev vitest
```

### 8.3 Add Linting

ESLint and Prettier configurations are provided:
- `.eslintrc.json` - ESLint configuration
- `.prettierrc` - Prettier configuration

Install dependencies:

```bash
npm install --save-dev eslint prettier eslint-config-prettier
```

---

## 9. Claude Code Integration

This template includes powerful Claude Code commands to help you develop faster.

### Available Commands

- `/run-dev` - Start local development servers
- `/test-api` - Test GraphQL API
- `/deploy-web` - Deploy web app to GitHub Pages
- `/deploy-api` - Deploy API to Cloudflare Workers
- `/review-code` - Review recent code changes
- `/init-project` - Initialize a new project from template
- `/generate-schema` - Generate GraphQL schema from prompts
- `/generate-component` - Scaffold new React components

### Template Prompts

Use the provided prompt templates:
- `/claude/prompts/component-template.md` - React component template
- `/claude/prompts/graphql-mutation.md` - GraphQL mutation template

---

## 10. Common Patterns

### 10.1 Adding Authentication to Queries

```javascript
// In resolvers.js
items: async (_, __, context) => {
  const userId = await getUserFromToken(
    context.request.headers.get('Authorization'),
    env.JWT_SECRET
  );
  if (!userId) throw new Error('Unauthorized');

  // Your query logic here
}
```

### 10.2 Handling Errors in Frontend

```javascript
try {
  const data = await yourApiFunction();
  setData(data);
  setError(null);
} catch (err) {
  setError(err.message);
  console.error('Error:', err);
}
```

### 10.3 Using ErrorBoundary

```jsx
<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

---

## 11. Troubleshooting

### Database Issues

If your database queries fail:
1. Check that migrations ran successfully
2. Verify database_id in `wrangler.toml`
3. Check Cloudflare dashboard for D1 database status

### Authentication Issues

If OAuth isn't working:
1. Verify GitHub OAuth App settings
2. Check that Client ID and Secret are correct
3. Ensure callback URLs match exactly
4. Check browser console for errors

### Deployment Issues

If deployment fails:
1. Verify GitHub Actions secrets are set
2. Check that base path in `vite.config.js` matches your repo name
3. Ensure GitHub Pages is enabled in repository settings

---

## 12. Next Steps

1. **Read the Architecture Guide**: Check out `ARCHITECTURE.md` to understand the system design
2. **Review Example Code**: Look at the commented examples in schema, resolvers, and API files
3. **Customize Claude Commands**: Edit `.claude/commands/` to add your own workflows
4. **Build Your Features**: Start implementing your application logic
5. **Deploy and Test**: Deploy early and often to catch issues

---

## Resources

- [React Documentation](https://react.dev)
- [GraphQL Documentation](https://graphql.org)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [GitHub OAuth Documentation](https://docs.github.com/en/apps/oauth-apps)
- [Vite Documentation](https://vitejs.dev)

---

## Getting Help

If you run into issues:
1. Check the troubleshooting section above
2. Review the SETUP.md guide
3. Check the example code in commented sections
4. Open an issue on GitHub

Happy building!
