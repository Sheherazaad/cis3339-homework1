const mongoose = require('./mongoose');

const RETRY_DELAY_MS = 5000;

let databaseReady = false;
let retryTimer = null;

/**
 * Create every registered collection and its indexes (unique student IDs,
 * unique course IDs, unique student/course enrollment pairs, ...).
 * Safe to run on every startup: existing collections and indexes are reused.
 */
async function initializeCollections() {
  for (const model of Object.values(mongoose.models)) {
    try {
      await model.createCollection();
    } catch (error) {
      // 48 = NamespaceExists: the collection is already there.
      if (error.code !== 48) throw error;
    }
    await model.createIndexes();
  }
}

async function connectToDatabase(uri) {
  clearTimeout(retryTimer);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    await initializeCollections();
    databaseReady = true;
    const { host, port, name } = mongoose.connection;
    console.log(`Connected to MongoDB at ${host}:${port}/${name}`);
  } catch (error) {
    databaseReady = false;
    console.error(`Could not connect to MongoDB (${error.message}).`);
    console.error(`Make sure MongoDB Community Edition is running. Retrying in ${RETRY_DELAY_MS / 1000}s...`);
    await mongoose.disconnect().catch(() => {});
    retryTimer = setTimeout(() => connectToDatabase(uri), RETRY_DELAY_MS);
  }
}

mongoose.connection.on('disconnected', () => {
  if (databaseReady) console.warn('MongoDB connection lost. Waiting for it to come back...');
});
mongoose.connection.on('reconnected', () => {
  if (databaseReady) console.log('MongoDB connection restored.');
});

function isDatabaseReady() {
  return databaseReady && mongoose.connection.readyState === 1;
}

async function closeDatabase() {
  clearTimeout(retryTimer);
  databaseReady = false;
  await mongoose.disconnect();
}

module.exports = { connectToDatabase, isDatabaseReady, closeDatabase };
