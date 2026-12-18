const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const logActivity = require('../utils/auditLog');

exports.getProfile = async (req, res) => {
    const [rows] = await pool.execute('SELECT admin_id, username, email, created_at FROM admins WHERE admin_id = ?', [req.admin.adminId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Admin account not found.' });
    res.json({ success: true, data: rows[0] });
};

exports.updateProfile = async (req, res) => {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim();
    if (!username || username.length > 50 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) {
        return res.status(400).json({ success: false, message: 'Enter a valid username and email.' });
    }
    try {
        await pool.execute('UPDATE admins SET username = ?, email = ? WHERE admin_id = ?', [username, email, req.admin.adminId]);
        await logActivity(req.admin.adminId, 'UPDATE', 'admin', req.admin.adminId, 'Updated admin profile');
        res.json({ success: true, message: 'Profile updated successfully.', admin: { id: req.admin.adminId, username, email } });
    } catch (error) {
        res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Username or email is already in use.' : 'Unable to update profile.' });
    }
};

exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 10 || newPassword.length > 128) {
        return res.status(400).json({ success: false, message: 'New password must be 10–128 characters.' });
    }
    const [rows] = await pool.execute('SELECT password FROM admins WHERE admin_id = ?', [req.admin.adminId]);
    if (!rows.length || !(await bcrypt.compare(currentPassword, rows[0].password))) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    const hash = await bcrypt.hash(newPassword, 12);
    await pool.execute('UPDATE admins SET password = ? WHERE admin_id = ?', [hash, req.admin.adminId]);
    await logActivity(req.admin.adminId, 'UPDATE', 'admin', req.admin.adminId, 'Changed admin password');
    res.json({ success: true, message: 'Password changed. Please log in again.' });
};

exports.getActivity = async (req, res) => {
    const [rows] = await pool.execute(
        `SELECT al.log_id, al.action, al.entity_type, al.entity_id, al.description, al.created_at,
                a.username AS admin_username
         FROM activity_logs al LEFT JOIN admins a ON al.admin_id = a.admin_id
         ORDER BY al.log_id DESC LIMIT 30`
    );
    res.json({ success: true, data: rows });
};

exports.exportStudents = async (req, res) => {
    const [rows] = await pool.query(`SELECT s.student_id, s.name, s.email, s.phone, s.date_of_birth, s.gender,
        c.course_name, c.course_code, s.enrollment_date, s.status
        FROM students s LEFT JOIN courses c ON s.course_id = c.course_id ORDER BY s.student_id DESC`);
    sendCSV(res, 'students.csv', ['ID','Name','Email','Phone','Date of Birth','Gender','Course','Course Code','Enrollment Date','Status'], rows.map(r => [r.student_id,r.name,r.email,r.phone,r.date_of_birth,r.gender,r.course_name,r.course_code,r.enrollment_date,r.status]));
};

exports.exportCourses = async (req, res) => {
    const [rows] = await pool.query(`SELECT c.course_id, c.course_name, c.course_code, c.duration, c.description,
        COUNT(s.student_id) AS student_count FROM courses c LEFT JOIN students s ON c.course_id=s.course_id
        GROUP BY c.course_id ORDER BY c.course_id DESC`);
    sendCSV(res, 'courses.csv', ['ID','Course Name','Course Code','Duration','Description','Students Enrolled'], rows.map(r => [r.course_id,r.course_name,r.course_code,r.duration,r.description,r.student_count]));
};

function sendCSV(res, filename, headers, rows) {
    const cell = value => {
        let text = String(value ?? '');
        if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // Prevent spreadsheet formula injection.
        return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = [headers, ...rows].map(row => row.map(cell).join(',')).join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\uFEFF' + csv);
}
