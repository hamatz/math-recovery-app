import { PluginRegistry } from '../platform/plugin-registry.js';

const registry = new PluginRegistry({ kind: 'renderer', validate: () => [] });

function validateRenderer(plugin) {
  const errors = [];
  if (!plugin || typeof plugin !== 'object') return ['plugin must be an object'];
  if (!plugin.id || typeof plugin.id !== 'string') errors.push('id is required');
  if (typeof plugin.canHandle !== 'function') errors.push('canHandle(problem) is required');
  if (typeof plugin.render !== 'function') errors.push('render(problem) is required');
  return errors;
}

export function registerRenderer(plugin) {
  const errors = validateRenderer(plugin);
  if (errors.length) throw new Error(`Renderer plugin: ${errors.join(', ')}`);
  registry.register(plugin);
  return plugin;
}

export function resolveRenderer(problem) {
  const explicit = problem?.rendererId;
  const renderers = registry.list();
  if (explicit) {
    const plugin = registry.get(explicit);
    if (!plugin) throw new Error(`Unknown renderer: ${explicit}`);
    return plugin;
  }
  const plugin = renderers.find(candidate => candidate.canHandle(problem));
  if (!plugin) throw new Error(`No renderer can handle problem ${problem?.templateId || problem?.id || '(unknown)'}`);
  return plugin;
}

export function renderProblem(problem) {
  return resolveRenderer(problem).render(problem);
}

export function listRenderers() {
  return registry.list().map(plugin => ({ id: plugin.id, label: plugin.label || plugin.id, priority: plugin.priority || 0 }));
}

registerRenderer({
  id: 'inline-html',
  label: 'Inline HTML renderer',
  priority: -100,
  canHandle(problem) { return typeof problem?.prompt === 'string'; },
  render(problem) { return problem.prompt; }
});
