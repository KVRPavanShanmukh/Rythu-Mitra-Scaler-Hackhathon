/**
 * MongoDB Connection Manager for Rythu Mitra.
 *
 * - Connects lazily on first use; reuses the same connection after that.
 * - If MONGODB_URI is absent, the app starts without MongoDB and all auth
 *   endpoints return 503 with MONGODB_UNAVAILABLE — never silently pretending
 *   that localStorage auth is equivalent to MongoDB auth.
 * - Logs status clearly without leaking credentials.
 */

import mongoose from 'mongoose';

const CONNECT_TIMEOUT_MS = 10_000;
const SERVER_SELECTION_TIMEOUT_MS = 8_000;

let _connectionPromise = null;
let _isConnected = false;

/**
 * Returns true when a MongoDB URI has been configured via environment.
 */
export function isMongoDbConfigured(env = process.env) {
  const uri = env.MONGODB_URI || env.MONGO_URI || '';
  return typeof uri === 'string' && uri.trim().startsWith('mongodb');
}

/**
 * Connects to MongoDB (once) and returns the mongoose connection.
 * Throws if MONGODB_URI is missing or the connection fails.
 */
export async function connectToDatabase(env = process.env) {
  if (_isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = (env.MONGODB_URI || env.MONGO_URI || '').trim();
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not configured. Set MONGODB_URI in your environment to enable database authentication.'
    );
  }

  if (_connectionPromise) {
    await _connectionPromise;
    return mongoose.connection;
  }

  _connectionPromise = mongoose.connect(uri, {
    serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
    connectTimeoutMS: CONNECT_TIMEOUT_MS,
    maxPoolSize: 10,
  });

  try {
    await _connectionPromise;
    _isConnected = true;
    // Redact credentials for safe logging
    const safeUri = uri.replace(/:\/\/[^@]+@/, '://<credentials>@');
    console.log('[Rythu Mitra DB] Connected to MongoDB:', safeUri);
    return mongoose.connection;
  } catch (err) {
    _connectionPromise = null;
    _isConnected = false;
    throw err;
  }
}

/**
 * Returns the current MongoDB connection state without connecting.
 */
export function getConnectionState() {
  const state = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  return { readyState: state, connected: state === 1 };
}

export { mongoose };
