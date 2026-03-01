const express = require("express");
const router = express.Router();
const {
  updateComment,
  deleteComment,
} = require("../controllers/commentController");
const { protect } = require("../middleware/auth");
const {
  idParamValidation,
  createCommentValidation,
} = require("../middleware/validation");

router.put(
  "/:id",
  protect,
  idParamValidation,
  createCommentValidation,
  updateComment,
);
router.delete("/:id", protect, idParamValidation, deleteComment);

module.exports = router;
