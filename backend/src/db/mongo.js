import { MongoClient } from "mongodb";
import { config } from "../config/index.js";

let client;
let database;

export async function connectDatabase() {
  if (database) return database;
  client = new MongoClient(config.mongo.uri, {
    appName: "deeproject-mvp",
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 8000
  });
  await client.connect();
  database = client.db(config.mongo.dbName);
  await createIndexes(database);
  return database;
}

async function createIndexes(db) {
  const c = config.collections;
  await Promise.all([
    db.collection(c.participants).createIndex({ participant_id: 1 }, { unique: true }),
    db.collection(c.studySessions).createIndex({ session_id: 1 }, { unique: true }),
    db.collection(c.events).createIndex({ event_id: 1 }, { unique: true }),
    db.collection(c.events).createIndex({ session_id: 1, timestamp: 1 }),
    db.collection(c.frameworks).createIndex({ framework_id: 1 }, { unique: true }),
    db.collection(c.scenarioReviews).createIndex({ session_id: 1, scenarioId: 1 }, { unique: true })
  ]);
}

export function getDatabase() {
  if (!database) throw new Error("Database has not been connected.");
  return database;
}

export async function databaseHealth() {
  await getDatabase().command({ ping: 1 });
  return "connected";
}

export async function closeDatabase() {
  if (client) await client.close();
  client = undefined;
  database = undefined;
}
