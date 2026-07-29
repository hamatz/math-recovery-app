import { templates } from '../js/data/problems.js';
import { inferInputSpec, expandProfileRows } from '../js/math-input-profiles.js';

const tokenChars = {
  sign: '-', minus: '-', plus: '+', fraction: '/', decimal: '.', comma: ',', colon: ':',
  equals: '=', lparen: '(', rparen: ')', square: '^2', cube: '^3', root: '√',
  less: '<', greater: '>', 'less-equal': '<=', 'greater-equal': '>=',
  angle: '∠', triangle: '△', congruent: '≡', similar: '∽', parallel: '∥', perpendicular: '⊥'
};

const ignored = new Set(['backspace','clear','done']);
const errors = [];
for (const template of templates) {
  for (let i = 0; i < 250; i += 1) {
    const problem = template.generate();
    if (problem.choices) continue;
    const spec = inferInputSpec(problem);
    const keys = new Set(expandProfileRows(spec).flat());
    const produced = new Set();
    for (const key of keys) {
      if (ignored.has(key)) continue;
      const text = tokenChars[key] ?? key;
      for (const char of String(text)) produced.add(char);
    }
    // 座標Widgetは括弧を入力させず表示だけ補う。正答側の括弧も省略可能。
    const answer = String(problem.answer ?? '').replace(/\s/g, '').replace(/[(){}]/g, '').replace(/²/g, '^2').replace(/³/g, '^3').replace(/[≤≦]/g, '<=').replace(/[≥≧]/g, '>=');
    const unavailable = [...answer].filter(char => !produced.has(char));
    if (unavailable.length) {
      errors.push(`${template.id}: profile=${spec.profile}, answer=${problem.answer}, missing=${[...new Set(unavailable)].join('')}`);
      break;
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Input reachability OK: ${templates.length} templates × 250 generations`);
