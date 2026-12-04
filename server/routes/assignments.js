const router = require('express').Router();
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const { protect, authorize, wrap } = require('../middleware/auth');
const { pick } = require('../utils/helpers');

router.use(protect);

// GET /api/assignments  -> admin: all, teacher: own courses, student: enrolled courses
router.get('/', wrap(async (req, res) => {
  const q = {};
  if (req.user.role !== 'admin') {
    const filter = req.user.role === 'teacher' ? { teacher: req.user._id } : { students: req.user._id };
    const ids = (await Course.find(filter).select('_id')).map((c) => c._id);
    q.course = { $in: ids };
  }
  res.json(await Assignment.find(q).populate('course', 'name code').sort('dueDate'));
}));

// POST /api/assignments (teacher)
router.post('/', authorize('teacher'), wrap(async (req, res) => {
  const data = pick(req.body, ['course', 'title', 'description', 'dueDate']);
  if (!(await Course.exists({ _id: data.course, teacher: req.user._id })))
    return res.status(404).json({ message: 'Course not found' });
  res.status(201).json(await Assignment.create({ ...data, createdBy: req.user._id }));
}));

const ownAssignment = async (req) => {
  const a = await Assignment.findById(req.params.id);
  if (!a || !(await Course.exists({ _id: a.course, teacher: req.user._id }))) return null;
  return a;
};

// PUT /api/assignments/:id
router.put('/:id', authorize('teacher'), wrap(async (req, res) => {
  const a = await ownAssignment(req);
  if (!a) return res.status(404).json({ message: 'Assignment not found' });
  Object.assign(a, pick(req.body, ['title', 'description', 'dueDate']));
  await a.save();
  res.json(a);
}));

// DELETE /api/assignments/:id
router.delete('/:id', authorize('teacher'), wrap(async (req, res) => {
  const a = await ownAssignment(req);
  if (!a) return res.status(404).json({ message: 'Assignment not found' });
  await a.deleteOne();
  res.json({ message: 'Assignment deleted' });
}));

module.exports = router;
