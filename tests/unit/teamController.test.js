const teamController = require("../../src/controllers/teamController");
const Team = require("../../src/models/teamModel");
const { mockTeam } = require("../helpers/mockData");

// Mock the Team model
jest.mock("../../src/models/teamModel");

describe("Team Controller", () => {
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

  describe("createTeam", () => {
    it("should create a team successfully", async () => {
      req.body = { name: "Test Team" };

      Team.create.mockResolvedValue(mockTeam);

      await teamController.createTeam(req, res, next);

      expect(Team.create).toHaveBeenCalledWith({
        name: "Test Team",
        ownerId: req.user.id,
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockTeam,
      });
    });

    it("should handle errors", async () => {
      req.body = { name: "Test Team" };
      const error = new Error("Database error");

      Team.create.mockRejectedValue(error);

      await teamController.createTeam(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getTeams", () => {
    it("should get all user teams", async () => {
      const mockTeams = [mockTeam];
      Team.findAll.mockResolvedValue(mockTeams);

      await teamController.getTeams(req, res, next);

      expect(Team.findAll).toHaveBeenCalledWith(req.user.id);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 1,
        data: mockTeams,
      });
    });

    it("should handle errors", async () => {
      const error = new Error("Database error");
      Team.findAll.mockRejectedValue(error);

      await teamController.getTeams(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getTeam", () => {
    it("should get team by ID if user is member", async () => {
      req.params.id = "1";

      Team.findById.mockResolvedValue(mockTeam);
      Team.isMember.mockResolvedValue(true);

      await teamController.getTeam(req, res, next);

      expect(Team.findById).toHaveBeenCalledWith("1");
      expect(Team.isMember).toHaveBeenCalledWith("1", req.user.id);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockTeam,
      });
    });

    it("should return 404 if team not found", async () => {
      req.params.id = "999";

      Team.findById.mockResolvedValue(null);

      await teamController.getTeam(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Team not found",
      });
    });

    it("should return 403 if user is not a member", async () => {
      req.params.id = "1";

      Team.findById.mockResolvedValue(mockTeam);
      Team.isMember.mockResolvedValue(false);

      await teamController.getTeam(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized to access this team",
      });
    });
  });

  describe("joinTeam", () => {
    it("should join team successfully", async () => {
      req.params.id = "1";

      Team.findById.mockResolvedValue(mockTeam);
      Team.isMember.mockResolvedValue(false);
      Team.addMember.mockResolvedValue({ team_id: 1, user_id: 1 });

      await teamController.joinTeam(req, res, next);

      expect(Team.addMember).toHaveBeenCalledWith("1", req.user.id);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Successfully joined the team",
      });
    });

    it("should return 404 if team not found", async () => {
      req.params.id = "999";

      Team.findById.mockResolvedValue(null);

      await teamController.joinTeam(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Team not found",
      });
    });

    it("should return error if user is already a member", async () => {
      req.params.id = "1";

      Team.findById.mockResolvedValue(mockTeam);
      Team.isMember.mockResolvedValue(true);

      await teamController.joinTeam(req, res, next);

      expect(Team.addMember).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "You are already a member of this team",
      });
    });
  });

  describe("removeMember", () => {
    it("should remove member successfully", async () => {
      req.params = { id: "1", userId: "2" };

      Team.isOwner.mockResolvedValue(true);
      Team.removeMember.mockResolvedValue({ team_id: 1, user_id: 2 });

      await teamController.removeMember(req, res, next);

      expect(Team.isOwner).toHaveBeenCalledWith("1", req.user.id);
      expect(Team.removeMember).toHaveBeenCalledWith("1", "2");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Member removed successfully",
      });
    });

    it("should return 403 if user is not owner", async () => {
      req.params = { id: "1", userId: "2" };

      Team.isOwner.mockResolvedValue(false);

      await teamController.removeMember(req, res, next);

      expect(Team.removeMember).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Only team owner can remove members",
      });
    });

    it("should not allow owner to remove themselves", async () => {
      req.params = { id: "1", userId: "1" };

      Team.isOwner.mockResolvedValue(true);

      await teamController.removeMember(req, res, next);

      expect(Team.removeMember).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Team owner cannot remove themselves",
      });
    });
  });
});
