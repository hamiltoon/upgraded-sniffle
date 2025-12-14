1. # Testing Guide

This template includes a complete testing infrastructure with Vitest, but the testing dependencies are **not pre-installed** to keep the repository lightweight.

## Installing Testing Dependencies

### Frontend (web/)

```bash
cd web
npm install --save-dev vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

### Backend (api/)

```bash
cd api
npm install --save-dev vitest @vitest/ui
```

## Running Tests

Once dependencies are installed:

### Frontend Tests

```bash
cd web

# Run tests once
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

### Backend Tests

```bash
cd api

# Run tests once
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Test Files

### Frontend Tests
- `web/src/__tests__/setup.js` - Test configuration and mocks
- `web/src/__tests__/App.test.jsx` - Example component test
- `web/vitest.config.js` - Vitest configuration

### Backend Tests
- `api/src/__tests__/resolvers.test.js` - Example resolver test
- `api/vitest.config.js` - Vitest configuration

## Writing Tests

### Component Test Example

```javascript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { YourComponent } from '../components/YourComponent';

describe('YourComponent', () => {
  it('renders without crashing', () => {
    render(<YourComponent />);
    expect(screen.getByText(/expected text/i)).toBeInTheDocument();
  });
});
```

### Resolver Test Example

```javascript
import { describe, it, expect, vi } from 'vitest';
import { createResolvers } from '../resolvers';

describe('Resolvers', () => {
  it('returns data correctly', async () => {
    const mockDb = { /* ... */ };
    const resolvers = createResolvers(mockDb, {});

    const result = await resolvers.Query.yourQuery();
    expect(result).toBeDefined();
  });
});
```

## Using Claude to Generate Tests

Use the `/test-component` command:

```
/test-component

[Name of component to test]
```

Claude will generate a complete test file with:
- Rendering tests
- Interaction tests
- Edge case tests
- Proper mocking setup

## Test Coverage

Generate coverage reports:

```bash
# Frontend
cd web && npm run test:coverage

# Backend
cd api && npm run test:coverage
```

Coverage reports are generated in `coverage/` directory.

## Continuous Integration

To add tests to CI/CD, update `.github/workflows/deploy.yml`:

```yaml
- name: Run tests
  run: |
    cd web
    npm install --save-dev vitest @testing-library/react @testing-library/jest-dom jsdom
    npm test -- --run
```

## Common Issues

### "vitest: command not found"
- Install testing dependencies (see above)

### "Cannot find module '@testing-library/react'"
- Install React Testing Library: `npm install --save-dev @testing-library/react`

### Tests timeout
- Increase timeout in vitest.config.js: `testTimeout: 10000`

### Mock issues
- Check `web/src/__tests__/setup.js` for proper mocks
- Ensure vi.mock() is called before imports

## Resources

- [Vitest Documentation](https://vitest.dev)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

**Note**: Testing dependencies are intentionally not pre-installed to keep the template lightweight. Install them when you're ready to write tests.
