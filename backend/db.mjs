import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) return mongoose.connection;

  let uri = process.env.MONGODB_URI;

  if (!uri) {
    mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
    console.log(`🍃 Initialized MongoMemoryServer at: ${uri}`);
  }

  await mongoose.connect(uri);
  console.log('✅ Connected to MongoDB via Mongoose');
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}
