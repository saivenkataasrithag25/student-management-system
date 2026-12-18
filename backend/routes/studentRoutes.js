const express = require('express');
const router = express.Router();
const controller = require('../controllers/studentController');
router.get('/', controller.getStudents);
router.get('/:id', controller.getStudent);
router.post('/', controller.addStudent);
router.put('/:id', controller.editStudent);
router.delete('/:id', controller.removeStudent);
module.exports = router;
