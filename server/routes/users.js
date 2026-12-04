// Admin only: manage teachers and students
const router = require('express').Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const { protect, authorize, wrap } = require('../middleware/auth');
const { pick } = require('../utils/helpers');

const FIELDS = ['name', 'email', 'password', 'phone', 'address', 'rollNo', 'className',
  'guardianName', 'dob', 'department', 'qualification', 'isActive'];

router.use(protect, authorize('admin'));

// GET /api/users?role=student&search=john
router.get('/', wrap(async (req, res) => {
  const { role, search } = req.query;
  const q = { role: { $in: ['teacher', 'student'] } };
  if (role) q.role = role;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    q.$or = [{ name: rx }, { email: rx }, { rollNo: rx }];
  }
  res.json(await User.find(q).sort('-createdAt'));
}));

// POST /api/users
router.post('/', wrap(async (req, res) => {
  const { role } = req.body;
  if (!['teacher', 'student'].includes(role))
    return res.status(400).json({ message: 'Role must be teacher or student' });
  const user = await User.create({ ...pick(req.body, FIELDS), role });
  res.status(201).json(user);
}));

// PUT /api/users/:id
router.put('/:id', wrap(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: { $in: ['teacher', 'student'] } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  const data = pick(req.body, FIELDS);
  if (!data.password) delete data.password; // keep old password when left blank
  Object.assign(user, data);
  await user.save();
  res.json(user);
}));

// DELETE /api/users/:id  (also cleans up related records)
router.delete('/:id', wrap(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: { $in: ['teacher', 'student'] } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'student') {
    await Course.updateMany({ students: user._id }, { $pull: { students: user._id } });
    await Attendance.deleteMany({ student: user._id });
    await Mark.deleteMany({ student: user._id });
  } else {
    await Course.updateMany({ teacher: user._id }, { $unset: { teacher: 1 } });
  }
  await user.deleteOne();
  res.json({ message: 'User deleted' });
}));

module.exports = router;
