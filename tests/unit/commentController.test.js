const commentController = require("../../src/controllers/commentController");
const Comment = require("../../src/models/commentModel");
const Task = require("../../src/models/taskModel");
const Team = require("../../src/models/teamModel");
const { mockComment, mockTask } = require("../helpers/mockData");

// Mock the models
jest.mock("../../src/models/commentModel");
jest.mock("../../src/models/taskModel");
jest.mock("../../src/models/teamModel");

describe("Comment Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      user: { id: 1 },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("createComment", () => {
    it("should create a comment successfully", async () => {
      req.params.id = "1";
      req.body = { text: "Test comment" };

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });
      Comment.create.mockResolvedValue(mockComment);

      await commentController.createComment(req, res, next);

      expect(Comment.create).toHaveBeenCalledWith({
        text: "Test comment",
        userId: req.user.id,
        taskId: "1",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockComment,
      });
    });

    it("should return 404 if task not found", async () => {
      req.params.id = "999";
      req.body = { text: "Test comment" };

      Task.findById.mockResolvedValue(null);

      await commentController.createComment(req, res, next);

      expect(Comment.create).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Task not found",
      });
    });

    it("should return 403 if user not authorized", async () => {
      req.params.id = "1";
      req.body = { text: "Test comment" };
      req.user.id = 3;

      Task.findById.mockResolvedValue({
        ...mockTask,
        created_by: 1,
        assigned_to: 2,
        team_id: null,
      });

      await commentController.createComment(req, res, next);

      expect(Comment.create).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should allow team members to comment", async () => {
      req.params.id = "1";
      req.body = { text: "Test comment" };
      req.user.id = 3;

      Task.findById.mockResolvedValue({
        ...mockTask,
        created_by: 1,
        assigned_to: 2,
        team_id: 1,
      });
      Team.isMember.mockResolvedValue(true);
      Comment.create.mockResolvedValue(mockComment);

      await commentController.createComment(req, res, next);

      expect(Comment.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  describe("getComments", () => {
    it("should get all comments for a task", async () => {
      req.params.id = "1";

      Task.findById.mockResolvedValue({ ...mockTask, created_by: 1 });
      Comment.findByTaskId.mockResolvedValue([mockComment]);

      await commentController.getComments(req, res, next);

      expect(Comment.findByTaskId).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 1,
        data: [mockComment],
      });
    });

    it("should return 404 if task not found", async () => {
      req.params.id = "999";

      Task.findById.mockResolvedValue(null);

      await commentController.getComments(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe("updateComment", () => {
    it("should update a comment successfully", async () => {
      req.params.id = "1";
      req.body = { text: "Updated comment" };

      Comment.findById.mockResolvedValue({ ...mockComment, user_id: 1 });
      Comment.update.mockResolvedValue({
        ...mockComment,
        text: "Updated comment",
      });

      await commentController.updateComment(req, res, next);

      expect(Comment.update).toHaveBeenCalledWith("1", "Updated comment");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({ text: "Updated comment" }),
      });
    });

    it("should return 404 if comment not found", async () => {
      req.params.id = "999";
      req.body = { text: "Updated comment" };

      Comment.findById.mockResolvedValue(null);

      await commentController.updateComment(req, res, next);

      expect(Comment.update).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should return 403 if user is not the author", async () => {
      req.params.id = "1";
      req.body = { text: "Updated comment" };
      req.user.id = 2;

      Comment.findById.mockResolvedValue({ ...mockComment, user_id: 1 });

      await commentController.updateComment(req, res, next);

      expect(Comment.update).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized to update this comment",
      });
    });
  });

  describe("deleteComment", () => {
    it("should delete a comment successfully", async () => {
      req.params.id = "1";

      Comment.findById.mockResolvedValue({ ...mockComment, user_id: 1 });
      Comment.delete.mockResolvedValue(mockComment);

      await commentController.deleteComment(req, res, next);

      expect(Comment.delete).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Comment deleted successfully",
      });
    });

    it("should return 404 if comment not found", async () => {
      req.params.id = "999";

      Comment.findById.mockResolvedValue(null);

      await commentController.deleteComment(req, res, next);

      expect(Comment.delete).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should return 403 if user is not the author", async () => {
      req.params.id = "1";
      req.user.id = 2;

      Comment.findById.mockResolvedValue({ ...mockComment, user_id: 1 });

      await commentController.deleteComment(req, res, next);

      expect(Comment.delete).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });
});
