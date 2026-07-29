import '../js/input-widgets/keyboard.js';
import '../js/input-widgets/coordinate.js';
import { getInputWidget } from '../js/input-widgets/registry.js';
import { equivalentCoordinate } from '../js/math-answer-engine.js';

const widget = getInputWidget('coordinate');
let value = '';
const press = (key, token = '') => { value = widget.apply({ key, current: value, token, spec: { profile: 'coordinate' } }); };
press('minus', '-'); press('3', '3'); press('comma', ','); press('minus', '-'); press('4', '4');
if (value !== '-3,-4') throw new Error(`unexpected coordinate value: ${value}`);
if (!widget.isComplete(value)) throw new Error('coordinate should be complete');
if (!equivalentCoordinate(value, -3, -4)) throw new Error('coordinate evaluator rejected reachable value');
press('backspace');
if (value !== '-3,-') throw new Error(`backspace should edit y component: ${value}`);
console.log('Coordinate widget OK: minus 3 comma minus 4 reaches (-3, -4) and is gradable');
