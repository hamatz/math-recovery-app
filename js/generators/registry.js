import { PluginRegistry } from '../platform/plugin-registry.js';

const registry = new PluginRegistry({ kind: 'generator', validate: () => [] });

function validateGenerator(plugin) {
  const errors = [];
  if (!plugin || typeof plugin !== 'object') return ['plugin must be an object'];
  if (!plugin.id || typeof plugin.id !== 'string') errors.push('id is required');
  if (typeof plugin.canHandle !== 'function') errors.push('canHandle(template) is required');
  if (typeof plugin.generate !== 'function') errors.push('generate(template, context) is required');
  return errors;
}

export function registerGenerator(plugin) {
  const errors = validateGenerator(plugin);
  if (errors.length) throw new Error(`Generator plugin: ${errors.join(', ')}`);
  registry.register(plugin);
  return plugin;
}

export function resolveGenerator(template) {
  const explicit = template?.generatorId;
  const generators = registry.list();
  if (explicit) {
    const plugin = registry.get(explicit);
    if (!plugin) throw new Error(`Unknown generator: ${explicit}`);
    return plugin;
  }
  const plugin = generators.find(candidate => candidate.canHandle(template));
  if (!plugin) throw new Error(`No generator can handle template ${template?.id || '(unknown)'}`);
  return plugin;
}

export function generateFromTemplate(template, context = {}) {
  return resolveGenerator(template).generate(template, context);
}

export function listGenerators() {
  return registry.list().map(plugin => ({
    id: plugin.id,
    label: plugin.label || plugin.id,
    priority: plugin.priority || 0
  }));
}

registerGenerator({
  id: 'legacy-template',
  label: 'Legacy template generator',
  priority: -100,
  canHandle(template) { return typeof template?.generate === 'function'; },
  generate(template) { return template.generate(); }
});
