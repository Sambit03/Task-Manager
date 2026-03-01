# Task Management API

A complete REST API for Task Tracking and Management system built with Node.js, Express.js, and PostgreSQL (Neon DB).

## Features

- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Task Management**: Create, read, update, delete tasks with filtering and search
- **Team/Project Management**: Create teams, manage members, assign tasks to teams
- **Comments**: Add, view, update, and delete comments on tasks
- **File Attachments**: Upload and manage file attachments for tasks
- **Security**: Helmet.js, CORS, input validation, and protected routes
- **Clean Architecture**: Separation of concerns with models, controllers, routes, and middleware

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (Neon DB)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **File Upload**: Multer
- **Environment Variables**: dotenv
- **Security**: Helmet, CORS

## Project Structure

```
Task/
├── src/
│   ├── config/
│   │   └── database.js          # Database connection and initialization
│   ├── models/
│   │   ├── userModel.js         # User model
│   │   ├── taskModel.js         # Task model
│   │   ├── teamModel.js         # Team model
│   │   └── commentModel.js      # Comment model
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── taskController.js    # Task management logic
│   │   ├── teamController.js    # Team management logic
│   │   └── commentController.js # Comment management logic
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── taskRoutes.js        # Task endpoints
│   │   ├── teamRoutes.js        # Team endpoints
│   │   └── commentRoutes.js     # Comment endpoints
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication middleware
│   │   ├── errorHandler.js      # Global error handler
│   │   └── validation.js        # Request validation middleware
│   ├── utils/
│   │   └── fileUpload.js        # Multer file upload configuration
│   └── server.js                # Express server setup
├── uploads/                     # File upload directory
├── .env.example                 # Environment variables template
├── .gitignore                   # Git ignore file
├── package.json                 # Dependencies and scripts
└── README.md                    # Documentation
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (Neon DB account or local PostgreSQL)
- npm or yarn

### Setup Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd Task
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:

   ```env
   PORT=5000
   NODE_ENV=development

   # Get your connection string from Neon DB dashboard
   DATABASE_URL=postgresql://username:password@your-neon-hostname/database_name

   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=7d

   MAX_FILE_SIZE=5242880
   UPLOAD_PATH=./uploads
   ```

4. **Start the server**

   ```bash
   # Development mode with auto-restart
   npm run dev

   # Production mode
   npm start
   ```

5. **Verify installation**
   Visit `http://localhost:5000/api/health` to check if the server is running.

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint    | Description              | Auth Required |
| ------ | ----------- | ------------------------ | ------------- |
| POST   | `/register` | Register new user        | No            |
| POST   | `/login`    | Login user               | No            |
| GET    | `/me`       | Get current user profile | Yes           |
| PUT    | `/me`       | Update user profile      | Yes           |
| POST   | `/logout`   | Logout user              | Yes           |

### Task Routes (`/api/tasks`)

| Method | Endpoint           | Description                  | Auth Required |
| ------ | ------------------ | ---------------------------- | ------------- |
| POST   | `/`                | Create new task              | Yes           |
| GET    | `/`                | Get all tasks (with filters) | Yes           |
| GET    | `/:id`             | Get single task              | Yes           |
| PUT    | `/:id`             | Update task                  | Yes           |
| DELETE | `/:id`             | Delete task                  | Yes           |
| PATCH  | `/:id/complete`    | Mark task as completed       | Yes           |
| POST   | `/:id/attachments` | Upload attachment            | Yes           |
| POST   | `/:id/comments`    | Add comment to task          | Yes           |
| GET    | `/:id/comments`    | Get task comments            | Yes           |

### Team Routes (`/api/teams`)

| Method | Endpoint               | Description        | Auth Required |
| ------ | ---------------------- | ------------------ | ------------- |
| POST   | `/`                    | Create new team    | Yes           |
| GET    | `/`                    | Get user's teams   | Yes           |
| GET    | `/:id`                 | Get team details   | Yes           |
| POST   | `/:id/join`            | Join a team        | Yes           |
| DELETE | `/:id/members/:userId` | Remove team member | Yes (Owner)   |

### Comment Routes (`/api/comments`)

| Method | Endpoint | Description    | Auth Required |
| ------ | -------- | -------------- | ------------- |
| PUT    | `/:id`   | Update comment | Yes           |
| DELETE | `/:id`   | Delete comment | Yes           |

