// Run with: npm run seed   (wipes the database and inserts demo data)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const Mark = require('./models/Mark');
const Assignment = require('./models/Assignment');

const dayOffset = (n) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
};

(async () => {
  await connectDB();
  await Promise.all([User, Course, Attendance, Mark, Assignment].map((m) => m.deleteMany({})));

  await User.create({ name: 'System Admin', email: 'admin@school.com', password: 'admin123', role: 'admin' });

  const teachers = await User.create([
    { name: 'Priya Sharma', email: 'teacher@school.com', password: 'teacher123', role: 'teacher', department: 'Science', qualification: 'M.Sc Physics', phone: '9876500001' },
    { name: 'Rahul Verma', email: 'rahul@school.com', password: 'teacher123', role: 'teacher', department: 'Mathematics', qualification: 'M.Sc Mathematics', phone: '9876500002' },
  ]);

  const names = ['Aarav Reddy', 'Ananya Rao', 'Karthik Naidu', 'Sneha Patel', 'Rohan Kumar', 'Divya Menon', 'Arjun Singh', 'Meera Iyer'];
  const students = await User.create(names.map((name, i) => ({
    name,
    email: i === 0 ? 'student@school.com' : `${name.split(' ')[0].toLowerCase()}@school.com`,
    password: 'student123',
    role: 'student',
    rollNo: `S${String(i + 1).padStart(3, '0')}`,
    className: i < 4 ? '10-A' : '10-B',
    guardianName: `Guardian of ${name.split(' ')[0]}`,
    phone: `98765001${String(i).padStart(2, '0')}`,
  })));

  const ids = students.map((s) => s._id);
  const courses = await Course.create([
    { name: 'Mathematics', code: 'MATH101', description: 'Algebra, geometry and trigonometry', teacher: teachers[1]._id, students: ids },
    { name: 'Physics', code: 'PHY101', description: 'Motion, forces and energy', teacher: teachers[0]._id, students: ids.slice(0, 6) },
    { name: 'Computer Science', code: 'CS101', description: 'Programming fundamentals', teacher: teachers[0]._id, students: ids.slice(2) },
  ]);

  const attendance = [];
  const marks = [];
  courses.forEach((c, ci) => {
    c.students.forEach((sid, si) => {
      for (let d = 0; d < 6; d++) {
        const roll = (si * 7 + d * 3 + ci * 5) % 10;
        attendance.push({ course: c._id, student: sid, date: dayOffset(-d), status: roll === 0 ? 'absent' : roll === 1 ? 'late' : 'present', markedBy: c.teacher });
      }
      marks.push({ course: c._id, student: sid, examName: 'Unit Test 1', score: 55 + ((si * 13 + ci * 7) % 41), maxScore: 100, addedBy: c.teacher });
      marks.push({ course: c._id, student: sid, examName: 'Mid Term', score: 60 + ((si * 11 + ci * 9) % 36), maxScore: 100, addedBy: c.teacher });
    });
  });
  await Attendance.insertMany(attendance);
  await Mark.insertMany(marks);

  await Assignment.insertMany([
    { course: courses[0]._id, title: 'Quadratic equations worksheet', description: 'Solve all problems from exercise 4.2', dueDate: dayOffset(5), createdBy: teachers[1]._id },
    { course: courses[1]._id, title: "Newton's laws lab report", description: 'Write up the trolley experiment with a graph', dueDate: dayOffset(8), createdBy: teachers[0]._id },
    { course: courses[2]._id, title: 'Build a calculator in Python', description: 'Submit the .py file with comments', dueDate: dayOffset(12), createdBy: teachers[0]._id },
    { course: courses[0]._id, title: 'Trigonometry revision quiz', description: 'Chapters 5 and 6', dueDate: dayOffset(-3), createdBy: teachers[1]._id },
  ]);

  console.log('\n✅ Demo data created. Log in with:');
  console.log('   Admin   : admin@school.com   / admin123');
  console.log('   Teacher : teacher@school.com / teacher123');
  console.log('   Student : student@school.com / student123\n');
  await mongoose.disconnect();
})();
