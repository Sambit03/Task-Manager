// Mock data for testing

const mockUser = {
  id: 1,
  name: "Test User",
  email: "test@example.com",
  password: "$2a$10$abcdefghijklmnopqrstuv",
  created_at: new Date("2026-03-01T10:00:00.000Z"),
  updated_at: new Date("2026-03-01T10:00:00.000Z"),
};

const mockUserPlain = {
  name: "Test User",
  email: "test@example.com",
  password: "password123",
};

const mockTask = {
  id: 1,
  title: "Test Task",
  description: "Test task description",
  due_date: new Date("2026-03-15T10:00:00.000Z"),
  status: "open",
  assigned_to: 2,
  created_by: 1,
  team_id: 1,
  created_at: new Date("2026-03-01T12:00:00.000Z"),
  updated_at: new Date("2026-03-01T12:00:00.000Z"),
};

const mockTaskInput = {
  title: "Test Task",
  description: "Test task description",
  dueDate: "2026-03-15T10:00:00.000Z",
  status: "open",
  assignedTo: 2,
  teamId: 1,
};

const mockTeam = {
  id: 1,
  name: "Test Team",
  owner_id: 1,
  created_at: new Date("2026-03-01T10:00:00.000Z"),
  updated_at: new Date("2026-03-01T10:00:00.000Z"),
};

const mockComment = {
  id: 1,
  text: "Test comment",
  user_id: 1,
  task_id: 1,
  created_at: new Date("2026-03-01T17:00:00.000Z"),
  updated_at: new Date("2026-03-01T17:00:00.000Z"),
};

const mockAttachment = {
  id: 1,
  task_id: 1,
  file_name: "test.pdf",
  file_path: "uploads/test.pdf",
  file_size: 102400,
  uploaded_by: 1,
  created_at: new Date("2026-03-01T16:00:00.000Z"),
};

module.exports = {
  mockUser,
  mockUserPlain,
  mockTask,
  mockTaskInput,
  mockTeam,
  mockComment,
  mockAttachment,
};
