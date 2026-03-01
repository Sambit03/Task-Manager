const { pool } = require("../config/database");

class Comment {
  static async create({ text, userId, taskId }) {
    const query = `
      INSERT INTO comments (text, user_id, task_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const result = await pool.query(query, [text, userId, taskId]);
    return result.rows[0];
  }

  static async findByTaskId(taskId) {
    const query = `
      SELECT 
        c.*,
        u.name as user_name,
        u.email as user_email
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.task_id = $1
      ORDER BY c.created_at DESC
    `;

    const result = await pool.query(query, [taskId]);
    return result.rows;
  }

  static async update(id, text) {
    const query = `
      UPDATE comments
      SET text = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [text, id]);
    return result.rows[0];
  }

  static async delete(id) {
    const query = "DELETE FROM comments WHERE id = $1 RETURNING *";
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = "SELECT * FROM comments WHERE id = $1";
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Comment;
