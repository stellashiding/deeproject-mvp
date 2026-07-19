import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config/index.js";
import { errorHandler, notFound, requestContext } from "./middleware/http.js";
import apiRouter from "./routes/api.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestContext);
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
      const error = new Error("Origin is not allowed by CORS configuration.");
      error.status = 403;
      callback(error);
    }
  }));
  app.use(express.json({ limit: config.jsonLimit }));
  app.use(config.apiPrefix, apiRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
