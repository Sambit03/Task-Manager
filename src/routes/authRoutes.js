const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  logout,
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const {
  registerValidation,
  loginValidation,
  updateProfileValidation,
} = require("../middleware/validation");

router.post("/register", registerValidation, register);
router.post("/login", loginValidation, login);

router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfileValidation, updateProfile);
router.post("/logout", protect, logout);

module.exports = router;
