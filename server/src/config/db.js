import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the configured URI.
 * Fails fast when MONGO_URI is missing or unreachable.
 */
export async function connectDB(mongoUri = process.env.MONGO_URI) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined. Copy server/.env.example to server/.env and set MONGO_URI.');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}
