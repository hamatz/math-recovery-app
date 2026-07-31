import { inferAnswerSchema, profileForAnswerSchema } from './platform/answer-schema.js';
export const INPUT_PROFILES = {
  integer: {
    label: '整数を入力', columns: 4,
    rows: [['7','8','9','backspace'],['4','5','6','sign'],['1','2','3','clear'],['0','done']]
  },
  decimal: {
    label: '数を入力', columns: 4,
    rows: [['7','8','9','backspace'],['4','5','6','sign'],['1','2','3','decimal'],['0','clear','done']]
  },
  fraction: {
    label: '分数を入力', columns: 4,
    rows: [['7','8','9','backspace'],['4','5','6','sign'],['1','2','3','fraction'],['0','clear','done']]
  },
  coordinate: {
    label: '座標を入力', columns: 4,
    rows: [['7','8','9','backspace'],['4','5','6','minus'],['1','2','3','comma'],['0','decimal','clear','done']]
  },
  ordering: {
    label: '順序を入力', columns: 5,
    rows: [['1','2','3','4','5'],['6','7','8','9','comma'],['backspace','clear','done']]
  },
  ratio: {
    label: '比を入力', columns: 4,
    rows: [['7','8','9','backspace'],['4','5','6','colon'],['1','2','3','sign'],['0','clear','done']]
  },
  'linear-expression': {
    label: '文字式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','equals','fraction'],['0','decimal','lparen','rparen','sign'],['comma','clear','done']]
  },
  'quadratic-expression': {
    label: '二次式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','equals','square'],['0','fraction','lparen','rparen','sign'],['clear','done']]
  },
  function: {
    label: '関数の式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','equals','square'],['0','fraction','lparen','rparen','decimal'],['clear','done']]
  },
  inequality: {
    label: '不等式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','less','greater'],['0','less-equal','greater-equal','lparen','rparen'],['sign','clear','done']]
  },
  'geometry-segment': {
    label: '辺・線分を入力', columns: 6,
    rows: [['$geometryLabels','backspace'],['clear','done']]
  },
  'geometry-angle': {
    label: '角を入力', columns: 6,
    rows: [['angle','$geometryLabels','backspace'],['clear','done']]
  },
  'geometry-triangle': {
    label: '三角形を入力', columns: 6,
    rows: [['triangle','$geometryLabels','backspace'],['congruent','similar','clear','done']]
  },
  'geometry-relation': {
    label: '図形の関係を入力', columns: 6,
    rows: [['angle','triangle','$geometryLabels','backspace'],['equals','parallel','perpendicular','congruent','similar'],['colon','clear','done']]
  },
  'geometry-measurement': {
    label: '長さ・比・面積を入力', columns: 5,
    rows: [['7','8','9','$geometryLabels','backspace'],['4','5','6','equals','colon'],['1','2','3','plus','minus'],['0','decimal','fraction','square','cube'],['clear','done']]
  },
  expression: {
    label: '式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','equals','square'],['0','decimal','fraction','lparen','rparen'],['root','comma','colon','less','greater'],['sign','clear','done']]
  }
};

const unique = values => [...new Set(values.filter(Boolean))];

export function inferInputSpec(problemOrAnswer = '') {
  const problem = typeof problemOrAnswer === 'object' && problemOrAnswer !== null ? problemOrAnswer : { answer: problemOrAnswer };
  const rawAnswer = String(problem.answer ?? '');
  const answer = rawAnswer.toLowerCase().replace(/²/g, '^2').replace(/[≤≦]/g, '<=').replace(/[≥≧]/g, '>=');
  const declared = problem.inputProfile || problem.answerType;
  const answerSchema = inferAnswerSchema(problem);
  const schemaProfile = profileForAnswerSchema(answerSchema);
  const variables = unique(problem.allowedVariables || (answer.match(/[a-z]/g) || []).filter(v => ['x','y','a','b','m','n'].includes(v)));

  const geometryText = `${rawAnswer} ${String(problem.prompt || '').replace(/<[^>]*>/g, ' ')}`;
  const detectedGeometryLabels = unique(
    (geometryText.match(/[A-Z]{1,4}/g) || [])
      .flatMap(token => token.split(''))
      .filter(label => /^[A-Z]$/.test(label))
  );
  const geometryLabels = unique(problem.geometryLabels || detectedGeometryLabels).slice(0, 12);
  const isChoice = Array.isArray(problem.choices) && problem.choices.length > 0;
  const hasGeometrySymbol = /[∠△≡∽∥⊥]/.test(rawAnswer);
  const isSegmentAnswer = !isChoice && /^[A-Z]{2}$/.test(rawAnswer.trim());
  const isTriangleAnswer = !isChoice && /^(?:△)?[A-Z]{3}(?:[≡∽](?:△)?[A-Z]{3})?$/.test(rawAnswer.trim());
  const isGeometryRelation = !isChoice && /(?:[A-Z]{2}|∠[A-Z]{3}|△[A-Z]{3})(?:=|∥|⊥|≡|∽)(?:[A-Z]{2}|∠[A-Z]{3}|△[A-Z]{3})/.test(rawAnswer.trim());

  // Answer Schema is authoritative for structured answers. This repairs stale or too-narrow inputProfile declarations.
  let profile = ['ordering','relation','coordinate','angle','triangle','segment'].includes(answerSchema.type) ? schemaProfile : declared;
  if (!profile) {
    if (isGeometryRelation || hasGeometrySymbol) profile = /△|≡|∽/.test(rawAnswer) ? 'geometry-triangle' : 'geometry-relation';
    else if (isTriangleAnswer) profile = 'geometry-triangle';
    else if (isSegmentAnswer) profile = 'geometry-segment';
    else if (/[<>]=?/.test(answer)) profile = 'inequality';
    else if (/[√]/.test(rawAnswer)) profile = 'expression';
    else if (/[a-z]/.test(answer) && /\^2/.test(answer)) profile = /(^|,)y=/.test(answer) ? 'function' : 'quadratic-expression';
    else if (/[a-z]/.test(answer)) profile = /(^|,)y=/.test(answer) ? 'function' : 'linear-expression';
    else if (answer.includes(',') || /^\([^)]*,[^)]*\)$/.test(answer)) profile = 'coordinate';
    else if (answer.includes(':')) profile = 'ratio';
    else if (answer.includes('/')) profile = 'fraction';
    else if (answer.includes('.')) profile = 'decimal';
    else profile = 'integer';
  }
  return {
    profile: INPUT_PROFILES[profile] ? profile : 'expression',
    variables: variables.length ? variables : (['linear-expression','quadratic-expression','function','inequality','expression'].includes(profile) ? ['x'] : []),
    geometryLabels: geometryLabels.length ? geometryLabels : ['A','B','C','D','E','F'],
    extraKeys: unique(problem.extraKeys || []),
    answerSchema
  };
}

export function expandProfileRows(spec) {
  const profile = INPUT_PROFILES[spec.profile] || INPUT_PROFILES.expression;
  return profile.rows.map(row => row.flatMap(key => {
    if (key === '$variables') return spec.variables;
    if (key === '$geometryLabels') return spec.geometryLabels || [];
    return key;
  })).filter(row => row.length);
}
