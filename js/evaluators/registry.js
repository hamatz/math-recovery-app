import { PluginRegistry } from '../platform/plugin-registry.js';

const registry = new PluginRegistry({ kind: 'evaluator', validate: () => [] });

function validateEvaluator(plugin) {
  const errors = [];
  if (!plugin || typeof plugin !== 'object') return ['plugin must be an object'];
  if (!plugin.id || typeof plugin.id !== 'string') errors.push('id is required');
  if (typeof plugin.canHandle !== 'function') errors.push('canHandle(problem) is required');
  if (typeof plugin.evaluate !== 'function') errors.push('evaluate(problem, input) is required');
  return errors;
}

export function registerEvaluator(plugin) {
  const errors = validateEvaluator(plugin);
  if (errors.length) throw new Error(`Evaluator plugin: ${errors.join(', ')}`);
  registry.register(plugin);
  return plugin;
}

export function resolveEvaluator(problem) {
  const explicit = problem?.evaluatorId;
  const evaluators = registry.list();
  if (explicit) {
    const plugin = registry.get(explicit);
    if (!plugin) throw new Error(`Unknown evaluator: ${explicit}`);
    return plugin;
  }
  const plugin = evaluators.find(candidate => candidate.canHandle(problem));
  if (!plugin) throw new Error(`No evaluator can handle problem ${problem?.templateId || problem?.id || '(unknown)'}`);
  return plugin;
}

export function evaluateProblem(problem, input) {
  return Boolean(resolveEvaluator(problem).evaluate(problem, input));
}

export function listEvaluators() {
  return registry.list().map(plugin => ({ id: plugin.id, label: plugin.label || plugin.id, priority: plugin.priority || 0 }));
}

registerEvaluator({
  id: 'legacy-function',
  label: 'Legacy function evaluator',
  priority: -100,
  canHandle(problem) { return typeof problem?.evaluate === 'function'; },
  evaluate(problem, input) { return problem.evaluate(input); }
});
