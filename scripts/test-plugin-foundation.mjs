import '../js/input-widgets/keyboard.js';
import '../js/input-widgets/coordinate.js';
import { INPUT_PROFILES } from '../js/math-input-profiles.js';
import { getInputWidgetForProfile, listInputWidgets, validateInputWidgetCoverage } from '../js/input-widgets/registry.js';
import { PLATFORM_MANIFEST } from '../js/platform/manifest.js';

const uncovered = validateInputWidgetCoverage(Object.keys(INPUT_PROFILES));
if (uncovered.length) throw new Error(`Uncovered input profiles: ${uncovered.join(', ')}`);
if (getInputWidgetForProfile('coordinate').id !== 'coordinate') throw new Error('coordinate profile is not routed to coordinate widget');
if (getInputWidgetForProfile('integer').id !== 'keyboard') throw new Error('integer profile is not routed to keyboard widget');
if (!PLATFORM_MANIFEST.apiVersion) throw new Error('platform apiVersion is missing');
console.log(`plugin foundation ok: ${listInputWidgets().length} widgets / ${Object.keys(INPUT_PROFILES).length} profiles`);
