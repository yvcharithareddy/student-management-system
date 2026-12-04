const router = require('express').Router();
const Mark = require('../models/Mark');
const Course = require('../models/Course');
const { protect, authorize, wrap } = require('../middleware/auth');
const { pick } = require('../utils/helpers');

router.use(protect);

// GET /api/marks/me  (student)
router.get('/me', authorize('student'), wrap(async (req, res) => {
  const marks = await Mark.find({ student: req.user._id }).populate('course', 'name code').sort('-createdAt');
  const totalPct = marks.reduce((sum, m) => sum + (m.score / m.maxScore) * 100, 0);
  res.json({ marks, average: marks.length ? Math.round((totalPct / marks.length) * 10) / 10 : null });
}));

// GET /api/marks?course=ID  (teacher)
router.get('/', authorize('teacher'), wrap(async (req, res) => {
  const course = await Course.findOne({ _id: req.query.course, teacher: req.user._id });
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json(await Mark.find({ course: course._id }).populate('student', 'name rollNo').sort('-createdAt'));
}));

// POST /api/marks
router.post('/', authorize('teacher'), wrap(async (req, res) => {
  const data = pick(req.body, ['course', 'student', 'examName', 'score', 'maxScore']);
  const course = await Course.findOne({ _id: data.course, teacher: req.user._id });
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (!course.students.map(String).includes(String(data.student)))
    return res.status(400).json({ message: 'Student is not enrolled in this course' });
  if (Number(data.score) > Number(data.maxScore))
    return res.status(400).json({ message: 'Score cannot be greater than the maximum score' });
  res.status(201).json(await Mark.create({ ...data, addedBy: req.user._id }));
}));

// PUT /api/marks/:id
router.put('/:id', authorize('teacher'), wrap(async (req, res) => {
  const mark = await Mark.findById(req.params.id);
  if (!mark || !(await Course.exists({ _id: mark.course, teacher: req.user._id })))
    return res.status(404).json({ message: 'Mark not found' });
  const data = pick(req.body, ['examName', 'score', 'maxScore']);
  Object.assign(mark, data);
  if (mark.score > mark.maxScore)
    return res.status(400).json({ message: 'Score cannot be greater than the maximum score' });
  await mark.save();
  res.json(mark);
}));

// DELETE /api/marks/:id
router.delete('/:id', authorize('teacher'), wrap(async (req, res) => {
  const mark = await Mark.findById(req.params.id);
  if (!mark || !(await Course.exists({ _id: mark.course, teacher: req.user._id })))
    return res.status(404).json({ message: 'Mark not found' });
  await mark.deleteOne();
  res.json({ message: 'Mark deleted' });
}));

module.exports = router;
