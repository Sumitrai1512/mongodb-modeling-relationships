const express = require('express');
const router = express.Router();
const relationshipController = require('../controllers/relationshipController');

// Task 1: One-to-One Relationship Routes
router.post('/students/with-profile', relationshipController.createStudentWithProfile);
router.get('/students/:studentId/profile', relationshipController.getStudentWithProfile);
router.get('/students/:studentId/profile/populate', relationshipController.getStudentWithProfilePopulate);

// Task 2: One-to-Many Relationship Routes
router.post('/teachers', relationshipController.createTeacher);
router.post('/courses', relationshipController.createCourse);
router.get('/teachers/:teacherId/courses', relationshipController.getTeacherWithCourses);
router.get('/teachers/:teacherId/courses/populate', relationshipController.getTeacherWithCoursesPopulate);

// Task 3: Many-to-Many Relationship Routes
router.post('/enrollments', relationshipController.enrollStudentInCourse);
router.get('/students/:studentId/courses', relationshipController.getStudentCourses);
router.get('/courses/:courseId/students', relationshipController.getCourseStudents);
router.get('/students/:studentId/courses/populate', relationshipController.getStudentCoursesPopulate);
router.get('/courses/:courseId/students/populate', relationshipController.getCourseStudentsPopulate);

// Performance comparison endpoint
router.get('/performance-comparison', relationshipController.performanceComparison);

module.exports = router;
