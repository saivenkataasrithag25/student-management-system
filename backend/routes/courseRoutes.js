const express = require('express');
const router = express.Router();
const controller = require('../controllers/courseController');
router.get('/', controller.getCourses);
router.get('/:id', controller.getCourse);
router.post('/', controller.addCourse);
router.put('/:id', controller.editCourse);
router.delete('/:id', controller.removeCourse);
module.exports = router;
