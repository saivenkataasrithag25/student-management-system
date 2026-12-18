const { pool } = require('../config/db');

async function logActivity(adminId, action, entityType, entityId, description) {
    try {
        await pool.execute(
            `INSERT INTO activity_logs (admin_id, action, entity_type, entity_id, description)
             VALUES (?, ?, ?, ?, ?)`,
            [adminId || null, action, entityType, entityId || null, description]
        );
    } catch (error) {
        // Activity logging must not cause a successful CRUD operation to fail.
        console.error('Activity log error:', error.message);
    }
}

module.exports = logActivity;
