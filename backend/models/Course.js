const { pool } = require("../config/db");

// Get all courses with enrolled student counts
const getAllCourses = async () => {
    const [rows] = await pool.query(`
        SELECT
            c.*,
            COUNT(s.student_id) AS student_count
        FROM courses c
        LEFT JOIN students s
            ON c.course_id = s.course_id
        GROUP BY c.course_id
        ORDER BY c.course_id DESC
    `);

    return rows;
};

// Get course by ID with enrolled student count
const getCourseById = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            c.*,
            COUNT(s.student_id) AS student_count
        FROM courses c
        LEFT JOIN students s
            ON c.course_id = s.course_id
        WHERE c.course_id = ?
        GROUP BY c.course_id
    `, [id]);

    return rows[0];
};

// Create course
const createCourse = async (course) => {
    const {
        course_name,
        course_code,
        duration,
        description
    } = course;

    const [result] = await pool.query(
        `INSERT INTO courses
        (course_name, course_code, duration, description)
        VALUES (?, ?, ?, ?)`,
        [
            course_name,
            course_code,
            duration || null,
            description || null
        ]
    );

    return result.insertId;
};

// Update course
const updateCourse = async (id, course) => {
    const {
        course_name,
        course_code,
        duration,
        description
    } = course;

    const [result] = await pool.query(
        `UPDATE courses SET
            course_name = ?,
            course_code = ?,
            duration = ?,
            description = ?
         WHERE course_id = ?`,
        [
            course_name,
            course_code,
            duration || null,
            description || null,
            id
        ]
    );

    return result.affectedRows;
};

// Delete course
const deleteCourse = async (id) => {
    const [result] = await pool.query(
        "DELETE FROM courses WHERE course_id = ?",
        [id]
    );

    return result.affectedRows;
};

module.exports = {
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse
};
