const Team = require("../models/teamModel");

const createTeam = async (req, res, next) => {
  try {
    const { name } = req.body;

    const team = await Team.create({
      name,
      ownerId: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

const getTeams = async (req, res, next) => {
  try {
    const teams = await Team.findAll(req.user.id);

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams,
    });
  } catch (error) {
    next(error);
  }
};

const getTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: "Team not found",
      });
    }

    const isMember = await Team.isMember(req.params.id, req.user.id);
    if (!isMember) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to access this team",
      });
    }

    res.status(200).json({
      success: true,
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

const joinTeam = async (req, res, next) => {
  try {
    const teamId = req.params.id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: "Team not found",
      });
    }

    const isMember = await Team.isMember(teamId, req.user.id);
    if (isMember) {
      return res.status(400).json({
        success: false,
        error: "You are already a member of this team",
      });
    }

    await Team.addMember(teamId, req.user.id);

    res.status(200).json({
      success: true,
      message: "Successfully joined the team",
    });
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { id: teamId, userId } = req.params;

    const isOwner = await Team.isOwner(teamId, req.user.id);
    if (!isOwner) {
      return res.status(403).json({
        success: false,
        error: "Only team owner can remove members",
      });
    }

    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({
        success: false,
        error: "Team owner cannot remove themselves",
      });
    }

    await Team.removeMember(teamId, userId);

    res.status(200).json({
      success: true,
      message: "Member removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTeam,
  getTeams,
  getTeam,
  joinTeam,
  removeMember,
};
