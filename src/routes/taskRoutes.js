const express = require("express");
const router = express.Router();
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  completeTask,
  uploadAttachment,
} = require("../controllers/taskController");
const {
  createComment,
  getComments,
} = require("../controllers/commentController");
const { protect } = require("../middleware/auth");
const {
  createTaskValidation,
  updateTaskValidation,
  idParamValidation,
  taskQueryValidation,
  createCommentValidation,
} = require("../middleware/validation");
const upload = require("../utils/fileUpload");

router.post("/", protect, createTaskValidation, createTask);
router.get("/", protect, taskQueryValidation, getTasks);
router.get("/:id", protect, idParamValidation, getTask);
router.put("/:id", protect, updateTaskValidation, updateTask);
router.delete("/:id", protect, idParamValidation, deleteTask);
router.patch("/:id/complete", protect, idParamValidation, completeTask);

router.post(
  "/:id/attachments",
  protect,
  idParamValidation,
  upload.single("file"),
  uploadAttachment,
);

router.post(
  "/:id/comments",
  protect,
  idParamValidation,
  createCommentValidation,
  createComment,
);
router.get("/:id/comments", protect, idParamValidation, getComments);

module.exports = router;
