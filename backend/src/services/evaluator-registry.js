import { config } from "../config/index.js";

const evaluators = new Map();

export function registerEvaluator(name, evaluator) {
  if (!name || typeof evaluator?.evaluate !== "function") {
    throw new Error("An evaluator requires a name and evaluate() function.");
  }
  evaluators.set(name, evaluator);
}

export function evaluatorCapabilities() {
  return {
    enabled: config.features.evaluator,
    available: [...evaluators.keys()],
    status: config.features.evaluator ? "configured" : "planned"
  };
}

export async function evaluate(name, input) {
  if (!config.features.evaluator) {
    const error = new Error("Automatic evaluation is not enabled in this MVP.");
    error.status = 501;
    error.expose = true;
    throw error;
  }
  const evaluator = evaluators.get(name);
  if (!evaluator) {
    const error = new Error(`Evaluator not registered: ${name}`);
    error.status = 404;
    throw error;
  }
  return evaluator.evaluate(input);
}
