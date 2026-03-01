# Quick Start: Running Tests

## Prerequisites

Make sure you have installed all dependencies including dev dependencies:

```bash
npm install
```

## Run Tests

### 1. Run All Tests

```bash
npm test
```

Expected output:

```
 PASS  tests/unit/authController.test.js
 PASS  tests/unit/taskController.test.js
 PASS  tests/unit/teamController.test.js
 PASS  tests/unit/commentController.test.js
 PASS  tests/unit/authMiddleware.test.js
 PASS  tests/unit/errorHandler.test.js
 PASS  tests/unit/userModel.test.js
 PASS  tests/unit/taskModel.test.js
 PASS  tests/unit/teamModel.test.js
 PASS  tests/unit/commentModel.test.js

Test Suites: 10 passed, 10 total
Tests:       80+ passed, 80+ total
```

### 2. Run Tests with Coverage

```bash
npm test -- --coverage
```

This generates a coverage report showing:

- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

### 3. Run Tests in Watch Mode (for development)

```bash
npm run test:watch
```

This will:

- Watch for file changes
- Re-run relevant tests automatically
- Great for TDD (Test-Driven Development)

## Understanding Test Results

### ✅ Passing Test

```
✓ should create a task successfully (15ms)
```

### ❌ Failing Test

```
✕ should create a task successfully (25ms)
  Expected: 201
  Received: 400
```

### Test Summary

```
Test Suites: 10 passed, 10 total
Tests:       85 passed, 85 total
Snapshots:   0 total
Time:        5.234 s
```

## What's Being Tested?

### Controllers (Business Logic)

- ✅ Auth: register, login, profile, update, logout
- ✅ Tasks: CRUD operations, filters, attachments
- ✅ Teams: create, join, members management
- ✅ Comments: add, update, delete comments

### Models (Database Operations)

- ✅ User: create, find, update, password verification
- ✅ Task: CRUD, filters, sorting, attachments
- ✅ Team: create, membership, ownership
- ✅ Comment: CRUD operations

### Middleware

- ✅ Authentication: JWT verification, token generation
- ✅ Error Handling: various error types, PostgreSQL errors
- ✅ Authorization: access control checks

## Test Coverage Goals

We aim for:

- **>90% Line Coverage**
- **>85% Branch Coverage**
- **100% Critical Path Coverage**

Current coverage (run `npm test -- --coverage` to see):

- Controllers: ~95%
- Models: ~95%
- Middleware: ~90%

## Common Issues

### Issue: Tests timeout

```bash
# Increase timeout in individual test
it('should do something', async () => {
  // test code
}, 15000); // 15 seconds timeout
```

### Issue: Mock not working

```bash
# Make sure mocks are cleared
beforeEach(() => {
  jest.clearAllMocks();
});
```

### Issue: Database connection errors

The tests use mocked database connections, so you don't need a running database to run tests.

## Adding New Tests

When adding a new feature:

1. **Create test file** in `tests/unit/`
2. **Import dependencies**
   ```javascript
   const Controller = require("../../src/controllers/newController");
   jest.mock("../../src/models/newModel");
   ```
3. **Write test cases**
   ```javascript
   describe("Feature Name", () => {
     it("should do something", async () => {
       // test code
     });
   });
   ```
4. **Run tests** to verify
5. **Check coverage** to ensure adequate testing

## Best Practices

1. **Write tests first** (Test-Driven Development)
2. **Keep tests isolated** (no dependencies between tests)
3. **Use descriptive names** (explain what is being tested)
4. **Mock external dependencies** (database, APIs, etc.)
5. **Test both success and failure cases**
6. **Test edge cases and validation**

## Integration with CI/CD

Tests can be run automatically in CI/CD pipelines:

```yaml
# GitHub Actions example
- name: Install dependencies
  run: npm install

- name: Run tests
  run: npm test

- name: Upload coverage
  uses: codecov/codecov-action@v3
```

## Need Help?

- See [TESTING.md](TESTING.md) for detailed testing guide
- Check individual test files for examples
- Review [Jest documentation](https://jestjs.io/)

---

**Happy Testing! 🧪**
