const { pool } = require("../config/database");

class Task {
  static async create({
    title,
    description,
    dueDate,
    status = "open",
    assignedTo,
    createdBy,
    teamId,
  }) {
    const query = `
      INSERT INTO tasks (title, description, due_date, status, assigned_to, created_by, team_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const result = await pool.query(query, [
      title,
      description,
      dueDate,
      status,
      assignedTo,
      createdBy,
      teamId,
    ]);

    return result.rows[0];
  }

  static async findAll({ status, search, sort = "created_at", userId }) {
    let query = `
      SELECT 
        t.*,
        u1.name as created_by_name,
        u2.name as assigned_to_name,
        tm.name as team_name,
        COUNT(DISTINCT c.id) as comment_count,
        COUNT(DISTINCT a.id) as attachment_count
      FROM tasks t
      LEFT JOIN users u1 ON t.created_by = u1.id
      LEFT JOIN users u2 ON t.assigned_to = u2.id
      LEFT JOIN teams tm ON t.team_id = tm.id
      LEFT JOIN comments c ON t.id = c.task_id
      LEFT JOIN attachments a ON t.id = a.task_id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (userId) {
      query += ` AND (t.created_by = $${paramIndex} OR t.assigned_to = $${paramIndex})`;
      params.push(userId);
      paramIndex++;
    }

    if (status) {
      query += ` AND t.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (search) {
      query += ` AND (t.title ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` GROUP BY t.id, u1.name, u2.name, tm.name`;

    const validSortFields = [
      "created_at",
      "due_date",
      "title",
      "status",
      "updated_at",
    ];
    const sortField = validSortFields.includes(sort) ? sort : "created_at";
    query += ` ORDER BY t.${sortField} DESC`;

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT 
        t.*,
        u1.name as created_by_name,
        u1.email as created_by_email,
        u2.name as assigned_to_name,
        u2.email as assigned_to_email,
        tm.name as team_name
      FROM tasks t
      LEFT JOIN users u1 ON t.created_by = u1.id
      LEFT JOIN users u2 ON t.assigned_to = u2.id
      LEFT JOIN teams tm ON t.team_id = tm.id
      WHERE t.id = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const task = result.rows[0];

    const attachmentsQuery = `
      SELECT a.*, u.name as uploaded_by_name
      FROM attachments a
      LEFT JOIN users u ON a.uploaded_by = u.id
      WHERE a.task_id = $1
    `;
    const attachments = await pool.query(attachmentsQuery, [id]);
    task.attachments = attachments.rows;

    return task;
  }

  static async update(
    id,
    { title, description, dueDate, status, assignedTo, teamId },
  ) {
    const query = `
      UPDATE tasks
      SET 
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        due_date = COALESCE($3, due_date),
        status = COALESCE($4, status),
        assigned_to = COALESCE($5, assigned_to),
        team_id = COALESCE($6, team_id),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `;

    const result = await pool.query(query, [
      title,
      description,
      dueDate,
      status,
      assignedTo,
      teamId,
      id,
    ]);

    return result.rows[0];
  }

  static async delete(id) {
    const query = "DELETE FROM tasks WHERE id = $1 RETURNING *";
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async markComplete(id) {
    const query = `
      UPDATE tasks
      SET status = 'completed', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async addAttachment(
    taskId,
    { fileName, filePath, fileSize, uploadedBy },
  ) {
    const query = `
      INSERT INTO attachments (task_id, file_name, file_path, file_size, uploaded_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await pool.query(query, [
      taskId,
      fileName,
      filePath,
      fileSize,
      uploadedBy,
    ]);
    return result.rows[0];
  }
}

module.exports = Task;
