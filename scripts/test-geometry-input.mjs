import { inferInputSpec, expandProfileRows } from '../js/math-input-profiles.js';
import { normalizeMathInput, displayMathInput } from '../js/math-input-parser.js';
import { equivalentSegment, equivalentAngle, equivalentTriangle, equivalentGeometryRelation, equivalentGeometryAnswer } from '../js/math-answer-engine.js';

const tests = [
  ['segment reverse', equivalentSegment('ED','DE'), true],
  ['angle reverse', equivalentAngle('∠CBA','∠ABC'), true],
  ['triangle order retained', equivalentTriangle('△BAC','△ABC'), false],
  ['parallel side direction', equivalentGeometryRelation('DC∥BA','AB∥CD'), true],
  ['perpendicular swap', equivalentGeometryRelation('CD⊥AB','AB⊥CD'), true],
  ['angle equality reverse', equivalentGeometryAnswer('∠C=∠B','∠B=∠C'), true],
  ['congruence corresponding order', equivalentGeometryRelation('△DEF≡△ABC','△ABC≡△DEF'), true],
  ['congruence wrong order', equivalentGeometryRelation('△DFE≡△ABC','△ABC≡△DEF'), false]
];
for (const [name, actual, expected] of tests) {
  if (actual !== expected) throw new Error(`${name}: expected ${expected}, got ${actual}`);
}
const spec = inferInputSpec({ prompt:'△ABC≡△DEF のとき辺BCに対応する辺', answer:'EF' });
if (spec.profile !== 'geometry-segment') throw new Error(`profile: ${spec.profile}`);
if (!['A','B','C','D','E','F'].every(x => spec.geometryLabels.includes(x))) throw new Error(`labels: ${spec.geometryLabels}`);
const rows = expandProfileRows(spec).flat();
if (!rows.includes('E') || !rows.includes('F')) throw new Error('geometry keys missing');
const normalized = normalizeMathInput('∠ＣＢＡ', { profile:'geometry-angle', geometryLabels:['A','B','C'] });
if (normalized !== '∠CBA') throw new Error(`normalize: ${normalized}`);
if (displayMathInput('AB^2') !== 'AB²') throw new Error('display square');
console.log(`geometry input tests: ${tests.length + 5} passed`);
