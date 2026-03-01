# API Documentation

## Complete API Reference for Task Management System

---

## Base URL

```
http://localhost:5000/api
```

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication Endpoints

### 1.1 Register User

**Endpoint:** `POST /auth/register`

**Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation Rules:**

- `name`: Required, 2-255 characters
- `email`: Required, valid email format
- `password`: Required, minimum 6 characters

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2026-03-01T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400):**

```json
{
  "success": false,
  "error": "User with this email already exists"
}
```

---

### 1.2 Login User

**Endpoint:** `POST /auth/login`

**Access:** Public

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401):**

```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

### 1.3 Get Current User Profile

**Endpoint:** `GET /auth/me`

**Access:** Private (requires authentication)

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2026-03-01T10:00:00.000Z",
    "updated_at": "2026-03-01T10:00:00.000Z"
  }
}
```

---

### 1.4 Update User Profile

**Endpoint:** `PUT /auth/me`

**Access:** Private

**Request Body:**

```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "created_at": "2026-03-01T10:00:00.000Z",
    "updated_at": "2026-03-01T12:00:00.000Z"
  }
}
```

---

### 1.5 Logout

**Endpoint:** `POST /auth/logout`

**Access:** Private

**Success Response (200):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 2. Task Endpoints

### 2.1 Create Task

**Endpoint:** `POST /tasks`

**Access:** Private

**Request Body:**

```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation",
  "dueDate": "2026-03-15T10:00:00Z",
  "status": "open",
  "assignedTo": 2,
  "teamId": 1
}
```

**Field Details:**

- `title`: Required, 1-255 characters
- `description`: Optional
- `dueDate`: Optional, ISO 8601 date format
- `status`: Optional, either "open" or "completed" (default: "open")
- `assignedTo`: Optional, user ID
- `teamId`: Optional, team ID (user must be a member)

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "due_date": "2026-03-15T10:00:00.000Z",
    "status": "open",
    "assigned_to": 2,
    "created_by": 1,
    "team_id": 1,
    "created_at": "2026-03-01T12:00:00.000Z",
    "updated_at": "2026-03-01T12:00:00.000Z"
  }
}
```

---

### 2.2 Get All Tasks

**Endpoint:** `GET /tasks`

**Access:** Private

**Query Parameters:**

- `status`: Filter by status ("open" or "completed")
- `search`: Search in title or description
- `sort`: Sort field (created_at, due_date, title, status, updated_at)

**Examples:**

```
GET /tasks
GET /tasks?status=open
GET /tasks?search=meeting
GET /tasks?status=open&search=project&sort=dueDate
```

**Success Response (200):**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Complete project documentation",
      "description": "Write comprehensive API documentation",
      "due_date": "2026-03-15T10:00:00.000Z",
      "status": "open",
      "assigned_to": 2,
      "created_by": 1,
      "team_id": 1,
      "created_at": "2026-03-01T12:00:00.000Z",
      "updated_at": "2026-03-01T12:00:00.000Z",
      "created_by_name": "John Doe",
      "assigned_to_name": "Jane Smith",
      "team_name": "Development Team",
      "comment_count": "3",
      "attachment_count": "1"
    }
  ]
}
```

---

### 2.3 Get Single Task

**Endpoint:** `GET /tasks/:id`

**Access:** Private (must be creator, assignee, or team member)

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "due_date": "2026-03-15T10:00:00.000Z",
    "status": "open",
    "assigned_to": 2,
    "created_by": 1,
    "team_id": 1,
    "created_at": "2026-03-01T12:00:00.000Z",
    "updated_at": "2026-03-01T12:00:00.000Z",
    "created_by_name": "John Doe",
    "created_by_email": "john@example.com",
    "assigned_to_name": "Jane Smith",
    "assigned_to_email": "jane@example.com",
    "team_name": "Development Team",
    "attachments": [
      {
        "id": 1,
        "task_id": 1,
        "file_name": "document.pdf",
        "file_path": "uploads/1234567890-document.pdf",
        "file_size": 102400,
        "uploaded_by": 1,
        "uploaded_by_name": "John Doe",
        "created_at": "2026-03-01T13:00:00.000Z"
      }
    ]
  }
}
```

---

### 2.4 Update Task

**Endpoint:** `PUT /tasks/:id`

**Access:** Private (creator or assignee)

**Request Body:**

```json
{
  "title": "Updated task title",
  "description": "Updated description",
  "dueDate": "2026-03-20T10:00:00Z",
  "status": "completed",
  "assignedTo": 3,
  "teamId": 1
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Updated task title",
    "description": "Updated description",
    "due_date": "2026-03-20T10:00:00.000Z",
    "status": "completed",
    "assigned_to": 3,
    "created_by": 1,
    "team_id": 1,
    "created_at": "2026-03-01T12:00:00.000Z",
    "updated_at": "2026-03-01T14:00:00.000Z"
  }
}
```

---

### 2.5 Delete Task

**Endpoint:** `DELETE /tasks/:id`

**Access:** Private (creator only)

**Success Response (200):**

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

### 2.6 Mark Task as Complete

**Endpoint:** `PATCH /tasks/:id/complete`

**Access:** Private (creator or assignee)

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "status": "completed",
    "updated_at": "2026-03-01T15:00:00.000Z"
  }
}
```

