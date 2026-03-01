const Comment = require("../models/commentModel");
const Task = require("../models/taskModel");
const Team = require("../models/teamModel");

const createComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    if (task.created_by !== req.user.id && task.assigned_to !== req.user.id) {
      if (task.team_id) {
        const isMember = await Team.isMember(task.team_id, req.user.id);
        if (!isMember) {
          return res.status(403).json({
            success: false,
            error: "Not authorized to comment on this task",
          });
        }
      } else {
        return res.status(403).json({
          success: false,
          error: "Not authorized to comment on this task",
        });
      }
    }

    const comment = await Comment.create({
      text,
      userId: req.user.id,
      taskId,
    });

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

const getComments = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    if (task.created_by !== req.user.id && task.assigned_to !== req.user.id) {
      if (task.team_id) {
        const isMember = await Team.isMember(task.team_id, req.user.id);
        if (!isMember) {
          return res.status(403).json({
            success: false,
            error: "Not authorized to view comments on this task",
          });
        }
      } else {
        return res.status(403).json({
          success: false,
          error: "Not authorized to view comments on this task",
        });
      }
    }

    const comments = await Comment.findByTaskId(taskId);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

const updateComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const commentId = req.params.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: "Comment not found",
      });
    }

    if (comment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to update this comment",
      });
    }

    const updatedComment = await Comment.update(commentId, text);

    res.status(200).json({
      success: true,
      data: updatedComment,
    });
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const commentId = req.params.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: "Comment not found",
      });
    }

    if (comment.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to delete this comment",
      });
    }

    await Comment.delete(commentId);

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComment,
  getComments,
  updateComment,
  deleteComment,
};
