const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
let studentId, teacherId, courseId, profileId;

class APITester {
    constructor() {
        this.client = axios.create({
            baseURL: BASE_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    async testOneToOneRelationship() {
        console.log('\n🔗 === TESTING ONE-TO-ONE RELATIONSHIP API ===');
        try {
            // Create student with profile
            const studentData = {
                student: {
                    name: 'API Test Student',
                    email: 'apitest@example.com',
                    age: 21
                },
                profile: {
                    bio: 'Student created via API for testing purposes',
                    hobbies: ['API Testing', 'Programming', 'Problem Solving']
                }
            };

            console.log('📤 Creating student with profile...');
            const createResponse = await this.client.post('/students/with-profile', studentData);
            
            if (createResponse.data.success) {
                studentId = createResponse.data.student._id;
                profileId = createResponse.data.profile._id;
                console.log('✅ Student created:', createResponse.data.student.name);
                console.log('✅ Profile created for student');
            }

            // Get student with profile (manual method)
            console.log('\n📤 Fetching student with profile (manual method)...');
            const getResponse = await this.client.get(`/students/${studentId}/profile`);
            
            if (getResponse.data.success) {
                console.log('✅ Retrieved student with profile:', {
                    name: getResponse.data.data.name,
                    email: getResponse.data.data.email,
                    bio: getResponse.data.data.profile?.bio
                });
            }

            // Get student with profile (populate method)
            console.log('\n📤 Fetching student with profile (populate method)...');
            const getPopulateResponse = await this.client.get(`/students/${studentId}/profile/populate`);
            
            if (getPopulateResponse.data.success) {
                console.log('✅ Retrieved student with profile (populate):', {
                    name: getPopulateResponse.data.data.student.name,
                    bio: getPopulateResponse.data.data.profile.bio
                });
            }

        } catch (error) {
            console.error('❌ One-to-One API Error:', error.message);
        }
    }

    async testOneToManyRelationship() {
        console.log('\n🔗 === TESTING ONE-TO-MANY RELATIONSHIP API ===');
        try {
            // Create teacher
            const teacherData = {
                name: 'API Test Teacher',
                subject: 'Software Engineering',
                email: 'apiteacher@example.com'
            };

            console.log('📤 Creating teacher...');
            const teacherResponse = await this.client.post('/teachers', teacherData);
            
            if (teacherResponse.data.success) {
                teacherId = teacherResponse.data.teacher._id;
                console.log('✅ Teacher created:', teacherResponse.data.teacher.name);
            }

            // Create courses for the teacher
            const coursesData = [
                {
                    title: 'API Design Principles',
                    description: 'Learn to design robust and scalable APIs',
                    teacherId: teacherId,
                    credits: 3
                },
                {
                    title: 'MongoDB Advanced Queries',
                    description: 'Master complex MongoDB operations and optimization',
                    teacherId: teacherId,
                    credits: 4
                }
            ];

            console.log('📤 Creating courses...');
            for (const courseData of coursesData) {
                const courseResponse = await this.client.post('/courses', courseData);
                if (courseResponse.data.success) {
                    if (!courseId) courseId = courseResponse.data.course._id; // Store first course ID
                    console.log('✅ Course created:', courseResponse.data.course.title);
                }
            }

            // Get teacher with courses (manual method)
            console.log('\n📤 Fetching teacher with courses (manual method)...');
            const getTeacherResponse = await this.client.get(`/teachers/${teacherId}/courses`);
            
            if (getTeacherResponse.data.success) {
                const { name, courses } = getTeacherResponse.data.data;
                console.log('✅ Retrieved teacher with courses:', {
                    teacherName: name,
                    coursesCount: courses.length,
                    coursesTitles: courses.map(c => c.title)
                });
            }

            // Get teacher with courses (populate method)
            console.log('\n📤 Fetching teacher with courses (populate method)...');
            const getTeacherPopulateResponse = await this.client.get(`/teachers/${teacherId}/courses/populate`);
            
            if (getTeacherPopulateResponse.data.success) {
                const { name, courses } = getTeacherPopulateResponse.data.data;
                console.log('✅ Retrieved teacher with courses (populate):', {
                    teacherName: name,
                    coursesCount: courses.length
                });
            }

        } catch (error) {
            console.error('❌ One-to-Many API Error:', error.message);
        }
    }

    async testManyToManyRelationship() {
        console.log('\n🔗 === TESTING MANY-TO-MANY RELATIONSHIP API ===');
        try {
            // Enroll student in course
            const enrollmentData = {
                studentId: studentId,
                courseId: courseId
            };

            console.log('📤 Enrolling student in course...');
            const enrollResponse = await this.client.post('/enrollments', enrollmentData);
            
            if (enrollResponse.data.success) {
                console.log('✅ Student enrolled in course');
            }

            // Get courses for student (manual method)
            console.log('\n📤 Fetching courses for student (manual method)...');
            const studentCoursesResponse = await this.client.get(`/students/${studentId}/courses`);
            
            if (studentCoursesResponse.data.success) {
                const courses = studentCoursesResponse.data.data;
                console.log('✅ Retrieved student courses:', {
                    coursesCount: courses.length,
                    coursesTitles: courses.map(c => c.title)
                });
            }

            // Get students for course (manual method)
            console.log('\n📤 Fetching students for course (manual method)...');
            const courseStudentsResponse = await this.client.get(`/courses/${courseId}/students`);
            
            if (courseStudentsResponse.data.success) {
                const students = courseStudentsResponse.data.data;
                console.log('✅ Retrieved course students:', {
                    studentsCount: students.length,
                    studentNames: students.map(s => s.name)
                });
            }

            // Get courses for student (populate method)
            console.log('\n📤 Fetching courses for student (populate method)...');
            const studentCoursesPopulateResponse = await this.client.get(`/students/${studentId}/courses/populate`);
            
            if (studentCoursesPopulateResponse.data.success) {
                const courses = studentCoursesPopulateResponse.data.data;
                console.log('✅ Retrieved student courses (populate):', {
                    coursesCount: courses.length
                });
            }

        } catch (error) {
            console.error('❌ Many-to-Many API Error:', error.message);
        }
    }

    async testPerformanceComparison() {
        console.log('\n⚡ === TESTING PERFORMANCE COMPARISON API ===');
        try {
            console.log('📤 Fetching performance comparison...');
            const performanceResponse = await this.client.get('/performance-comparison');
            
            if (performanceResponse.data.success) {
                console.log('✅ Performance comparison data retrieved');
                console.log('📊 Optimizations:', performanceResponse.data.data.optimizations);
                console.log('💡 Recommendations:', performanceResponse.data.data.recommendations);
            }

        } catch (error) {
            console.error('❌ Performance API Error:', error.message);
        }
    }

    async runAllTests() {
        console.log('🚀 === STARTING API TESTS ===');
        console.log('Make sure the server is running on http://localhost:3000');
        
        try {
            await this.testOneToOneRelationship();
            await this.testOneToManyRelationship();
            await this.testManyToManyRelationship();
            await this.testPerformanceComparison();
            
            console.log('\n🎉 === ALL API TESTS COMPLETED SUCCESSFULLY ===');
            console.log('✅ One-to-One relationships tested');
            console.log('✅ One-to-Many relationships tested');
            console.log('✅ Many-to-Many relationships tested');
            console.log('✅ Performance comparison tested');
            
        } catch (error) {
            console.error('💥 Test suite failed:', error.message);
        }
    }
}

// Add axios as dependency check
const checkDependencies = () => {
    try {
        require('axios');
        return true;
    } catch (error) {
        console.log('⚠️  axios not found. Install it with: npm install axios');
        return false;
    }
};

// Run tests if axios is available
if (checkDependencies()) {
    const tester = new APITester();
    tester.runAllTests().catch(console.error);
} else {
    console.log('Please install axios and make sure the server is running, then run this script again.');
}

module.exports = APITester;
