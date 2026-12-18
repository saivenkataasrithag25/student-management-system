const Student = require('../models/Student');
const logActivity = require('../utils/auditLog');

const validStudent = (data) => {
    const validGenders = ['', null, 'Male', 'Female', 'Other'];
    const validStatuses = ['Active', 'Inactive'];
    return Boolean(
        data && typeof data.name === 'string' && data.name.trim().length > 0 && data.name.trim().length <= 100 &&
        typeof data.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()) && data.email.length <= 100 &&
        (data.phone == null || String(data.phone).length <= 15) &&
        validGenders.includes(data.gender ?? '') &&
        validStatuses.includes(data.status || 'Active') &&
        (data.course_id == null || data.course_id === '' || Number.isInteger(Number(data.course_id)))
    );
};

exports.getStudents = async (req, res) => {
    try {
        const students = await Student.getAllStudents();
        res.json({ success: true, count: students.length, data: students });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to load students.' });
    }
};

exports.getStudent = async (req, res) => {
    try {
        const student = await Student.getStudentById(req.params.id);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to load student.' });
    }
};

exports.addStudent = async (req, res) => {
    try {
        if (!validStudent(req.body)) return res.status(400).json({ success: false, message: 'Please provide valid student details.' });
        const studentId = await Student.createStudent(req.body);
        await logActivity(req.admin.adminId, 'CREATE', 'student', studentId, `Added student ${req.body.name.trim()}`);
        res.status(201).json({ success: true, message: 'Student added successfully.', studentId });
    } catch (error) {
        res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Email already exists.' : 'Unable to add student.' });
    }
};

exports.editStudent = async (req, res) => {
    try {
        if (!validStudent(req.body)) return res.status(400).json({ success: false, message: 'Please provide valid student details.' });
        const updated = await Student.updateStudent(req.params.id, req.body);
        if (!updated) {
            const existing = await Student.getStudentById(req.params.id);
            if (!existing) return res.status(404).json({ success: false, message: 'Student not found.' });
        }
        await logActivity(req.admin.adminId, 'UPDATE', 'student', req.params.id, `Updated student ${req.body.name.trim()}`);
        res.json({ success: true, message: 'Student updated successfully.' });
    } catch (error) {
        res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'Email already exists.' : 'Unable to update student.' });
    }
};

exports.removeStudent = async (req, res) => {
    try {
        const existing = await Student.getStudentById(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Student not found.' });
        await Student.deleteStudent(req.params.id);
        await logActivity(req.admin.adminId, 'DELETE', 'student', req.params.id, `Deleted student ${existing.name}`);
        res.json({ success: true, message: 'Student deleted successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to delete student.' });
    }
};
