const { pool } = require("../config/db");

// Get all students
const getAllStudents = async () => {
    const [rows] = await pool.query(`
        SELECT
            s.*,
            c.course_name,
            c.course_code
        FROM students s
        LEFT JOIN courses c ON s.course_id = c.course_id
        ORDER BY s.student_id DESC
    `);

    return rows;
};

// Get student by ID
const getStudentById = async (id) => {
    const [rows] = await pool.query(
        `SELECT s.*, c.course_name, c.course_code
         FROM students s
         LEFT JOIN courses c ON s.course_id = c.course_id
         WHERE s.student_id = ?`,
        [id]
    );

    return rows[0];
};

// Add student
const createStudent = async (student) => {
    const {
        name,
        email,
        phone,
        date_of_birth,
        gender,
        course_id,
        status
    } = student;

    const [result] = await pool.query(
        `INSERT INTO students
        (name, email, phone, date_of_birth, gender, course_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            name,
            email,
            phone || null,
            date_of_birth || null,
            gender || null,
            course_id || null,
            status || "Active"
        ]
    );

    return result.insertId;
};

// Update student
const updateStudent = async (id, student) => {
    const {
        name,
        email,
        phone,
        date_of_birth,
        gender,
        course_id,
        status
    } = student;

    const [result] = await pool.query(
        `UPDATE students SET
            name = ?,
            email = ?,
            phone = ?,
            date_of_birth = ?,
            gender = ?,
            course_id = ?,
            status = ?
         WHERE student_id = ?`,
        [
            name,
            email,
            phone || null,
            date_of_birth || null,
            gender || null,
            course_id || null,
            status || "Active",
            id
        ]
    );

    return result.affectedRows;
};

// Delete student
const deleteStudent = async (id) => {
    const [result] = await pool.query(
        "DELETE FROM students WHERE student_id = ?",
        [id]
    );

    return result.affectedRows;
};

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
};
