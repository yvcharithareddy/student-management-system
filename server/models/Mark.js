const mongoose = require('mongoose');
const { gradeFor } = require('../utils/helpers');

const markSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    examName: { type: String, required: [true, 'Exam name is required'], trim: true },
    score: { type: Number, required: true, min: 0 },
    maxScore: { type: Number, required: true, min: 1, default: 100 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

markSchema.virtual('percentage').get(function () {
  return Math.round((this.score / this.maxScore) * 1000) / 10;
});
markSchema.virtual('grade').get(function () {
  return gradeFor((this.score / this.maxScore) * 100);
});

module.exports = mongoose.model('Mark', markSchema);
