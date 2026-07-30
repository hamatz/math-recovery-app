import { PluginRegistry, validatePluginBase } from '../platform/plugin-registry.js';

const registry = new PluginRegistry({
  kind: 'input-widget',
  validate(widget) {
    const errors = validatePluginBase(widget);
    if (!Array.isArray(widget?.profiles) || widget.profiles.length === 0) errors.push('profiles are required');
    if (typeof widget?.apply !== 'function') errors.push('apply() is required');
    if (typeof widget?.display !== 'function') errors.push('display() is required');
    return errors;
  }
});

const profileOwners = new Map();

export function registerInputWidget(widget) {
  registry.register(widget);
  widget.profiles.forEach(profile => {
    if (profileOwners.has(profile)) {
      throw new Error(`Input profile already owned: ${profile}`);
    }
    profileOwners.set(profile, widget.id);
  });
  return widget;
}

export function getInputWidget(id) {
  return registry.get(id) || registry.get('keyboard');
}

export function getInputWidgetForProfile(profile) {
  return getInputWidget(profileOwners.get(profile) || 'keyboard');
}

export function listInputWidgets() {
  return registry.list().map(({ id, label, profiles = [] }) => ({ id, label, profiles: [...profiles] }));
}

export function validateInputWidgetCoverage(profiles = []) {
  return profiles.filter(profile => !profileOwners.has(profile));
}
