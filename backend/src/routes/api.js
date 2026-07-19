import { Router } from "express";
import { databaseHealth } from "../db/mongo.js";
import { requireAdmin } from "../middleware/admin.js";
import { recordsService } from "../services/records.js";
import { evaluate, evaluatorCapabilities } from "../services/evaluator-registry.js";

const router = Router();
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const saved = res => record => res.status(200).json({ status: "saved", data: record });

router.get("/health", asyncRoute(async (_req, res) => {
  res.json({ status: "ok", database: await databaseHealth(), timestamp: new Date().toISOString() });
}));

router.get("/capabilities", (_req, res) => {
  res.json({ persistence: "mongodb", evaluator: evaluatorCapabilities() });
});

router.post("/participants", asyncRoute(async (req, res) => saved(res)(await recordsService.saveParticipant(req.body))));
router.post("/study-sessions", asyncRoute(async (req, res) => saved(res)(await recordsService.saveStudySession(req.body))));
router.post("/frameworks", asyncRoute(async (req, res) => saved(res)(await recordsService.saveFramework(req.body))));
router.post("/scenario-reviews", asyncRoute(async (req, res) => saved(res)(await recordsService.saveScenarioReview(req.body))));
router.post("/events", asyncRoute(async (req, res) => {
  const result = await recordsService.saveEvent(req.body);
  res.status(result.duplicate ? 200 : 201).json({ status: result.duplicate ? "duplicate" : "saved", data: result.record });
}));

router.post("/evaluate", asyncRoute(async (req, res) => {
  const name = req.body?.evaluator || "default";
  res.json({ status: "completed", data: await evaluate(name, req.body?.input) });
}));

router.get("/admin/study-sessions", requireAdmin, asyncRoute(async (req, res) => {
  res.json({ data: await recordsService.listStudySessions(req.query.limit || 50) });
}));

router.get("/admin/study-sessions/:sessionId", requireAdmin, asyncRoute(async (req, res) => {
  res.json({ data: await recordsService.getStudySessionBundle(req.params.sessionId) });
}));

export default router;