---

### 2.7 Upload Attachment

**Endpoint:** `POST /tasks/:id/attachments`

**Access:** Private (creator or assignee)

**Content-Type:** `multipart/form-data`

**Form Data:**

- `file`: The file to upload

**Allowed File Types:**

- Images: jpeg, jpg, png, gif
- Documents: pdf, doc, docx, xls, xlsx, txt
- Archives: zip, rar

**Max File Size:** 5MB (configurable)

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "task_id": 1,
    "file_name": "document.pdf",
    "file_path": "uploads/1709294400000-987654321-document.pdf",
    "file_size": 102400,
    "uploaded_by": 1,
    "created_at": "2026-03-01T16:00:00.000Z"
  }
}
```

---

## 3. Team Endpoints

### 3.1 Create Team

**Endpoint:** `POST /teams`

**Access:** Private

**Request Body:**

```json
{
  "name": "Development Team"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Development Team",
    "owner_id": 1,
    "created_at": "2026-03-01T10:00:00.000Z",
    "updated_at": "2026-03-01T10:00:00.000Z"
  }
}
```

---

### 3.2 Get All Teams

**Endpoint:** `GET /teams`

**Access:** Private (returns only user's teams)

**Success Response (200):**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "name": "Development Team",
      "owner_id": 1,
      "created_at": "2026-03-01T10:00:00.000Z",
      "updated_at": "2026-03-01T10:00:00.000Z",
      "owner_name": "John Doe",
      "owner_email": "john@example.com",
      "member_count": "5"
    }
  ]
}
```

---

### 3.3 Get Team Details

**Endpoint:** `GET /teams/:id`

**Access:** Private (team members only)

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Development Team",
    "owner_id": 1,
    "created_at": "2026-03-01T10:00:00.000Z",
    "updated_at": "2026-03-01T10:00:00.000Z",
    "owner_name": "John Doe",
    "owner_email": "john@example.com",
    "members": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "joined_at": "2026-03-01T10:00:00.000Z"
      },
      {
        "id": 2,
        "name": "Jane Smith",
        "email": "jane@example.com",
        "joined_at": "2026-03-01T11:00:00.000Z"
      }
    ]
  }
}
```

---

### 3.4 Join Team

**Endpoint:** `POST /teams/:id/join`

**Access:** Private

**Success Response (200):**

```json
{
  "success": true,
  "message": "Successfully joined the team"
}
```

---

## 4. Comment Endpoints

### 4.1 Add Comment to Task

**Endpoint:** `POST /tasks/:id/comments`

**Access:** Private (creator, assignee, or team member)

**Request Body:**

```json
{
  "text": "Great progress on this task!"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "text": "Great progress on this task!",
    "user_id": 1,
    "task_id": 1,
    "created_at": "2026-03-01T17:00:00.000Z",
    "updated_at": "2026-03-01T17:00:00.000Z"
  }
}
```

---

### 4.2 Get Task Comments

**Endpoint:** `GET /tasks/:id/comments`

**Access:** Private (creator, assignee, or team member)

**Success Response (200):**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "text": "Great progress on this task!",
      "user_id": 1,
      "task_id": 1,
      "created_at": "2026-03-01T17:00:00.000Z",
      "updated_at": "2026-03-01T17:00:00.000Z",
      "user_name": "John Doe",
      "user_email": "john@example.com"
    }
  ]
}
```

---

### 4.3 Update Comment

**Endpoint:** `PUT /comments/:id`

**Access:** Private (comment author only)

**Request Body:**

```json
{
  "text": "Updated comment text"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "text": "Updated comment text",
    "user_id": 1,
    "task_id": 1,
    "created_at": "2026-03-01T17:00:00.000Z",
    "updated_at": "2026-03-01T18:00:00.000Z"
  }
}
```

---

### 4.4 Delete Comment

**Endpoint:** `DELETE /comments/:id`

**Access:** Private (comment author only)

**Success Response (200):**

```json
{
  "success": true,
  "message": "Comment deleted successfully"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": "Error message"
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "error": "Not authorized - no token provided"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "error": "Not authorized to access this resource"
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": "Resource not found"
}
```

### 500 Server Error

```json
{
  "success": false,
  "message": "Server Error"
}
```

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production, consider adding rate limiting middleware.

---

## Best Practices

1. Always include the JWT token in the Authorization header for protected routes
2. Use HTTPS in production
3. Validate all input data
4. Handle errors gracefully on the client side
5. Store JWT tokens securely (not in localStorage for sensitive applications)
6. Implement refresh token mechanism for long-lived sessions
7. Log out users by removing the token from client storage

---

## Common Use Cases

### Creating a Task Workflow

1. Register/Login to get JWT token
2. Create a team (optional)
3. Create a task
4. Assign task to team member
5. Upload attachments
6. Add comments
7. Mark task as complete

### Team Collaboration

1. Team owner creates a team
2. Members join the team
3. Team owner/members create tasks for the team
4. All team members can view and comment on team tasks
5. Assigned members can update task status

---
