---
description: Generate tests for a React component
---

Help the user write tests for their React components:

1. Ask which component they want to test

2. Generate a test file in `web/src/__tests__/[ComponentName].test.jsx`:
   - Import testing utilities (@testing-library/react)
   - Import the component
   - Write basic rendering tests
   - Write interaction tests if applicable
   - Write edge case tests

3. Include tests for:
   - Component renders without crashing
   - Props are handled correctly
   - User interactions work as expected
   - Error states are displayed
   - Loading states are displayed

4. Show how to run the tests:
   ```bash
   cd web
   npm test
   ```

5. If testing libraries aren't installed, show installation command:
   ```bash
   npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event
   ```

6. Offer to:
   - Add more complex test scenarios
   - Generate API mocking setup
   - Create integration tests
