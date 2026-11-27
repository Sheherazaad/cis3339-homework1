// Shared Mongoose instance with global options applied before any model is compiled.
const mongoose = require('mongoose');

mongoose.set('strictQuery', true);

// Collections and indexes are created explicitly in config/db.js once the
// connection is open, so the app works against an empty/nonexistent database
// and never races an insert against index creation.
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);

module.exports = mongoose;
