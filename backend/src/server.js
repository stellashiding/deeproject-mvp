import { createApp } from "./app.js";
import { assertConfiguration, config } from "./config/index.js";
import { closeDatabase, connectDatabase } from "./db/mongo.js";

assertConfiguration();
await connectDatabase();

const server = createApp().listen(config.port, () => {
  console.log(`Deeproject API listening on http://localhost:${config.port}${config.apiPrefix}`);
});

async function shutdown(signal) {
  console.log(`${signal} received; shutting down.`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
