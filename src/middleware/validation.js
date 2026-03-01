const { body, param, query, validationResult } = require("express-validator");

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 255 })
    .withMessage("Name must be between 2 and 255 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  validate,
];

const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required"),

  validate,
];

const updateProfileValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("Name must be between 2 and 255 characters"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  validate,
];

const createTaskValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 1, max: 255 })
    .withMessage("Title must be between 1 and 255 characters"),

  body("description").optional().trim(),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Due date must be a valid date"),

  body("status")
    .optional()
    .isIn(["open", "completed"])
    .withMessage('Status must be either "open" or "completed"'),

  body("assignedTo")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Assigned user ID must be a valid integer"),

  body("teamId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Team ID must be a valid integer"),

  validate,
];

const updateTaskValidation = [
  param("id").isInt({ min: 1 }).withMessage("Task ID must be a valid integer"),

  body("title")
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("Title must be between 1 and 255 characters"),

  body("description").optional().trim(),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Due date must be a valid date"),

  body("status")
    .optional()
    .isIn(["open", "completed"])
    .withMessage('Status must be either "open" or "completed"'),

  body("assignedTo")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Assigned user ID must be a valid integer"),

  body("teamId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Team ID must be a valid integer"),

  validate,
];

const createTeamValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Team name is required")
    .isLength({ min: 2, max: 255 })
    .withMessage("Team name must be between 2 and 255 characters"),

  validate,
];

const createCommentValidation = [
  body("text")
    .trim()
    .notEmpty()
    .withMessage("Comment text is required")
    .isLength({ min: 1 })
    .withMessage("Comment cannot be empty"),

  validate,
];

const idParamValidation = [
  param("id").isInt({ min: 1 }).withMessage("ID must be a valid integer"),

  validate,
];

const taskQueryValidation = [
  query("status")
    .optional()
    .isIn(["open", "completed"])
    .withMessage('Status must be either "open" or "completed"'),

  query("search").optional().trim(),

  query("sort")
    .optional()
    .isIn(["created_at", "due_date", "title", "status", "updated_at"])
    .withMessage("Invalid sort field"),

  validate,
];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  createTaskValidation,
  updateTaskValidation,
  createTeamValidation,
  createCommentValidation,
  idParamValidation,
  taskQueryValidation,
};
