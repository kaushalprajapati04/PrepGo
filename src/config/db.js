const mongoose = require('mongoose');

let listenersRegistered = false;


function registerConnectionListeners() {
  if (listenersRegistered) {
    return;
  }

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Runtime connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected from MongoDB.');
  });

  process.once('SIGINT', async () => {
    try {
      await mongoose.connection.close();
      console.log('[MongoDB] Connection closed gracefully due to app termination (SIGINT).');
      process.exit(0);
    } catch (err) {
      console.error('[MongoDB] Error closing connection on SIGINT:', err.message);
      process.exit(1);
    }
  });

  listenersRegistered = true;
}


async function connectDB(uri = process.env.MONGODB_URI) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!uri || typeof uri !== 'string' || !uri.trim()) {
    throw new Error(
      'MongoDB connection URI is missing. Set MONGODB_URI in your environment variables.'
    );
  }

  registerConnectionListeners();

  try {
    const conn = await mongoose.connect(uri.trim());
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
    return conn.connection;
  } catch (err) {
    console.error('[MongoDB] Initial connection failed:', err.message);
    throw err;
  }
}


async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
};
