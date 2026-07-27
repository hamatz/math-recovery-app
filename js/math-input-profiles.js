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
    rows: [['7','8','9','backspace'],['4','5','6','sign'],['1','2','3','comma'],['0','decimal','lparen','rparen'],['clear','done']]
  },
  ratio: {
    label: '比を入力', columns: 4,
    rows: [['7','8','9','backspace'],['4','5','6','colon'],['1','2','3','sign'],['0','clear','done']]
  },
  'linear-expression': {
    label: '文字式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','equals','fraction'],['0','decimal','lparen','rparen','sign'],['clear','done']]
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
  expression: {
    label: '式を入力', columns: 5,
    rows: [['7','8','9','$variables','backspace'],['4','5','6','plus','minus'],['1','2','3','equals','square'],['0','decimal','fraction','lparen','rparen'],['root','comma','colon','less','greater'],['sign','clear','done']]
  }
};

const unique = values => [...new Set(values.filter(Boolean))];

export function inferInputSpec(problemOrAnswer = '') {
  const problem = typeof problemOrAnswer === 'object' && problemOrAnswer !== null ? problemOrAnswer : { answer: problemOrAnswer };
  const answer = String(problem.answer ?? '').toLowerCase().replace(/²/g, '^2').replace(/[≤≦]/g, '<=').replace(/[≥≧]/g, '>=');
  const declared = problem.inputProfile || problem.answerType;
  const variables = unique(problem.allowedVariables || (answer.match(/[a-z]/g) || []).filter(v => ['x','y','a','b','m','n'].includes(v)));
  let profile = declared;
  if (!profile) {
    if (/[<>]=?/.test(answer)) profile = 'inequality';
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
    extraKeys: unique(problem.extraKeys || [])
  };
}

export function expandProfileRows(spec) {
  const profile = INPUT_PROFILES[spec.profile] || INPUT_PROFILES.expression;
  return profile.rows.map(row => row.flatMap(key => key === '$variables' ? spec.variables : key)).filter(row => row.length);
}
