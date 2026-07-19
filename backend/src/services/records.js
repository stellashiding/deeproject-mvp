import { config } from "../config/index.js";
import { RecordsRepository } from "../repositories/records.js";

const repos = Object.fromEntries(
  Object.entries(config.collections).map(([key, collection]) => [key, new RecordsRepository(collection)])
);

function requireFields(payload, fields) {
  const missing = fields.filter(field => payload?.[field] === undefined || payload?.[field] === null || payload?.[field] === "");
  if (missing.length) {
    const error = new Error(`Missing required fields: ${missing.join(", ")}`);
    error.status = 400;
    throw error;
  }
}

const sanitized = payload => JSON.parse(JSON.stringify(payload));

export const recordsService = {
  saveParticipant(payload) {
    requireFields(payload, ["participant_id", "identity_type"]);
    return repos.participants.upsert({ participant_id: payload.participant_id }, sanitized(payload));
  },

  saveStudySession(payload) {
    requireFields(payload, ["session_id", "participant_id", "started_at"]);
    return repos.studySessions.upsert({ session_id: payload.session_id }, sanitized(payload));
  },

  saveFramework(payload) {
    requireFields(payload, ["framework_id", "session_id", "participant_id"]);
    return repos.frameworks.upsert({ framework_id: payload.framework_id }, sanitized(payload));
  },

  saveScenarioReview(payload) {
    requireFields(payload, ["session_id", "participant_id", "scenarioId"]);
    return repos.scenarioReviews.upsert(
      { session_id: payload.session_id, scenarioId: payload.scenarioId },
      sanitized(payload)
    );
  },

  saveEvent(payload) {
    requireFields(payload, ["event_id", "session_id", "event_type", "timestamp"]);
    return repos.events.insertOnce({ event_id: payload.event_id }, sanitized(payload));
  },

  listStudySessions(limit) {
    return repos.studySessions.findMany({}, { limit });
  },

  async getStudySessionBundle(sessionId) {
    const session = await repos.studySessions.findOne({ session_id: sessionId });
    if (!session) {
      const error = new Error("Study session was not found.");
      error.status = 404;
      throw error;
    }
    const [participant, events, frameworks, scenarioReviews] = await Promise.all([
      repos.participants.findOne({ participant_id: session.participant_id }),
      repos.events.findMany({ session_id: sessionId }, { limit: 500, sort: { timestamp: 1 } }),
      repos.frameworks.findMany({ session_id: sessionId }),
      repos.scenarioReviews.findMany({ session_id: sessionId })
    ]);
    return { session, participant, events, frameworks, scenarioReviews };
  }
};
