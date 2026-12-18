const Course = require('../models/Course');
const logActivity = require('../utils/auditLog');

const validateCourse = data => Boolean(
    data && typeof data.course_name === 'string' && data.course_name.trim().length > 0 && data.course_name.length <= 100 &&
    typeof data.course_code === 'string' && data.course_code.trim().length > 0 && data.course_code.length <= 20
);

exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.getAllCourses();
        res.json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to load courses.' });
    }
};

exports.getCourse = async (req, res) => {
    try {
        const course = await Course.getCourseById(req.params.id);
        if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
        res.json({ success: true, data: course });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to load course.' });
    }
};

exports.addCourse = async (req, res) => {
    try {
        if (!validateCourse(req.body)) return res.status(400).json({ success: false, message: 'Course name and course code are required.' });
        const courseId = await Course.createCourse(req.body);
        await logActivity(req.admin.adminId, 'CREATE', 'course', courseId, `Added course ${req.body.course_name.trim()}`);
        res.status(201).json({ success: true, message: 'Course added successfully.', courseId });
    } catch (error) {
        res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Course code already exists.' : 'Unable to add course.' });
    }
};

exports.editCourse = async (req, res) => {
    try {
        if (!validateCourse(req.body)) return res.status(400).json({ success: false, message: 'Course name and course code are required.' });
        const existing = await Course.getCourseById(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Course not found.' });
        await Course.updateCourse(req.params.id, req.body);
        await logActivity(req.admin.adminId, 'UPDATE', 'course', req.params.id, `Updated course ${req.body.course_name.trim()}`);
        res.json({ success: true, message: 'Course updated successfully.' });
    } catch (error) {
        res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Course code already exists.' : 'Unable to update course.' });
    }
};

exports.removeCourse = async (req, res) => {
    try {
        const existing = await Course.getCourseById(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Course not found.' });
        if (Number(existing.student_count) > 0) return res.status(409).json({ success: false, message: 'Reassign students before deleting this course.' });
        await Course.deleteCourse(req.params.id);
        await logActivity(req.admin.adminId, 'DELETE', 'course', req.params.id, `Deleted course ${existing.course_name}`);
        res.json({ success: true, message: 'Course deleted successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to delete course.' });
    }
};
