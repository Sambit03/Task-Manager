// Mock the database pool - must be before importing models
jest.mock("../../src/config/database", () => {
  const { mockPool } = require("../helpers/mockPool");
  return {
    pool: mockPool,
  };
});

const Comment = require("../../src/models/commentModel");
const { mockQuery, resetMocks } = require("../helpers/mockPool");
const { mockComment } = require("../helpers/mockData");

describe("Comment Model", () => {
  beforeEach(() => {
    resetMocks();
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create a new comment", async () => {
      mockQuery.mockResolvedValue({ rows: [mockComment] });

      const commentData = {
        text: "Test comment",
        userId: 1,
        taskId: 1,
      };

      const result = await Comment.create(commentData);

      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [
        commentData.text,
        commentData.userId,
        commentData.taskId,
      ]);
      expect(result).toEqual(mockComment);
    });
  });

  describe("findByTaskId", () => {
    it("should find all comments for a task", async () => {
      const comments = [
        {
          ...mockComment,
          user_name: "Test User",
          user_email: "test@example.com",
        },
      ];
      mockQuery.mockResolvedValue({ rows: comments });

      const result = await Comment.findByTaskId(1);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("WHERE c.task_id"),
        [1],
      );
      expect(result).toEqual(comments);
    });
  });

  describe("update", () => {
    it("should update a comment", async () => {
      const updatedComment = { ...mockComment, text: "Updated text" };
      mockQuery.mockResolvedValue({ rows: [updatedComment] });

      const result = await Comment.update(1, "Updated text");

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE comments"),
        ["Updated text", 1],
      );
      expect(result.text).toBe("Updated text");
    });
  });

  describe("delete", () => {
    it("should delete a comment", async () => {
      mockQuery.mockResolvedValue({ rows: [mockComment] });

      const result = await Comment.delete(1);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("DELETE"),
        [1],
      );
      expect(result).toEqual(mockComment);
    });
  });

  describe("findById", () => {
    it("should find comment by ID", async () => {
      mockQuery.mockResolvedValue({ rows: [mockComment] });

      const result = await Comment.findById(1);

      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [1]);
      expect(result).toEqual(mockComment);
    });

    it("should return undefined if comment not found", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await Comment.findById(999);

      expect(result).toBeUndefined();
    });
  });
});
