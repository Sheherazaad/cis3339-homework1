const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const express = require('express');
const cors = require('cors');
const { connectToDatabase, isDatabaseReady, closeDatabase } = require('./config/db');
require('./models');
const { requireDatabase, apiNotFound, errorHandler } = require('./middleware/errors');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to backend/.env (see README.md).');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: isDatabaseReady() ? 'connected' : 'disconnected' });
});

app.use('/api', requireDatabase);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', apiNotFound);

// Serve the production Vue build (created by `npm run build`).
const DIST_DIR = path.resolve(__dirname, '..', 'frontend', 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

app.use(express.static(DIST_DIR));

// History-mode fallback: any other GET for a page (not a file) returns
// index.html so Vue Router can handle it and refreshing never 404s.
app.use((req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || path.extname(req.path)) return next();
  if (!fs.existsSync(INDEX_HTML)) {
    return res
      .status(503)
      .type('text/plain')
      .send('The frontend has not been built yet. Run "npm run build", then restart the server.');
  }
  return res.sendFile(INDEX_HTML);
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

connectToDatabase(MONGODB_URI);

async function shutdown() {
  server.close();
  await closeDatabase().catch(() => {});
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
