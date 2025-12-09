# Web Application

Modern React web application with Vite, Radix UI, and GitHub OAuth authentication.

## Tech Stack

- React 18
- Vite
- Radix UI components
- GraphQL client

## Development

```bash
npm install
npm run dev
```

Visit http://localhost:5173

## Build

```bash
npm run build
```

The build output will be in `dist/`

## Configuration

### Update API Endpoint

Edit `src/lib/auth.js`:

```javascript
const API_URL = 'https://your-api.workers.dev/graphql';
const GITHUB_CLIENT_ID = 'YOUR_GITHUB_CLIENT_ID';
const REDIRECT_URL = 'https://yourusername.github.io/your-repo/';
```

### Update Vite Base Path

Edit `vite.config.js`:

```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ...
});
```

## Theme Customization

The app uses a black and white theme defined in `src/index.css` with CSS variables:

```css
:root {
  --primary-color: #000000;
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --text-primary: #000000;
  --text-secondary: #666666;
  --border-color: #e0e0e0;
}
```

Modify these variables to customize the theme.

## Adding Components

Use the Radix UI component library for accessible, unstyled components:

- [Radix UI Documentation](https://www.radix-ui.com/primitives)

See `.claude/prompts/component-template.md` for the component template.

## Deployment

The app automatically deploys to GitHub Pages via GitHub Actions on push to main.

To deploy manually:

```bash
npm run build
# Deploy dist/ folder to GitHub Pages
```
