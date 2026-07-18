import dns from "dns";
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

const cached = global.mongooseCache || {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

function configureDnsForMongo() {
  if (process.env.MONGODB_DNS_SERVERS) {
    dns.setServers(
      process.env.MONGODB_DNS_SERVERS.split(",").map((server) => server.trim()),
    );
    return;
  }

  // mongodb+srv URIs require SRV/TXT DNS lookups. Windows' default resolver
  // often returns querySrv ECONNREFUSED while public resolvers succeed.
  if (MONGODB_URI?.startsWith("mongodb+srv://")) {
    dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
  }
}

// Run before any connection attempt so the driver never hits the broken resolver.
configureDnsForMongo();

export function maskMongoUri(uri = MONGODB_URI) {
  if (!uri) return "MISSING";
  return uri.replace(/\/\/([^:@/]+):([^@/]+)@/, "//$1:****@");
}

function connectionStateLabel(readyState = mongoose.connection.readyState) {
  return (
    ["disconnected", "connected", "connecting", "disconnecting"][readyState] ??
    String(readyState)
  );
}

export function logMongoConnectionState(phase) {
  // Intentional operational logging for connection diagnostics.
  // eslint-disable-next-line no-console
  console.info("[MongoDB]", {
    phase,
    uri: maskMongoUri(),
    database: mongoose.connection.db?.databaseName ?? "(pending)",
    state: connectionStateLabel(),
  });
}

export default async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    logMongoConnectionState("connecting");

    cached.promise = mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
    logMongoConnectionState("connected");
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    // eslint-disable-next-line no-console
    console.error("[MongoDB] connection failed:", error.message);
    throw error;
  }
}
