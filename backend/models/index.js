// Requiring this file registers every model so config/db.js can create
// their collections and indexes on startup.
const Student = require('./Student');
const Course = require('./Course');
const Enrollment = require('./Enrollment');

module.exports = { Student, Course, Enrollment };
