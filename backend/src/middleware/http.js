import crypto from "node:crypto";

export function requestContext(req, res, next) {
  req.requestId = req.get("x-request-id") || crypto.randomUUID();
  res.set("x-request-id", req.requestId);
  next();
}

export function notFound(req, res) {
  res.status(404).json({ error: "not_found", path: req.originalUrl, request_id: req.requestId });
}

export function errorHandler(error, req, res, _next) {
  const status = Number(error.status || 500);
  if (status >= 500) console.error(`[${req.requestId}]`, error);
  res.status(status).json({
    error: status >= 500 ? "internal_error" : "request_error",
    message: status >= 500 && !error.expose ? "The server could not complete the request." : error.message,
    request_id: req.requestId
  });
}
