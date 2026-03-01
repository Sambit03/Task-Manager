const Task = require("../models/taskModel");
const Team = require("../models/teamModel");

const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, status, assignedTo, teamId } =
      req.body;

    if (teamId) {
      const isMember = await Team.isMember(teamId, req.user.id);
      if (!isMember) {
        return res.status(403).json({
          success: false,
          error: "You must be a team member to create tasks for this team",
        });
      }
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      status,
      assignedTo,
      createdBy: req.user.id,
      teamId,
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { status, search, sort } = req.query;

    const tasks = await Task.findAll({
      status,
      search,
      sort,
      userId: req.user.id,
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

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
            error: "Not authorized to access this task",
          });
        }
      } else {
        return res.status(403).json({
          success: false,
          error: "Not authorized to access this task",
        });
      }
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, status, assignedTo, teamId } =
      req.body;

    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    if (
      existingTask.created_by !== req.user.id &&
      existingTask.assigned_to !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to update this task",
      });
    }

    const updatedTask = await Task.update(req.params.id, {
      title,
      description,
      dueDate,
      status,
      assignedTo,
      teamId,
    });

    res.status(200).json({
      success: true,
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    // Check if task exists
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    if (task.created_by !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to delete this task",
      });
    }

    await Task.delete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const completeTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    if (task.created_by !== req.user.id && task.assigned_to !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to update this task",
      });
    }

    const updatedTask = await Task.markComplete(req.params.id);

    res.status(200).json({
      success: true,
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

const uploadAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    if (task.created_by !== req.user.id && task.assigned_to !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to add attachments to this task",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Please upload a file",
      });
    }

    const attachment = await Task.addAttachment(req.params.id, {
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      uploadedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: attachment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  completeTask,
  uploadAttachment,
};
