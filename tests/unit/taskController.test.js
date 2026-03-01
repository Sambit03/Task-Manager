const taskController = require("../../src/controllers/taskController");
const Task = require("../../src/models/taskModel");
const Team = require("../../src/models/teamModel");
const { mockTask, mockTaskInput } = require("../helpers/mockData");

// Mock the models
jest.mock("../../src/models/taskModel");
jest.mock("../../src/models/teamModel");

describe("Task Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
      user: { id: 1 },
      file: null,
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("createTask", () => {
    it("should create a task successfully", async () => {
      req.body = mockTaskInput;

      Team.isMember.mockResolvedValue(true);
      Task.create.mockResolvedValue(mockTask);

      await taskController.createTask(req, res, next);

      expect(Task.create).toHaveBeenCalledWith({
        ...mockTaskInput,
        createdBy: req.user.id,
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockTask,
      });
    });

    it("should return error if user is not a team member", async () => {
      req.body = { ...mockTaskInput, teamId: 1 };

      Team.isMember.mockResolvedValue(false);

      await taskController.createTask(req, res, next);

      expect(Task.create).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "You must be a team member to create tasks for this team",
      });
    });

    it("should handle errors", async () => {
      req.body = mockTaskInput;
      const error = new Error("Database error");

      Team.isMember.mockResolvedValue(true);
      Task.create.mockRejectedValue(error);

      await taskController.createTask(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getTasks", () => {
    it("should get all tasks with filters", async () => {
      req.query = {
        status: "open",
        search: "test",
        sort: "dueDate",
      };

      const mockTasks = [mockTask];
      Task.findAll.mockResolvedValue(mockTasks);

      await taskController.getTasks(req, res, next);

      expect(Task.findAll).toHaveBeenCalledWith({
        status: "open",
        search: "test",
        sort: "dueDate",
        userId: req.user.id,
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 1,
        data: mockTasks,
      });
    });

    it("should handle errors", async () => {
      const error = new Error("Database error");
      Task.findAll.mockRejectedValue(error);

      await taskController.getTasks(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getTask", () => {
    it("should get a task by ID", async () => {
      req.params.id = "1";

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });

      await taskController.getTask(req, res, next);

      expect(Task.findById).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
      });
    });

    it("should return 404 if task not found", async () => {
      req.params.id = "999";

      Task.findById.mockResolvedValue(null);

      await taskController.getTask(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Task not found",
      });
    });

    it("should return 403 if user not authorized", async () => {
      req.params.id = "1";
      req.user.id = 3;

      Task.findById.mockResolvedValue({
        ...mockTask,
        created_by: 1,
        assigned_to: 2,
        team_id: null,
      });

      await taskController.getTask(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized to access this task",
      });
    });

    it("should allow access if user is team member", async () => {
      req.params.id = "1";
      req.user.id = 3;

      Task.findById.mockResolvedValue({
        ...mockTask,
        created_by: 1,
        assigned_to: 2,
        team_id: 1,
      });
      Team.isMember.mockResolvedValue(true);

      await taskController.getTask(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("updateTask", () => {
    it("should update a task successfully", async () => {
      req.params.id = "1";
      req.body = { title: "Updated Title" };

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });
      Task.update.mockResolvedValue({ ...mockTask, title: "Updated Title" });

      await taskController.updateTask(req, res, next);

      expect(Task.update).toHaveBeenCalledWith("1", req.body);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
      });
    });

    it("should return 404 if task not found", async () => {
      req.params.id = "999";

      Task.findById.mockResolvedValue(null);

      await taskController.updateTask(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Task not found",
      });
    });

    it("should return 403 if user not authorized", async () => {
      req.params.id = "1";
      req.user.id = 3;

      Task.findById.mockResolvedValue({
        ...mockTask,
        created_by: 1,
        assigned_to: 2,
      });

      await taskController.updateTask(req, res, next);

      expect(Task.update).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe("deleteTask", () => {
    it("should delete a task successfully", async () => {
      req.params.id = "1";

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });
      Task.delete.mockResolvedValue(mockTask);

      await taskController.deleteTask(req, res, next);

      expect(Task.delete).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Task deleted successfully",
      });
    });

    it("should return 403 if user is not creator", async () => {
      req.params.id = "1";
      req.user.id = 2;

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });

      await taskController.deleteTask(req, res, next);

      expect(Task.delete).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe("completeTask", () => {
    it("should mark task as completed", async () => {
      req.params.id = "1";

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });
      Task.markComplete.mockResolvedValue({ ...mockTask, status: "completed" });

      await taskController.completeTask(req, res, next);

      expect(Task.markComplete).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({ status: "completed" }),
      });
    });
  });

  describe("uploadAttachment", () => {
    it("should upload attachment successfully", async () => {
      req.params.id = "1";
      req.file = {
        originalname: "test.pdf",
        path: "uploads/test.pdf",
        size: 1024,
      };

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });
      Task.addAttachment.mockResolvedValue({
        id: 1,
        file_name: "test.pdf",
        file_path: "uploads/test.pdf",
      });

      await taskController.uploadAttachment(req, res, next);

      expect(Task.addAttachment).toHaveBeenCalledWith("1", {
        fileName: "test.pdf",
        filePath: "uploads/test.pdf",
        fileSize: 1024,
        uploadedBy: req.user.id,
      });
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should return error if no file uploaded", async () => {
      req.params.id = "1";
      req.file = null;

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });

      await taskController.uploadAttachment(req, res, next);

      expect(Task.addAttachment).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Please upload a file",
      });
    });
  });
});
