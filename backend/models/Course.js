const mongoose = require('../config/mongoose');
const { normalizeCourseId } = require('../utils/normalize');

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required.'],
      unique: true,
      set: normalizeCourseId,
      match: [/^[A-Z0-9][A-Z0-9 -]{1,19}$/, 'Course ID must be 2-20 letters, digits, spaces or dashes (e.g. CIS 3339).'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer.'],
    },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Course', courseSchema);
