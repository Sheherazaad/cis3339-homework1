const express = require('express');
const { Student, Course, Enrollment } = require('../models');
const { HttpError } = require('../middleware/errors');
const { cleanString, normalizeCourseId } = require('../utils/normalize');

const router = express.Router();

// GET /api/enrollments  -> every enrollment with its student and course
router.get('/', async (req, res) => {
  const enrollments = await Enrollment.find()
    .populate('student')
    .populate('course')
    .sort({ createdAt: 1 })
    .lean();
  res.json(enrollments.filter((enrollment) => enrollment.student && enrollment.course));
});

// POST /api/enrollments  { studentId, courseId }
router.post('/', async (req, res) => {
  const body = req.body || {};
  const studentId = cleanString(body.studentId);
  const courseId = normalizeCourseId(body.courseId);

  const details = {};
  if (!studentId) details.studentId = 'Please select a student.';
  if (!courseId) details.courseId = 'Please select a course.';
  if (Object.keys(details).length) throw new HttpError(400, Object.values(details).join(' '), details);

  const [student, course] = await Promise.all([
    Student.findOne({ studentId }),
    Course.findOne({ courseId }),
  ]);
  if (!student) throw new HttpError(404, `Student ${studentId} does not exist.`, { studentId: 'Student not found.' });
  if (!course) throw new HttpError(404, `Course ${courseId} does not exist.`, { courseId: 'Course not found.' });

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}.`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} was enrolled in ${course.courseId}.`,
    enrollment: { _id: enrollment._id, student, course, createdAt: enrollment.createdAt },
  });
});

// DELETE /api/enrollments/:id
router.delete('/:id', async (req, res) => {
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found.');
  res.json({ message: 'Enrollment was removed.', enrollment });
});

module.exports = router;
