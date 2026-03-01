const express = require("express");
const router = express.Router();
const {
  createTeam,
  getTeams,
  getTeam,
  joinTeam,
  removeMember,
} = require("../controllers/teamController");
const { protect } = require("../middleware/auth");
const {
  createTeamValidation,
  idParamValidation,
} = require("../middleware/validation");

router.post("/", protect, createTeamValidation, createTeam);
router.get("/", protect, getTeams);
router.get("/:id", protect, idParamValidation, getTeam);
router.post("/:id/join", protect, idParamValidation, joinTeam);
router.delete("/:id/members/:userId", protect, removeMember);

module.exports = router;
