const router = require('express').Router();
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Assignment = require('../models/Assignment');
const { protect, authorize, wrap } = require('../middleware/auth');
const { pick, getOwnedCourse } = require('../utils/helpers');

router.use(protect);

// GET /api/courses  -> admin: all, teacher: assigned, student: enrolled
router.get('/', wrap(async (req, res) => {
  const q = {};
  if (req.user.role === 'teacher') q.teacher = req.user._id;
  if (req.user.role === 'student') q.students = req.user._id;

  const courses = await Course.find(q)
    .populate('teacher', 'name email department')
    .populate('students', 'name rollNo className email')
    .sort('name');

  res.json(courses.map((c) => {
    const o = c.toJSON();
    if (req.user.role === 'student') {
      o.studentCount = o.students.length;
      delete o.students; // students cannot see classmates
    }
    return o;
  }));
}));

// GET /api/courses/:id/students  (admin or owning teacher)
router.get('/:id/students', authorize('admin', 'teacher'), wrap(async (req, res) => {
  const course = await getOwnedCourse(req.user, req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  await course.populate('students', 'name rollNo className email');
  res.json(course.students);
}));

// Admin: create / update / delete
router.post('/', authorize('admin'), wrap(async (req, res) => {
  const course = await Course.create(pick(req.body, ['name', 'code', 'description', 'teacher', 'students']));
  res.status(201).json(course);
}));

router.put('/:id', authorize('admin'), wrap(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  const data = pick(req.body, ['name', 'code', 'description', 'teacher', 'students']);
  if (data.teacher === '') data.teacher = undefined;
  Object.assign(course, data);
  await course.save();
  res.json(course);
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  await Promise.all([
    Attendance.deleteMany({ course: course._id }),
    Mark.deleteMany({ course: course._id }),
    Assignment.deleteMany({ course: course._id }),
  ]);
  await course.deleteOne();
  res.json({ message: 'Course deleted' });
}));

module.exports = router;
