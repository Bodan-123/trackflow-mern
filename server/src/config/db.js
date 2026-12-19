import dns from 'node:dns';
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

  let connection;
  try {
    connection = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch (err) {
    // Some Windows/ISP DNS resolvers refuse SRV queries required by mongodb+srv://
    if (
      err?.code === 'ECONNREFUSED' &&
      err?.syscall === 'querySrv' &&
      mongoUri.startsWith('mongodb+srv://')
    ) {
      console.warn('Default DNS refused SRV lookup; retrying with public DNS (8.8.8.8, 1.1.1.1)...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      connection = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });
    } else {
      throw err;
    }
  }

  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}
