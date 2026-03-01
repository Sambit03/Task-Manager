# Testing Guide

## Overview

This project includes a comprehensive unit test suite built with Jest and Supertest to ensure code quality and reliability.

## Test Structure

```
tests/
├── setup.js                       # Global test configuration
├── helpers/
│   ├── mockData.js               # Mock data for tests
│   └── mockPool.js               # Mock PostgreSQL pool
└── unit/
    ├── authController.test.js    # Auth controller tests
    ├── taskController.test.js    # Task controller tests
    ├── teamController.test.js    # Team controller tests
    ├── commentController.test.js # Comment controller tests
    ├── authMiddleware.test.js    # Auth middleware tests
    ├── errorHandler.test.js      # Error handler tests
    ├── userModel.test.js         # User model tests
    ├── taskModel.test.js         # Task model tests
    └── teamModel.test.js         # Team model tests
```

## Running Tests

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Run only unit tests

```bash
npm run test:unit
```

### Run with coverage report

```bash
npm test -- --coverage
```

## Test Coverage

Our test suite covers:

### Controllers (100% coverage target)

- ✅ **Auth Controller**
  - User registration
  - User login
  - Get profile
  - Update profile
  - Logout
- ✅ **Task Controller**
  - Create task
  - Get all tasks with filters
  - Get single task
  - Update task
  - Delete task
  - Mark task complete
  - Upload attachments

- ✅ **Team Controller**
  - Create team
  - Get all teams
  - Get team details
  - Join team
  - Remove members

- ✅ **Comment Controller**
  - Create comment
  - Get comments
  - Update comment
  - Delete comment

### Models (100% coverage target)

- ✅ **User Model**
  - Create user with password hashing
  - Find by email
  - Find by ID
  - Update profile
  - Verify password
  - Find all users

- ✅ **Task Model**
  - Create task
  - Find all with filters
  - Find by ID
  - Update task
  - Delete task
  - Mark complete
  - Add attachments

- ✅ **Team Model**
  - Create team with transaction
  - Find all teams
  - Find by ID with members
  - Add member
  - Check membership
  - Check ownership
  - Remove member

### Middleware (100% coverage target)

- ✅ **Auth Middleware**
  - JWT token verification
  - Token generation
  - Authorization checks
  - Error handling

- ✅ **Error Handler**
  - Generic error handling
  - Custom status codes
  - PostgreSQL errors
  - JWT errors
  - Validation errors
  - 404 not found

## Test Examples

### Controller Test Example

```javascript
describe("createTask", () => {
  it("should create a task successfully", async () => {
    req.body = mockTaskInput;

    Task.create.mockResolvedValue(mockTask);

    await taskController.createTask(req, res, next);

    expect(Task.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
```

### Model Test Example

```javascript
describe("create", () => {
  it("should create a new user with hashed password", async () => {
    bcrypt.hash.mockResolvedValue("hashed_password");
    mockQuery.mockResolvedValue({ rows: [mockUser] });

    const result = await User.create(mockUserPlain);

    expect(bcrypt.hash).toHaveBeenCalled();
    expect(result).toHaveProperty("id");
  });
});
```

### Middleware Test Example

```javascript
describe("protect", () => {
  it("should authenticate user with valid token", async () => {
    req.headers.authorization = "Bearer valid_token";
    jwt.verify.mockReturnValue({ id: 1 });
    User.findById.mockResolvedValue(mockUser);

    await protect(req, res, next);

    expect(req.user).toEqual(mockUser);
    expect(next).toHaveBeenCalled();
  });
});
```

## Mocking Strategy

### Database Mocking

We mock the PostgreSQL pool to avoid database dependencies:

```javascript
const mockPool = {
  query: jest.fn(),
  connect: jest.fn(() => Promise.resolve(mockClient)),
  on: jest.fn(),
  end: jest.fn(),
};
```

### External Dependencies

- **bcrypt**: Mocked for password hashing
- **jsonwebtoken**: Mocked for token operations
- **Database**: Mocked with custom pool implementation

## Best Practices

1. **Isolation**: Each test is isolated and doesn't depend on others
2. **Mocking**: External dependencies are mocked
3. **Coverage**: Aim for >90% code coverage
4. **Assertions**: Clear and specific assertions
5. **Cleanup**: Use `beforeEach` and `afterEach` for setup/teardown
6. **Naming**: Descriptive test names that explain what is being tested

## Common Test Patterns

### Testing Success Cases

```javascript
it("should perform action successfully", async () => {
  // Arrange: Setup mocks and data
  Model.method.mockResolvedValue(mockData);

  // Act: Call the function
  await controller.action(req, res, next);

  // Assert: Check results
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({
    success: true,
    data: mockData,
  });
});
```

### Testing Error Cases

```javascript
it("should handle errors appropriately", async () => {
  // Arrange
  const error = new Error("Test error");
  Model.method.mockRejectedValue(error);

  // Act
  await controller.action(req, res, next);

  // Assert
  expect(next).toHaveBeenCalledWith(error);
});
```

### Testing Authorization

```javascript
it("should return 403 if user not authorized", async () => {
  // Arrange: Setup unauthorized scenario
  req.user.id = 3;
  Model.findById.mockResolvedValue({ created_by: 1 });

  // Act
  await controller.action(req, res, next);

  // Assert
  expect(res.status).toHaveBeenCalledWith(403);
});
```

## Continuous Integration

The test suite can be integrated with CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm test

- name: Upload coverage
  uses: codecov/codecov-action@v3
```

## Troubleshooting

### Tests timing out

- Increase timeout in jest.config.js
- Check for unhandled promises
- Ensure mocks are properly reset

### Coverage not accurate

- Check coverage patterns in jest.config.js
- Ensure all files are included
- Remove test files from coverage

### Mocks not working

- Verify mock paths match actual imports
- Check mock implementation
- Clear mocks between tests

## Future Enhancements

- [ ] Integration tests with test database
- [ ] End-to-end API tests
- [ ] Performance testing
- [ ] Load testing
- [ ] Security testing

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure >90% coverage for new code
3. Update test documentation
4. Run all tests before committing

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

---

**Note**: Keep tests fast, isolated, and maintainable. Write tests that document the expected behavior of your code.
