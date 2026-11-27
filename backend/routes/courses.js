const express = require('express');
const { Course, Enrollment } = require('../models');
const { HttpError } = require('../middleware/errors');
const { cleanString, normalizeCourseId } = require('../utils/normalize');

const router = express.Router();

async function findCourseOr404(rawCourseId) {
  const course = await Course.findOne({ courseId: normalizeCourseId(rawCourseId) });
  if (!course) throw new HttpError(404, 'Course not found.');
  return course;
}

// GET /api/courses
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 }).lean();
  res.json(courses);
});

// POST /api/courses  { courseId, name }
router.post('/', async (req, res) => {
  const body = req.body || {};
  const data = { courseId: normalizeCourseId(body.courseId), name: cleanString(body.name) };

  const details = {};
  if (!data.courseId) details.courseId = 'Course ID is required.';
  if (!data.name) details.name = 'Course name is required.';
  if (Object.keys(details).length) throw new HttpError(400, Object.values(details).join(' '), details);

  if (await Course.exists({ courseId: data.courseId })) {
    throw new HttpError(409, `A course with ID ${data.courseId} already exists.`, {
      courseId: 'This course ID is already in use.',
    });
  }

  const course = await Course.create(data);
  res.status(201).json({ message: `Course ${course.courseId} was added.`, course });
});

// GET /api/courses/:courseId/students  -> the course roster
router.get('/:courseId/students', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const enrollments = await Enrollment.find({ course: course._id }).populate('student').lean();
  const students = enrollments
    .map((enrollment) => enrollment.student)
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId));
  res.json({ course, students });
});

// DELETE /api/courses/:courseId  (also removes the course's enrollments)
router.delete('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.json({
    message: `Course ${course.courseId} was deleted.`,
    course,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
