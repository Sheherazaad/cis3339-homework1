const mongoose = require('../config/mongoose');
const { isDatabaseReady } = require('../config/db');

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const DUPLICATE_MESSAGES = {
  studentId: 'A student with this student ID already exists.',
  courseId: 'A course with this course ID already exists.',
  student: 'This student is already enrolled in this course.',
  course: 'This student is already enrolled in this course.',
};

// Respond with 503 instead of hanging when MongoDB is not reachable.
function requireDatabase(req, res, next) {
  if (isDatabaseReady()) return next();
  return res.status(503).json({
    error: 'The database is not available. Make sure MongoDB is running, then try again.',
  });
}

function apiNotFound(req, res) {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details && { details: err.details }) });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body must be valid JSON.' });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(
      Object.entries(err.errors).map(([field, fieldError]) => [field, fieldError.message])
    );
    return res.status(400).json({ error: Object.values(details).join(' '), details });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    return res.status(409).json({ error: DUPLICATE_MESSAGES[field] || 'This record already exists.' });
  }

  if (err.name === 'MongooseServerSelectionError' || err.name === 'MongoNetworkError') {
    return res.status(503).json({ error: 'The database is not available. Please try again shortly.' });
  }

  console.error('Unexpected error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
}

module.exports = { HttpError, requireDatabase, apiNotFound, errorHandler };
