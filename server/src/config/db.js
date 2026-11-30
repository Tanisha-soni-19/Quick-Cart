import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri && process.env.NODE_ENV === 'production') {
    throw new Error('Database configuration error: MONGODB_URI is not set in environment variables.');
  }

  // Attempt normal connection to MONGODB_URI if provided
  if (uri) {
    try {
      console.log('Connecting to MongoDB...');
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 3000,
      });
      console.log(`Connected to MongoDB host: ${conn.connection.host}, database: ${conn.connection.name}`);
      return conn;
    } catch (primaryErr) {
      console.warn(`Could not connect to external MONGODB_URI (${primaryErr.message}).`);

      if (process.env.NODE_ENV === 'production') {
        throw new Error('Failed to connect to configured MongoDB database in production.');
      }

      console.log('Attempting in-memory MongoDB fallback for local development...');
    }
  }

  // Development Fallback: In-memory MongoDB if local daemon is not running
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const fallbackUri = memoryServer.getUri();
    console.log('Using in-memory MongoDB instance for development testing.');
    const conn = await mongoose.connect(fallbackUri);
    return conn;
  } catch (memErr) {
    throw new Error(
      'Database connection failed: Could not connect to MONGODB_URI and in-memory MongoDB is unavailable. ' +
      'Please ensure MongoDB is running or specify a valid MONGODB_URI in your .env file.'
    );
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
};
