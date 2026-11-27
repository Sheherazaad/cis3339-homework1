const express = require('express');
const { Student, Enrollment } = require('../models');
const { HttpError } = require('../middleware/errors');
const { cleanString, escapeRegex } = require('../utils/normalize');

const router = express.Router();

// GET /api/students?search=term
// Without a search term, returns every student. With one, matches names
// (case-insensitive, partial) or an exact student ID.
router.get('/', async (req, res) => {
  const search = cleanString(req.query.search);
  const filter = search
    ? { $or: [{ name: { $regex: escapeRegex(search), $options: 'i' } }, { studentId: search }] }
    : {};
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).lean();
  res.json(students);
});

// GET /api/students/:studentId
router.get('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: cleanString(req.params.studentId) }).lean();
  if (!student) throw new HttpError(404, 'Student not found.');
  res.json(student);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const body = req.body || {};
  const data = {
    name: cleanString(body.name),
    studentId: cleanString(body.studentId ?? body.id),
    phone: cleanString(body.phone),
    zip: cleanString(body.zip),
  };

  const missing = Object.entries({ name: 'Name', studentId: 'Student ID', phone: 'Phone number', zip: 'ZIP code' })
    .filter(([field]) => !data[field])
    .map(([field, label]) => [field, `${label} is required.`]);
  if (missing.length) {
    const details = Object.fromEntries(missing);
    throw new HttpError(400, Object.values(details).join(' '), details);
  }

  if (await Student.exists({ studentId: data.studentId })) {
    throw new HttpError(409, `A student with ID ${data.studentId} already exists.`, {
      studentId: 'This student ID is already in use.',
    });
  }

  const student = await Student.create(data);
  res.status(201).json({ message: `Student ${student.name} was added.`, student });
});

// DELETE /api/students/:studentId  (also removes the student's enrollments)
router.delete('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: cleanString(req.params.studentId) });
  if (!student) throw new HttpError(404, 'Student not found or already deleted.');

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();

  res.json({
    message: `Student ${student.name} was deleted.`,
    student,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
