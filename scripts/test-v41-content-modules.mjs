import assert from 'node:assert/strict';
import { bridgeTemplates } from '../js/content/packs/junior-high-core/templates/bridge.js';
import { calculationTemplates } from '../js/content/packs/junior-high-core/templates/calculation.js';
import { functionsTemplates } from '../js/content/packs/junior-high-core/templates/functions.js';
import { geometryTemplates } from '../js/content/packs/junior-high-core/templates/geometry.js';
import { templates } from '../js/content/packs/junior-high-core/templates/index.js';
import * as facade from '../js/data/problems.js';

const groups = [bridgeTemplates, calculationTemplates, functionsTemplates, geometryTemplates];
assert.deepEqual(groups.map(group => group.length), [15, 54, 44, 58]);
assert.equal(groups.flat().length, 171);
assert.equal(templates.length, 171);
assert.equal(new Set(templates.map(template => template.id)).size, 171);
assert.equal(facade.templates, templates, 'compatibility facade must re-export the modular bank');
assert.equal(facade.skills.length > 0, true);
console.log('v4.1 content modules ok: bridge 15 / calculation 54 / functions 44 / geometry 58');
