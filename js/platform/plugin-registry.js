/**
 * 汎用プラグインレジストリ。
 * Widget / Evaluator / Renderer / Generator などを同じ規則で管理する。
 */
export class PluginRegistry {
  constructor({ kind, validate }) {
    this.kind = kind;
    this.validate = validate || (() => []);
    this.items = new Map();
  }

  register(plugin) {
    const errors = this.validate(plugin) || [];
    if (errors.length) {
      throw new Error(`${this.kind} plugin is invalid: ${errors.join(', ')}`);
    }
    if (this.items.has(plugin.id)) {
      throw new Error(`${this.kind} plugin already registered: ${plugin.id}`);
    }
    this.items.set(plugin.id, Object.freeze({ ...plugin }));
    return plugin;
  }

  get(id) {
    return this.items.get(id) || null;
  }

  has(id) {
    return this.items.has(id);
  }

  list() {
    return [...this.items.values()];
  }
}

export function validatePluginBase(plugin) {
  const errors = [];
  if (!plugin || typeof plugin !== 'object') errors.push('plugin must be an object');
  if (!plugin?.id || typeof plugin.id !== 'string') errors.push('id is required');
  if (!plugin?.label || typeof plugin.label !== 'string') errors.push('label is required');
  return errors;
}
