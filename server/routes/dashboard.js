const router = require('express').Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Assignment = require('../models/Assignment');
const { protect, wrap } = require('../middleware/auth');

router.use(protect);

const avgPct = (marks) =>
  marks.length ? Math.round((marks.reduce((s, m) => s + (m.score / m.maxScore) * 100, 0) / marks.length) * 10) / 10 : null;
const rate = (present, total) => (total ? `${Math.round((present / total) * 1000) / 10}%` : '–');
const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// GET /api/dashboard -> different data per role
router.get('/', wrap(async (req, res) => {
  const { role, _id } = req.user;

  if (role === 'admin') {
    const [students, teachers, courses, assignments, att, attOk, recent, courseList] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      Course.countDocuments(),
      Assignment.countDocuments(),
      Attendance.countDocuments(),
      Attendance.countDocuments({ status: { $in: ['present', 'late'] } }),
      User.find({ role: 'student' }).sort('-createdAt').limit(5),
      Course.find().populate('teacher', 'name').sort('name').limit(6),
    ]);
    return res.json({
      stats: [
        { label: 'Students', value: students },
        { label: 'Teachers', value: teachers },
        { label: 'Courses', value: courses },
        { label: 'Assignments', value: assignments },
        { label: 'Overall attendance', value: rate(attOk, att) },
      ],
      lists: [
        { title: 'Recently added students', items: recent.map((s) => ({ primary: s.name, secondary: [s.rollNo, s.className].filter(Boolean).join(' • ') || s.email })) },
        { title: 'Courses and teachers', items: courseList.map((c) => ({ primary: `${c.name} (${c.code})`, secondary: c.teacher ? c.teacher.name : 'No teacher assigned' })) },
      ],
    });
  }

  if (role === 'teacher') {
    const courses = await Course.find({ teacher: _id });
    const ids = courses.map((c) => c._id);
    const unique = new Set(courses.flatMap((c) => c.students.map(String)));
    const [marks, upcoming, assignmentCount] = await Promise.all([
      Mark.find({ course: { $in: ids } }),
      Assignment.find({ course: { $in: ids }, dueDate: { $gte: new Date() } }).populate('course', 'name').sort('dueDate').limit(5),
      Assignment.countDocuments({ course: { $in: ids } }),
    ]);
    const avg = avgPct(marks);
    return res.json({
      stats: [
        { label: 'My courses', value: courses.length },
        { label: 'My students', value: unique.size },
        { label: 'Assignments', value: assignmentCount },
        { label: 'Class average', value: avg === null ? '–' : `${avg}%` },
      ],
      lists: [
        { title: 'My courses', items: courses.map((c) => ({ primary: `${c.name} (${c.code})`, secondary: `${c.students.length} students` })) },
        { title: 'Upcoming deadlines', items: upcoming.map((a) => ({ primary: a.title, secondary: `${a.course?.name || ''} • due ${fmt(a.dueDate)}` })) },
      ],
    });
  }

  // student
  const courses = await Course.find({ students: _id }).populate('teacher', 'name');
  const ids = courses.map((c) => c._id);
  const [att, marks, upcoming] = await Promise.all([
    Attendance.find({ student: _id }),
    Mark.find({ student: _id }).populate('course', 'name').sort('-createdAt'),
    Assignment.find({ course: { $in: ids }, dueDate: { $gte: new Date() } }).populate('course', 'name').sort('dueDate'),
  ]);
  const avg = avgPct(marks);
  res.json({
    stats: [
      { label: 'My courses', value: courses.length },
      { label: 'Attendance', value: rate(att.filter((a) => a.status !== 'absent').length, att.length) },
      { label: 'Average score', value: avg === null ? '–' : `${avg}%` },
      { label: 'Pending assignments', value: upcoming.length },
    ],
    lists: [
      { title: 'Upcoming assignments', items: upcoming.slice(0, 5).map((a) => ({ primary: a.title, secondary: `${a.course?.name || ''} • due ${fmt(a.dueDate)}` })) },
      { title: 'Recent results', items: marks.slice(0, 5).map((m) => ({ primary: `${m.examName} – ${m.course?.name || ''}`, secondary: `${m.score}/${m.maxScore} (${m.grade})` })) },
    ],
  });
}));

module.exports = router;
