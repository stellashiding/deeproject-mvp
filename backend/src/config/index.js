import "dotenv/config";

const required = ["MONGODB_URI"];
const missing = required.filter(name => !process.env[name]);

export const config = Object.freeze({
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  apiPrefix: process.env.API_PREFIX || "/api/v1",
  jsonLimit: process.env.JSON_LIMIT || "2mb",
  mongo: {
    uri: process.env.MONGODB_URI || "",
    dbName: process.env.MONGODB_DB_NAME || "deeproject_mvp"
  },
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:8003,http://127.0.0.1:8003")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean),
  features: {
    evaluator: process.env.ENABLE_EVALUATOR === "true"
  },
  adminApiKey: process.env.ADMIN_API_KEY || "",
  collections: {
    participants: "participants",
    studySessions: "study_sessions",
    events: "events",
    frameworks: "frameworks",
    scenarioReviews: "scenario_reviews"
  }
});

export function assertConfiguration() {
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
  if (!Number.isInteger(config.port) || config.port < 1) {
    throw new Error("PORT must be a positive integer.");
  }
}
