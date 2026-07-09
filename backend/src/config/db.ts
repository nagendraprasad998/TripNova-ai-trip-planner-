import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai-trip-planner';
  console.log(`Connecting to MongoDB at: ${mongoURI}...`);

  try {
    // Attempt standard connection with a fast timeout (2 seconds) to fallback quickly
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[DB] Local MongoDB connection failed: ${(error as Error).message}. Starting MongoMemoryServer...`);
    try {
      mongoMemoryServer = await MongoMemoryServer.create();
      const memoryURI = mongoMemoryServer.getUri();
      console.log(`[DB] MongoMemoryServer started at: ${memoryURI}`);
      
      const conn = await mongoose.connect(memoryURI);
      console.log(`[DB] In-Memory MongoDB Connected successfully: ${conn.connection.host}`);
    } catch (memError) {
      console.error(`[DB] Failed to start MongoMemoryServer: ${(memError as Error).message}`);
      process.exit(1);
    }
  }
};
