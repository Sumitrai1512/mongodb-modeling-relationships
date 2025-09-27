const Student = require('../models/Student');
const Profile = require('../models/Profile');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

class RelationshipController {
    // Task 1: One-to-One Relationship Methods
    
    // Create student with profile
    async createStudentWithProfile(req, res) {
        console.time('CreateStudentWithProfile');
        try {
            const { student, profile } = req.body;
            
            // Create student first
            const newStudent = new Student(student);
            await newStudent.save();
            
            // Create profile with student reference
            const newProfile = new Profile({
                ...profile,
                studentId: newStudent._id
            });
            await newProfile.save();
            
            console.timeEnd('CreateStudentWithProfile');
            res.status(201).json({
                success: true,
                student: newStudent,
                profile: newProfile
            });
        } catch (error) {
            console.timeEnd('CreateStudentWithProfile');
            res.status(400).json({ success: false, error: error.message });
        }
    }
    
    // Get student with profile (One-to-One)
    async getStudentWithProfile(req, res) {
        console.time('GetStudentWithProfile');
        try {
            const { studentId } = req.params;
            
            // Method 1: Using populate (with optimization)
            const studentWithProfile = await Student.findById(studentId)
                .lean() // Optimization: returns plain JS object
                .select('name email age') // Optimization: select only needed fields
                .exec();
            
            if (!studentWithProfile) {
                return res.status(404).json({ success: false, message: 'Student not found' });
            }
            
            const profile = await Profile.findOne({ studentId })
                .lean()
                .select('bio hobbies')
                .exec();
            
            console.timeEnd('GetStudentWithProfile');
            res.json({
                success: true,
                data: {
                    ...studentWithProfile,
                    profile
                }
            });
        } catch (error) {
            console.timeEnd('GetStudentWithProfile');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Get student with profile using populate
    async getStudentWithProfilePopulate(req, res) {
        console.time('GetStudentWithProfilePopulate');
        try {
            const { studentId } = req.params;
            
            // Using populate with optimization
            const profile = await Profile.findOne({ studentId })
                .populate({
                    path: 'studentId',
                    select: 'name email age' // Optimization: select only needed fields
                })
                .lean() // Optimization
                .select('bio hobbies studentId')
                .exec();
            
            if (!profile) {
                return res.status(404).json({ success: false, message: 'Profile not found' });
            }
            
            console.timeEnd('GetStudentWithProfilePopulate');
            res.json({
                success: true,
                data: {
                    student: profile.studentId,
                    profile: {
                        bio: profile.bio,
                        hobbies: profile.hobbies
                    }
                }
            });
        } catch (error) {
            console.timeEnd('GetStudentWithProfilePopulate');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Task 2: One-to-Many Relationship Methods
    
    // Create teacher
    async createTeacher(req, res) {
        try {
            const teacher = new Teacher(req.body);
            await teacher.save();
            res.status(201).json({ success: true, teacher });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    }
    
    // Create course
    async createCourse(req, res) {
        try {
            const course = new Course(req.body);
            await course.save();
            res.status(201).json({ success: true, course });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    }
    
    // Get teacher with all their courses (One-to-Many)
    async getTeacherWithCourses(req, res) {
        console.time('GetTeacherWithCourses');
        try {
            const { teacherId } = req.params;
            
            // Method 1: Manual query (optimized)
            const teacher = await Teacher.findById(teacherId)
                .lean()
                .select('name subject email')
                .exec();
            
            if (!teacher) {
                return res.status(404).json({ success: false, message: 'Teacher not found' });
            }
            
            const courses = await Course.find({ teacherId })
                .lean()
                .select('title description credits')
                .exec();
            
            console.timeEnd('GetTeacherWithCourses');
            res.json({
                success: true,
                data: {
                    ...teacher,
                    courses
                }
            });
        } catch (error) {
            console.timeEnd('GetTeacherWithCourses');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Get teacher with courses using populate
    async getTeacherWithCoursesPopulate(req, res) {
        console.time('GetTeacherWithCoursesPopulate');
        try {
            const { teacherId } = req.params;
            
            // Using populate - Note: We need to use a virtual or aggregation
            // Since courses reference teacher, not the other way around
            const teacher = await Teacher.findById(teacherId)
                .lean()
                .select('name subject email')
                .exec();
            
            if (!teacher) {
                return res.status(404).json({ success: false, message: 'Teacher not found' });
            }
            
            // Populate courses separately
            const courses = await Course.find({ teacherId })
                .populate({
                    path: 'teacherId',
                    select: 'name subject'
                })
                .lean()
                .select('title description credits teacherId')
                .exec();
            
            console.timeEnd('GetTeacherWithCoursesPopulate');
            res.json({
                success: true,
                data: {
                    ...teacher,
                    courses: courses.map(course => ({
                        title: course.title,
                        description: course.description,
                        credits: course.credits
                    }))
                }
            });
        } catch (error) {
            console.timeEnd('GetTeacherWithCoursesPopulate');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Task 3: Many-to-Many Relationship Methods
    
    // Enroll student in course
    async enrollStudentInCourse(req, res) {
        try {
            const { studentId, courseId } = req.body;
            
            // Check if student and course exist
            const student = await Student.findById(studentId);
            const course = await Course.findById(courseId);
            
            if (!student || !course) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Student or Course not found' 
                });
            }
            
            const enrollment = new Enrollment({ studentId, courseId });
            await enrollment.save();
            
            res.status(201).json({ success: true, enrollment });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Student already enrolled in this course' 
                });
            }
            res.status(400).json({ success: false, error: error.message });
        }
    }
    
    // Get all courses a specific student is enrolled in
    async getStudentCourses(req, res) {
        console.time('GetStudentCourses');
        try {
            const { studentId } = req.params;
            
            // Method 1: Manual query (optimized)
            const enrollments = await Enrollment.find({ studentId })
                .lean()
                .select('courseId enrollmentDate grade')
                .exec();
            
            const courseIds = enrollments.map(enrollment => enrollment.courseId);
            
            const courses = await Course.find({ _id: { $in: courseIds } })
                .populate({
                    path: 'teacherId',
                    select: 'name subject'
                })
                .lean()
                .select('title description credits teacherId')
                .exec();
            
            // Combine enrollment info with course details
            const coursesWithEnrollmentInfo = courses.map(course => {
                const enrollment = enrollments.find(e => 
                    e.courseId.toString() === course._id.toString()
                );
                return {
                    ...course,
                    enrollmentDate: enrollment.enrollmentDate,
                    grade: enrollment.grade
                };
            });
            
            console.timeEnd('GetStudentCourses');
            res.json({
                success: true,
                data: coursesWithEnrollmentInfo
            });
        } catch (error) {
            console.timeEnd('GetStudentCourses');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Get all students enrolled in a specific course
    async getCourseStudents(req, res) {
        console.time('GetCourseStudents');
        try {
            const { courseId } = req.params;
            
            // Method 1: Manual query (optimized)
            const enrollments = await Enrollment.find({ courseId })
                .lean()
                .select('studentId enrollmentDate grade')
                .exec();
            
            const studentIds = enrollments.map(enrollment => enrollment.studentId);
            
            const students = await Student.find({ _id: { $in: studentIds } })
                .lean()
                .select('name email age')
                .exec();
            
            // Combine enrollment info with student details
            const studentsWithEnrollmentInfo = students.map(student => {
                const enrollment = enrollments.find(e => 
                    e.studentId.toString() === student._id.toString()
                );
                return {
                    ...student,
                    enrollmentDate: enrollment.enrollmentDate,
                    grade: enrollment.grade
                };
            });
            
            console.timeEnd('GetCourseStudents');
            res.json({
                success: true,
                data: studentsWithEnrollmentInfo
            });
        } catch (error) {
            console.timeEnd('GetCourseStudents');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Get student courses using populate
    async getStudentCoursesPopulate(req, res) {
        console.time('GetStudentCoursesPopulate');
        try {
            const { studentId } = req.params;
            
            const enrollments = await Enrollment.find({ studentId })
                .populate({
                    path: 'courseId',
                    select: 'title description credits teacherId',
                    populate: {
                        path: 'teacherId',
                        select: 'name subject'
                    }
                })
                .populate({
                    path: 'studentId',
                    select: 'name email'
                })
                .lean()
                .select('courseId studentId enrollmentDate grade')
                .exec();
            
            console.timeEnd('GetStudentCoursesPopulate');
            res.json({
                success: true,
                data: enrollments.map(enrollment => ({
                    course: enrollment.courseId,
                    enrollmentDate: enrollment.enrollmentDate,
                    grade: enrollment.grade
                }))
            });
        } catch (error) {
            console.timeEnd('GetStudentCoursesPopulate');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Get course students using populate
    async getCourseStudentsPopulate(req, res) {
        console.time('GetCourseStudentsPopulate');
        try {
            const { courseId } = req.params;
            
            const enrollments = await Enrollment.find({ courseId })
                .populate({
                    path: 'studentId',
                    select: 'name email age'
                })
                .populate({
                    path: 'courseId',
                    select: 'title description'
                })
                .lean()
                .select('studentId courseId enrollmentDate grade')
                .exec();
            
            console.timeEnd('GetCourseStudentsPopulate');
            res.json({
                success: true,
                data: enrollments.map(enrollment => ({
                    student: enrollment.studentId,
                    enrollmentDate: enrollment.enrollmentDate,
                    grade: enrollment.grade
                }))
            });
        } catch (error) {
            console.timeEnd('GetCourseStudentsPopulate');
            res.status(500).json({ success: false, error: error.message });
        }
    }
    
    // Performance comparison endpoint
    async performanceComparison(req, res) {
        try {
            const results = {
                message: "Performance comparison completed. Check console for timing results.",
                optimizations: [
                    "Added indexes on frequently queried fields",
                    "Used .lean() to return plain JavaScript objects",
                    "Used .select() to fetch only required fields",
                    "Measured query execution times with console.time/timeEnd"
                ],
                recommendations: [
                    "Manual queries with .lean() are generally faster than populate",
                    "Populate is more convenient but has overhead",
                    "Indexes significantly improve query performance",
                    "Select only necessary fields to reduce data transfer"
                ]
            };
            
            res.json({ success: true, data: results });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }
}

module.exports = new RelationshipController();
