// Mock the database pool - must be before importing models
jest.mock("../../src/config/database", () => {
  const { mockPool } = require("../helpers/mockPool");
  return {
    pool: mockPool,
  };
});

const Team = require("../../src/models/teamModel");
const {
  mockPool,
  mockQuery,
  mockClient,
  resetMocks,
} = require("../helpers/mockPool");
const { mockTeam } = require("../helpers/mockData");

describe("Team Model", () => {
  beforeEach(() => {
    resetMocks();
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create a new team and add owner as member", async () => {
      mockClient.query
        .mockResolvedValueOnce({ command: "BEGIN" })
        .mockResolvedValueOnce({ rows: [mockTeam] })
        .mockResolvedValueOnce({ rows: [{ team_id: 1, user_id: 1 }] })
        .mockResolvedValueOnce({ command: "COMMIT" });

      const result = await Team.create({
        name: "Test Team",
        ownerId: 1,
      });

      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO teams"),
        expect.any(Array),
      );
      expect(mockClient.release).toHaveBeenCalled();
      expect(result).toEqual(mockTeam);
    });

    it("should rollback on error", async () => {
      const error = new Error("Database error");

      mockClient.query
        .mockResolvedValueOnce({ command: "BEGIN" })
        .mockRejectedValueOnce(error);

      await expect(
        Team.create({ name: "Test Team", ownerId: 1 }),
      ).rejects.toThrow("Database error");

      expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe("findAll", () => {
    it("should find all teams for a user", async () => {
      mockQuery.mockResolvedValue({
        rows: [
          {
            ...mockTeam,
            owner_name: "Test User",
            owner_email: "test@example.com",
            member_count: "3",
          },
        ],
      });

      const result = await Team.findAll(1);

      expect(mockQuery).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Array);
      expect(result[0]).toHaveProperty("member_count");
    });

    it("should find all teams without user filter", async () => {
      mockQuery.mockResolvedValue({ rows: [mockTeam] });

      const result = await Team.findAll();

      expect(mockQuery).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Array);
    });
  });

  describe("findById", () => {
    it("should find team by ID with members", async () => {
      const members = [
        {
          id: 1,
          name: "User 1",
          email: "user1@example.com",
          joined_at: new Date(),
        },
      ];

      mockQuery
        .mockResolvedValueOnce({ rows: [mockTeam] })
        .mockResolvedValueOnce({ rows: members });

      const result = await Team.findById(1);

      expect(mockQuery).toHaveBeenCalledTimes(2);
      expect(result).toHaveProperty("members");
      expect(result.members).toEqual(members);
    });

    it("should return null if team not found", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await Team.findById(999);

      expect(result).toBeNull();
    });
  });

  describe("addMember", () => {
    it("should add a member to team", async () => {
      const membership = { team_id: 1, user_id: 2 };
      mockQuery.mockResolvedValue({ rows: [membership] });

      const result = await Team.addMember(1, 2);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO team_members"),
        [1, 2],
      );
      expect(result).toEqual(membership);
    });
  });

  describe("isMember", () => {
    it("should return true if user is team member", async () => {
      mockQuery.mockResolvedValue({ rows: [{ team_id: 1, user_id: 1 }] });

      const result = await Team.isMember(1, 1);

      expect(result).toBe(true);
    });

    it("should return false if user is not team member", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await Team.isMember(1, 999);

      expect(result).toBe(false);
    });
  });

  describe("isOwner", () => {
    it("should return true if user is team owner", async () => {
      mockQuery.mockResolvedValue({ rows: [mockTeam] });

      const result = await Team.isOwner(1, 1);

      expect(result).toBe(true);
    });

    it("should return false if user is not team owner", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await Team.isOwner(1, 999);

      expect(result).toBe(false);
    });
  });

  describe("removeMember", () => {
    it("should remove a member from team", async () => {
      const membership = { team_id: 1, user_id: 2 };
      mockQuery.mockResolvedValue({ rows: [membership] });

      const result = await Team.removeMember(1, 2);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM team_members"),
        [1, 2],
      );
      expect(result).toEqual(membership);
    });
  });
});
