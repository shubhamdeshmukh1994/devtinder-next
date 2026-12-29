import dns from "node:dns";
import mongoose from "mongoose";

const globalForDb = globalThis as unknown as { db?: Promise<typeof mongoose> };

export function connectDb() {
  if (!globalForDb.db) {
    if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(","));
    const uri = process.env.DB_CONNECTION_SECRET;
    if (!uri) throw new Error("DB_CONNECTION_SECRET is not set");
    // autoIndex is off so this app never changes indexes on the shared database
    globalForDb.db = mongoose.connect(uri, { autoIndex: false }).catch((err) => {
      globalForDb.db = undefined;
      throw err;
    });
  }
  return globalForDb.db;
}
