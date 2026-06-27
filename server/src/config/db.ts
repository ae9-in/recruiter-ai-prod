import mongoose from 'mongoose';
import { env } from './env';

export const connectDB = async (): Promise<void> => {
  const options = {
    autoIndex: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    mongoose.connection.on('connected', () => {
      console.log('💚 MongoDB connected successfully.');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
    });

    await mongoose.connect(env.MONGODB_URI, options);
  } catch (error) {
    console.error('❌ Initial MongoDB connection failed:', error);
    // In local development, we wait and retry to not crash the app immediately
    setTimeout(connectDB, 5000);
  }
};
