import { templates } from '../js/content/index.js';
import { generateProblem } from '../js/platform/problem-runtime.js';
import { expandProfileRows } from '../js/math-input-profiles.js';

const tokenChars = {
  sign: '-', minus: '-', plus: '+', fraction: '/', decimal: '.', comma: ',', colon: ':',
  equals: '=', lparen: '(', rparen: ')', square: '^2', cube: '^3', root: '√',
  less: '<', greater: '>', 'less-equal': '<=', 'greater-equal': '>=',
  angle: '∠', triangle: '△', congruent: '≡', similar: '∽', parallel: '∥', perpendicular: '⊥'
};
const ignored = new Set(['backspace','clear','done']);
const errors = [];
let checked = 0;

for (const template of templates) {
  for (let i = 0; i < 250; i += 1) {
    let problem;
    try { problem = generateProblem(template); }
    catch (error) { errors.push(error.message); break; }
    if (problem.choices) continue;
    checked += 1;
    const schema = problem.answerSchema;
    const keys = new Set(expandProfileRows(problem.inputSpec).flat());
    const produced = new Set();
    for (const key of keys) {
      if (ignored.has(key)) continue;
      const text = tokenChars[key] ?? key;
      for (const char of String(text)) produced.add(char);
    }
    const answer = String(problem.answer ?? '').replace(/\s/g, '').replace(/[(){}]/g, '').replace(/²/g, '^2').replace(/³/g, '^3');
    const unavailable = [...answer].filter(char => !produced.has(char));
    if (unavailable.length) {
      errors.push(`${template.id}: schema=${schema.type}, profile=${problem.inputSpec.profile}, answer=${problem.answer}, missing=${[...new Set(unavailable)].join('')}`);
      break;
    }
    if (schema.type === 'ordering') {
      const commas = [...answer].filter(char => char === ',').length;
      if (schema.slots !== commas + 1) errors.push(`${template.id}: ordering slots mismatch`);
      if (schema.slots > 9) errors.push(`${template.id}: ordering exceeds widget limit`);
    }
    if (schema.type === 'relation' && !/[=∥⊥≡∽]/.test(answer)) errors.push(`${template.id}: relation has no operator`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Answer capability OK: ${checked} generated answers`);
