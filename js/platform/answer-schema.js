const clean = value => String(value ?? '').trim().replace(/\s+/g, '');

function geometryOperand(value) {
  if (/^∠[A-Z]{3}$/.test(value)) return { type: 'angle', labels: value.slice(1).split('') };
  if (/^(?:△)?[A-Z]{3}$/.test(value)) return { type: 'triangle', labels: value.replace('△', '').split('') };
  if (/^[A-Z]{2}$/.test(value)) return { type: 'segment', labels: value.split('') };
  return { type: 'geometry-expression' };
}

export function inferAnswerSchema(problemOrAnswer = '') {
  const problem = typeof problemOrAnswer === 'object' && problemOrAnswer !== null ? problemOrAnswer : { answer: problemOrAnswer };
  if (problem.answerSchema && typeof problem.answerSchema === 'object') return structuredClone(problem.answerSchema);
  const answer = clean(problem.answer);
  const prompt = String(problem.prompt || '').replace(/<[^>]*>/g, ' ');

  if (Array.isArray(problem.choices) && problem.choices.length) {
    return { type: problem.choiceMode === 'multiple' ? 'multiple-choice' : 'choice', optionCount: problem.choices.length };
  }

  const orderingParts = answer.split(',').filter(Boolean);
  if (orderingParts.length >= 3 && (/順序|並べ/.test(prompt) || orderingParts.every(part => /^\d+$/.test(part)))) {
    return { type: 'ordering', items: [...orderingParts], slots: orderingParts.length, separator: ',' };
  }

  const relation = answer.match(/^(.+?)(=|∥|⊥|≡|∽)(.+)$/);
  if (relation && /[A-Z∠△]/.test(answer)) {
    const operators = { '=': 'equals', '∥': 'parallel', '⊥': 'perpendicular', '≡': 'congruent', '∽': 'similar' };
    return {
      type: 'relation',
      operator: operators[relation[2]],
      symbol: relation[2],
      left: geometryOperand(relation[1]),
      right: geometryOperand(relation[3])
    };
  }

  if (/^\(?-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?\)?$/.test(answer)) return { type: 'coordinate', dimensions: 2 };
  if (/^(?:∠)[A-Z]{3}$/.test(answer)) return { type: 'angle' };
  if (/^(?:△)?[A-Z]{3}$/.test(answer)) return { type: 'triangle' };
  if (/^[A-Z]{2}$/.test(answer)) return { type: 'segment' };
  if (answer.includes('/')) return { type: 'fraction' };
  if (answer.includes(':')) return { type: 'ratio' };
  if (/[a-zA-Z√^<>=+\-]/.test(answer)) return { type: 'expression' };
  if (answer.includes('.')) return { type: 'decimal' };
  return { type: 'integer' };
}

export function profileForAnswerSchema(schema) {
  const map = {
    ordering: 'ordering', relation: 'geometry-relation', coordinate: 'coordinate', angle: 'geometry-angle',
    triangle: 'geometry-triangle', segment: 'geometry-segment', fraction: 'fraction', ratio: 'ratio',
    decimal: 'decimal', integer: 'integer', expression: 'expression'
  };
  return map[schema?.type] || null;
}

export function schemaSummary(schema) {
  if (!schema) return 'unknown';
  if (schema.type === 'ordering') return `ordering(${schema.slots})`;
  if (schema.type === 'relation') return `relation(${schema.left?.type || '?'}, ${schema.operator}, ${schema.right?.type || '?'})`;
  if (schema.type === 'coordinate') return `coordinate(${schema.dimensions || 2}D)`;
  return schema.type;
}
