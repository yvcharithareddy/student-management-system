// Teacher: view & manage information of their assigned students
const router = require('express').Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize, wrap } = require('../middleware/auth');
const { pick } = require('../utils/helpers');

router.use(protect, authorize('teacher'));

// GET /api/teacher/students
router.get('/students', wrap(async (req, res) => {
  const courses = await Course.find({ teacher: req.user._id }).populate('students');
  const map = new Map();
  courses.forEach((c) =>
    c.students.forEach((s) => {
      const key = String(s._id);
      if (!map.has(key)) map.set(key, { ...s.toJSON(), courses: [] });
      map.get(key).courses.push({ _id: c._id, name: c.name, code: c.code });
    })
  );
  res.json([...map.values()].sort((a, b) => a.name.localeCompare(b.name)));
}));

// PUT /api/teacher/students/:id  (only students in their courses; limited fields)
router.put('/students/:id', wrap(async (req, res) => {
  const owns = await Course.exists({ teacher: req.user._id, students: req.params.id });
  if (!owns) return res.status(403).json({ message: 'This student is not in your courses' });
  const student = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  Object.assign(student, pick(req.body, ['phone', 'address', 'guardianName', 'className']));
  await student.save();
  res.json(student);
}));

module.exports = router;
