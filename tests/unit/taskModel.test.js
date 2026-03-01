// Mock the database pool - must be before importing models
jest.mock("../../src/config/database", () => {
  const { mockPool } = require("../helpers/mockPool");
  return {
    pool: mockPool,
  };
});

const Task = require("../../src/models/taskModel");
const { mockQuery, resetMocks } = require("../helpers/mockPool");
const { mockTask } = require("../helpers/mockData");

describe("Task Model", () => {
  beforeEach(() => {
    resetMocks();
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create a new task", async () => {
      mockQuery.mockResolvedValue({ rows: [mockTask] });

      const taskData = {
        title: "Test Task",
        description: "Test description",
        dueDate: new Date("2026-03-15"),
        status: "open",
        assignedTo: 2,
        createdBy: 1,
        teamId: 1,
      };

      const result = await Task.create(taskData);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          taskData.title,
          taskData.description,
          taskData.dueDate,
          taskData.status,
          taskData.assignedTo,
          taskData.createdBy,
          taskData.teamId,
        ]),
      );
      expect(result).toEqual(mockTask);
    });
  });

  describe("findAll", () => {
    it("should find all tasks with filters", async () => {
      mockQuery.mockResolvedValue({ rows: [mockTask] });

      const filters = {
        status: "open",
        search: "test",
        sort: "created_at",
        userId: 1,
      };

      const result = await Task.findAll(filters);

      expect(mockQuery).toHaveBeenCalled();
      expect(result).toEqual([mockTask]);
    });

    it("should find all tasks without filters", async () => {
      mockQuery.mockResolvedValue({ rows: [mockTask] });

      const result = await Task.findAll({ userId: 1 });

      expect(mockQuery).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Array);
    });
  });

  describe("findById", () => {
    it("should find task by ID with all details", async () => {
      const taskWithDetails = {
        ...mockTask,
        attachments: [],
      };

      mockQuery
        .mockResolvedValueOnce({ rows: [mockTask] })
        .mockResolvedValueOnce({ rows: [] });

      const result = await Task.findById(1);

      expect(mockQuery).toHaveBeenCalledTimes(2);
      expect(result).toHaveProperty("attachments");
    });

    it("should return null if task not found", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await Task.findById(999);

      expect(result).toBeNull();
    });
  });

  describe("update", () => {
    it("should update a task", async () => {
      const updatedTask = { ...mockTask, title: "Updated Title" };
      mockQuery.mockResolvedValue({ rows: [updatedTask] });

      const updateData = {
        title: "Updated Title",
        description: "Updated description",
      };

      const result = await Task.update(1, updateData);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([updateData.title, updateData.description]),
      );
      expect(result.title).toBe("Updated Title");
    });
  });

  describe("delete", () => {
    it("should delete a task", async () => {
      mockQuery.mockResolvedValue({ rows: [mockTask] });

      const result = await Task.delete(1);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("DELETE"),
        [1],
      );
      expect(result).toEqual(mockTask);
    });
  });

  describe("markComplete", () => {
    it("should mark task as completed", async () => {
      const completedTask = { ...mockTask, status: "completed" };
      mockQuery.mockResolvedValue({ rows: [completedTask] });

      const result = await Task.markComplete(1);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("completed"),
        [1],
      );
      expect(result.status).toBe("completed");
    });
  });

  describe("addAttachment", () => {
    it("should add attachment to task", async () => {
      const attachmentData = {
        fileName: "test.pdf",
        filePath: "uploads/test.pdf",
        fileSize: 1024,
        uploadedBy: 1,
      };

      const attachment = {
        id: 1,
        task_id: 1,
        ...attachmentData,
      };

      mockQuery.mockResolvedValue({ rows: [attachment] });

      const result = await Task.addAttachment(1, attachmentData);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          1,
          attachmentData.fileName,
          attachmentData.filePath,
          attachmentData.fileSize,
          attachmentData.uploadedBy,
        ]),
      );
      expect(result).toEqual(attachment);
    });
  });
});
