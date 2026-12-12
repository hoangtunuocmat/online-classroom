import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    console.log('Tip: Ensure MongoDB is running locally (e.g. at mongodb://127.0.0.1:27017) or provide a cloud MONGO_URI in .env');
    // Don't crash immediately in dev to allow debugging
  }
};
