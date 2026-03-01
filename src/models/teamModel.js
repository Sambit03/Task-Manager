const { pool } = require("../config/database");

class Team {
  static async create({ name, ownerId }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const teamQuery = `
        INSERT INTO teams (name, owner_id)
        VALUES ($1, $2)
        RETURNING *
      `;
      const teamResult = await client.query(teamQuery, [name, ownerId]);
      const team = teamResult.rows[0];

      const memberQuery = `
        INSERT INTO team_members (team_id, user_id)
        VALUES ($1, $2)
      `;
      await client.query(memberQuery, [team.id, ownerId]);

      await client.query("COMMIT");
      return team;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  static async findAll(userId = null) {
    let query = `
      SELECT 
        t.*,
        u.name as owner_name,
        u.email as owner_email,
        COUNT(DISTINCT tm.user_id) as member_count
      FROM teams t
      LEFT JOIN users u ON t.owner_id = u.id
      LEFT JOIN team_members tm ON t.id = tm.team_id
    `;

    const params = [];
    if (userId) {
      query += ` WHERE tm.user_id = $1`;
      params.push(userId);
    }

    query += ` GROUP BY t.id, u.name, u.email ORDER BY t.created_at DESC`;

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async findById(id) {
    const teamQuery = `
      SELECT 
        t.*,
        u.name as owner_name,
        u.email as owner_email
      FROM teams t
      LEFT JOIN users u ON t.owner_id = u.id
      WHERE t.id = $1
    `;

    const teamResult = await pool.query(teamQuery, [id]);

    if (teamResult.rows.length === 0) {
      return null;
    }

    const team = teamResult.rows[0];

    const membersQuery = `
      SELECT 
        u.id,
        u.name,
        u.email,
        tm.joined_at
      FROM team_members tm
      JOIN users u ON tm.user_id = u.id
      WHERE tm.team_id = $1
      ORDER BY tm.joined_at ASC
    `;

    const membersResult = await pool.query(membersQuery, [id]);
    team.members = membersResult.rows;

    return team;
  }

  static async addMember(teamId, userId) {
    const query = `
      INSERT INTO team_members (team_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (team_id, user_id) DO NOTHING
      RETURNING *
    `;

    const result = await pool.query(query, [teamId, userId]);
    return result.rows[0];
  }

  static async isMember(teamId, userId) {
    const query = `
      SELECT * FROM team_members
      WHERE team_id = $1 AND user_id = $2
    `;

    const result = await pool.query(query, [teamId, userId]);
    return result.rows.length > 0;
  }

  static async isOwner(teamId, userId) {
    const query = `
      SELECT * FROM teams
      WHERE id = $1 AND owner_id = $2
    `;

    const result = await pool.query(query, [teamId, userId]);
    return result.rows.length > 0;
  }

  static async removeMember(teamId, userId) {
    const query = `
      DELETE FROM team_members
      WHERE team_id = $1 AND user_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [teamId, userId]);
    return result.rows[0];
  }
}

module.exports = Team;