## Request Examples

### Register User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login User

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Task

```bash
POST /api/tasks
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation",
  "dueDate": "2026-03-15T10:00:00Z",
  "status": "open",
  "assignedTo": 2,
  "teamId": 1
}
```

### Get Tasks with Filters

```bash
GET /api/tasks?status=open&search=meeting&sort=dueDate
Authorization: Bearer <your_jwt_token>
```

### Create Team

```bash
POST /api/teams
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "name": "Development Team"
}
```

### Upload Attachment

```bash
POST /api/tasks/1/attachments
Authorization: Bearer <your_jwt_token>
Content-Type: multipart/form-data

file: <select file>
```

### Add Comment

```bash
POST /api/tasks/1/comments
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "text": "Great progress on this task!"
}
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. After logging in or registering, you'll receive a token that must be included in the Authorization header for protected routes:

```
Authorization: Bearer <your_jwt_token>
```

## 🔍 Query Parameters

### Task Filtering

- `status`: Filter by task status (`open` or `completed`)
- `search`: Search tasks by title or description
- `sort`: Sort tasks by field (`created_at`, `due_date`, `title`, `status`, `updated_at`)

Example:

```
GET /api/tasks?status=open&search=meeting&sort=dueDate
```

## Database Schema

The API automatically creates the following tables on startup:

- **users**: User accounts
- **teams**: Teams/Projects
- **team_members**: Team membership (junction table)
- **tasks**: Tasks with assignments
- **attachments**: File attachments for tasks
- **comments**: Comments on tasks

## Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Express-validator for request validation
- **SQL Injection Protection**: Parameterized queries
- **Helmet**: Security headers
- **CORS**: Cross-Origin Resource Sharing enabled
- **File Upload Validation**: File type and size restrictions

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Validation Error Response

```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

## Testing

You can test the API using:

- **Postman**: Import the endpoints and test manually
- **cURL**: Use command-line requests
- **Thunder Client**: VS Code extension for API testing

## Deployment

### Environment Variables for Production

Make sure to set these environment variables in your production environment:

- `NODE_ENV=production`
- `DATABASE_URL`: Your production database URL
- `JWT_SECRET`: Strong, random secret key
- `PORT`: Server port (default: 5000)

### Neon DB Setup

1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Add it to your `.env` file

## Testing

This project includes a comprehensive unit test suite using Jest and Supertest.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run only unit tests
npm run test:unit

# Run with coverage report
npm test -- --coverage
```

### Test Coverage

The test suite includes:

- Controller tests (Auth, Task, Team, Comment)
- Model tests (User, Task, Team, Comment)
- Middleware tests (Auth, Error Handler)
- Authorization and validation tests
- Error handling tests

For detailed testing documentation, see [TESTING.md](TESTING.md).

### Test Structure

```
tests/
├── setup.js                   # Global test configuration
├── helpers/
│   ├── mockData.js           # Mock data
│   └── mockPool.js           # Mock database pool
└── unit/
    ├── authController.test.js
    ├── taskController.test.js
    ├── teamController.test.js
    ├── commentController.test.js
    ├── authMiddleware.test.js
    ├── errorHandler.test.js
    ├── userModel.test.js
    ├── taskModel.test.js
    ├── teamModel.test.js
    └── commentModel.test.js
```

## Additional Features (Optional Enhancements)

- **Socket.IO**: Real-time notifications for task assignments
- **Email Notifications**: Send emails for task assignments
- **Task Priority**: Add priority levels (low, medium, high)
- **Task Labels/Tags**: Categorize tasks
- **Activity Log**: Track changes to tasks
- **User Roles**: Admin, Manager, Member roles
- **Pagination**: For large datasets
- **Rate Limiting**: Prevent API abuse

## Error Handling

The API includes comprehensive error handling:

- Database errors (duplicate entries, foreign key violations, etc.)
- Authentication errors (invalid token, expired token)
- Validation errors (missing fields, invalid formats)
- Authorization errors (insufficient permissions)
- Not found errors (resources don't exist)

## License

ISC

## Author

Sambit Rath https://sambit.xyz

## Contributing

Contributions, issues, and feature requests are welcome!

---

**Note**: This is a production-ready API with proper security, validation, and error handling. Make sure to change the `JWT_SECRET` and use a strong database password in production.
