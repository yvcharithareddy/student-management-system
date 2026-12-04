const router = require('express').Router();
const Attendance = require('../models/Attendance');
const { protect, authorize, wrap } = require('../middleware/auth');
const { getOwnedCourse } = require('../utils/helpers');

router.use(protect);

const toDay = (d) => new Date(d); // 'YYYY-MM-DD' -> UTC midnight

// GET /api/attendance/me  (student)
router.get('/me', authorize('student'), wrap(async (req, res) => {
  const records = await Attendance.find({ student: req.user._id })
    .populate('course', 'name code').sort('-date');

  const byCourse = {};
  records.forEach((r) => {
    if (!r.course) return;
    const k = String(r.course._id);
    byCourse[k] = byCourse[k] || { course: r.course, total: 0, present: 0 };
    byCourse[k].total += 1;
    if (r.status !== 'absent') byCourse[k].present += 1; // late counts as attended
  });
  const summary = Object.values(byCourse).map((s) => ({
    ...s, percentage: Math.round((s.present / s.total) * 1000) / 10,
  }));
  res.json({ summary, records });
}));

// GET /api/attendance?course=ID&date=YYYY-MM-DD  (teacher/admin)
router.get('/', authorize('teacher', 'admin'), wrap(async (req, res) => {
  const { course, date } = req.query;
  if (!course || !date) return res.status(400).json({ message: 'course and date are required' });
  if (!(await getOwnedCourse(req.user, course))) return res.status(404).json({ message: 'Course not found' });
  res.json(await Attendance.find({ course, date: toDay(date) }));
}));

// GET /api/attendance/summary?course=ID  (teacher/admin) per-student percentage
router.get('/summary', authorize('teacher', 'admin'), wrap(async (req, res) => {
  const course = await getOwnedCourse(req.user, req.query.course);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  await course.populate('students', 'name rollNo');
  const records = await Attendance.find({ course: course._id });
  res.json(course.students.map((s) => {
    const mine = records.filter((r) => String(r.student) === String(s._id));
    const present = mine.filter((r) => r.status !== 'absent').length;
    return {
      student: s,
      total: mine.length,
      present,
      percentage: mine.length ? Math.round((present / mine.length) * 1000) / 10 : null,
    };
  }));
}));

// POST /api/attendance  { course, date, records:[{student,status}] }
router.post('/', authorize('teacher'), wrap(async (req, res) => {
  const { course: courseId, date, records } = req.body;
  if (!courseId || !date || !Array.isArray(records))
    return res.status(400).json({ message: 'course, date and records are required' });
  const course = await getOwnedCourse(req.user, courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const enrolled = new Set(course.students.map(String));
  const ops = records
    .filter((r) => enrolled.has(String(r.student)) && ['present', 'absent', 'late'].includes(r.status))
    .map((r) => ({
      updateOne: {
        filter: { course: course._id, student: r.student, date: toDay(date) },
        update: { $set: { status: r.status, markedBy: req.user._id } },
        upsert: true,
      },
    }));
  if (ops.length) await Attendance.bulkWrite(ops);
  res.json({ message: `Attendance saved for ${ops.length} students` });
}));

module.exports = router;
