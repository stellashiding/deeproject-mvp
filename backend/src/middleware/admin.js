import crypto from "node:crypto";
import { config } from "../config/index.js";

function equalSecrets(received, expected) {
  const left = Buffer.from(received || "");
  const right = Buffer.from(expected || "");
  return left.length === right.length && left.length > 0 && crypto.timingSafeEqual(left, right);
}

export function requireAdmin(req, _res, next) {
  if (!config.adminApiKey) {
    const error = new Error("Admin monitoring is not configured.");
    error.status = 503;
    error.expose = true;
    return next(error);
  }
  if (!equalSecrets(req.get("x-admin-key"), config.adminApiKey)) {
    const error = new Error("A valid admin key is required.");
    error.status = 401;
    return next(error);
  }
  next();
}
