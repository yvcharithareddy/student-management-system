const Course = require('../models/Course');

exports.gradeFor = (pct) => {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
};

exports.pick = (obj, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

// Returns the course if the user is its teacher (or an admin), otherwise null
exports.getOwnedCourse = async (user, courseId) => {
  const filter = { _id: courseId };
  if (user.role === 'teacher') filter.teacher = user._id;
  return Course.findOne(filter);
};
