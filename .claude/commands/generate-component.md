---
description: Scaffold a new React component with best practices
---

Help the user create a new React component:

1. Ask the user:
   - Component name (e.g., "TaskList")
   - Component purpose/description
   - What data it will display (if any)
   - Whether it needs state management

2. Generate the component file in `web/src/components/[ComponentName].jsx`:
   - Import necessary dependencies
   - Define prop types in comments
   - Include error handling if needed
   - Follow the existing code style
   - Add helpful TODO comments

3. Generate a CSS file `web/src/components/[ComponentName].css`:
   - Use CSS variables from `index.css`
   - Include responsive design considerations
   - Follow existing naming conventions

4. If the component needs API data:
   - Generate API function in `web/src/lib/api.js`
   - Include the GraphQL query/mutation
   - Add error handling

5. Show the user how to import and use the component in `App.jsx`

6. Offer to:
   - Generate prop types or TypeScript interfaces
   - Add more complex state management
   - Create additional related components
