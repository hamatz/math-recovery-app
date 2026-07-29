/*
 * Math Answer Engine v1
 * 中学数学で必要な範囲の入力を、表記ではなく数学的な意味で比較する。
 * 対応: 数値・分数・比・座標・一次/二次式・展開/因数分解・関数式・不等式。
 */

const EPS = 1e-8;

export const normalizeSymbols = value => String(value ?? '')
  .trim().toLowerCase()
  .replace(/[　\s]+/g, '')
  .replace(/[−ー－–—]/g, '-')
  .replace(/[×・]/g, '*')
  .replace(/[÷]/g, '/')
  .replace(/[≤≦]/g, '<=')
  .replace(/[≥≧]/g, '>=')
  .replace(/[＜]/g, '<')
  .replace(/[＞]/g, '>')
  .replace(/[＝]/g, '=')
  .replace(/[（]/g, '(')
  .replace(/[）]/g, ')')
  .replace(/[，、；]/g, ',')
  .replace(/[：]/g, ':')
  .replace(/²/g, '^2')
  .replace(/√/g, 'sqrt');

function tokenize(source) {
  const input = normalizeSymbols(source);
  const raw = [];
  let i = 0;
  while (i < input.length) {
    const rest = input.slice(i);
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
    if (number) { raw.push({ type: 'number', value: Number(number[0]) }); i += number[0].length; continue; }
    const name = rest.match(/^[a-z]+/);
    if (name) { raw.push({ type: 'name', value: name[0] }); i += name[0].length; continue; }
    const char = input[i];
    if ('+-*/^(),'.includes(char)) { raw.push({ type: char, value: char }); i += 1; continue; }
    throw new Error(`unsupported token: ${char}`);
  }

  // 紙の式と同じ 2x, 2(x+1), (x+1)(x-1), 3sqrt(2) を暗黙の掛け算として扱う。
  const result = [];
  const canEnd = token => token && ['number', 'name', ')'].includes(token.type);
  const canStart = token => token && ['number', 'name', '('].includes(token.type);
  raw.forEach(token => {
    const previous = result[result.length - 1];
    const isFunctionCall = previous?.type === 'name' && previous.value === 'sqrt' && ['(', 'number', 'name'].includes(token.type);
    if (canEnd(previous) && canStart(token) && !isFunctionCall) result.push({ type: '*', value: '*' });
    result.push(token);
  });
  return result;
}

function parseExpression(source) {
  const tokens = tokenize(source);
  let index = 0;
  const peek = type => tokens[index]?.type === type;
  const take = type => {
    if (!peek(type)) throw new Error(`expected ${type}`);
    return tokens[index++];
  };

  function primary() {
    if (peek('number')) return { type: 'number', value: take('number').value };
    if (peek('name')) {
      const name = take('name').value;
      if (name === 'sqrt') {
        // √2 / sqrt2 と sqrt(2) の両方を受け付ける。
        if (peek('(')) { take('('); const value = addSub(); take(')'); return { type: 'sqrt', value }; }
        return { type: 'sqrt', value: primary() };
      }
      return { type: 'variable', name };
    }
    if (peek('(')) { take('('); const value = addSub(); take(')'); return value; }
    throw new Error('expected value');
  }

  function unary() {
    if (peek('+')) { take('+'); return unary(); }
    if (peek('-')) { take('-'); return { type: 'negate', value: unary() }; }
    return primary();
  }

  function power() {
    let left = unary();
    if (peek('^')) { take('^'); left = { type: 'power', left, right: power() }; }
    return left;
  }

  function mulDiv() {
    let left = power();
    while (peek('*') || peek('/')) {
      const operator = tokens[index++].type;
      left = { type: operator, left, right: power() };
    }
    return left;
  }

  function addSub() {
    let left = mulDiv();
    while (peek('+') || peek('-')) {
      const operator = tokens[index++].type;
      left = { type: operator, left, right: mulDiv() };
    }
    return left;
  }

  const tree = addSub();
  if (index !== tokens.length) throw new Error('unexpected token');
  return tree;
}

function evaluateAst(node, variables = {}) {
  switch (node.type) {
    case 'number': return node.value;
    case 'variable': {
      if (!(node.name in variables)) throw new Error(`unknown variable ${node.name}`);
      return variables[node.name];
    }
    case 'negate': return -evaluateAst(node.value, variables);
    case '+': return evaluateAst(node.left, variables) + evaluateAst(node.right, variables);
    case '-': return evaluateAst(node.left, variables) - evaluateAst(node.right, variables);
    case '*': return evaluateAst(node.left, variables) * evaluateAst(node.right, variables);
    case '/': return evaluateAst(node.left, variables) / evaluateAst(node.right, variables);
    case 'power': return evaluateAst(node.left, variables) ** evaluateAst(node.right, variables);
    case 'sqrt': return Math.sqrt(evaluateAst(node.value, variables));
    default: throw new Error('unknown node');
  }
}

function variablesIn(source) {
  const normalized = normalizeSymbols(source).replace(/sqrt/g, '');
  return [...new Set(normalized.match(/[a-z]+/g) || [])];
}

export function numericValue(source, variables = {}) {
  try {
    const result = evaluateAst(parseExpression(source), variables);
    return Number.isFinite(result) ? result : null;
  } catch { return null; }
}

export function equivalentNumber(actual, expected) {
  const a = numericValue(actual);
  const b = typeof expected === 'number' ? expected : numericValue(expected);
  return a !== null && b !== null && Math.abs(a - b) <= EPS * Math.max(1, Math.abs(a), Math.abs(b));
}

const SAMPLE_VALUES = [-3, -2, -0.5, 0.75, 2, 4];

export function equivalentExpression(actual, expected, options = {}) {
  const actualText = normalizeSymbols(actual);
  const expectedText = normalizeSymbols(expected);
  if (!actualText || !expectedText) return false;
  try {
    const actualAst = parseExpression(actualText);
    const expectedAst = parseExpression(expectedText);
    const variables = [...new Set([...variablesIn(actualText), ...variablesIn(expectedText), ...(options.variables || [])])];
    if (!variables.length) return equivalentNumber(actualText, expectedText);
    let compared = 0;
    for (let i = 0; i < SAMPLE_VALUES.length; i += 1) {
      const values = Object.fromEntries(variables.map((name, variableIndex) => [name, SAMPLE_VALUES[(i + variableIndex * 2) % SAMPLE_VALUES.length]]));
      const a = evaluateAst(actualAst, values);
      const b = evaluateAst(expectedAst, values);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      compared += 1;
      if (Math.abs(a - b) > EPS * Math.max(1, Math.abs(a), Math.abs(b))) return false;
    }
    return compared >= 3;
  } catch { return false; }
}

function splitEquation(value) {
  const text = normalizeSymbols(value);
  const parts = text.split('=');
  return parts.length === 2 && parts.every(Boolean) ? parts : null;
}

function equationResidual(source, values) {
  const parts = splitEquation(source);
  if (!parts) return null;
  return numericValue(parts[0], values) - numericValue(parts[1], values);
}

export function equivalentEquation(actual, expected, options = {}) {
  const actualParts = splitEquation(actual);
  const expectedParts = splitEquation(expected);
  if (!actualParts || !expectedParts) return false;
  const variables = [...new Set([...variablesIn(actual), ...variablesIn(expected), ...(options.variables || [])])];
  let scale = null;
  let compared = 0;
  for (let i = 0; i < SAMPLE_VALUES.length; i += 1) {
    const values = Object.fromEntries(variables.map((name, variableIndex) => [name, SAMPLE_VALUES[(i + variableIndex) % SAMPLE_VALUES.length]]));
    const a = equationResidual(actual, values);
    const b = equationResidual(expected, values);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (Math.abs(a) < EPS && Math.abs(b) < EPS) continue;
    if (Math.abs(a) < EPS || Math.abs(b) < EPS) return false;
    const currentScale = a / b;
    if (scale === null) scale = currentScale;
    else if (Math.abs(currentScale - scale) > EPS * Math.max(1, Math.abs(scale))) return false;
    compared += 1;
  }
  return compared >= 2 && scale !== null && Math.abs(scale) > EPS;
}

export function equivalentFunction(actual, expected) {
  const expectedText = normalizeSymbols(expected);
  let actualText = normalizeSymbols(actual);
  if (!actualText.includes('=') && expectedText.startsWith('y=')) actualText = `y=${actualText}`;
  return equivalentEquation(actualText, expectedText, { variables: ['x', 'y'] });
}

export function equivalentRatio(actual, left, right) {
  const parts = normalizeSymbols(actual).split(':');
  if (parts.length !== 2) return false;
  const a = numericValue(parts[0]);
  const b = numericValue(parts[1]);
  return a !== null && b !== null && Math.abs(b) > EPS && Math.abs(a * right - b * left) <= EPS;
}

export function equivalentCoordinate(actual, expectedX, expectedY) {
  const text = normalizeSymbols(actual).replace(/[(){}]/g, '').replace(/x=/g, '').replace(/y=/g, '');
  const parts = text.split(',');
  return parts.length === 2 && equivalentNumber(parts[0], expectedX) && equivalentNumber(parts[1], expectedY);
}

export function equivalentUnorderedPair(actual, expectedA, expectedB) {
  const text = normalizeSymbols(actual).replace(/[(){}]/g, '').replace(/x=/g, '');
  const parts = text.split(',');
  if (parts.length !== 2) return false;
  return (equivalentNumber(parts[0], expectedA) && equivalentNumber(parts[1], expectedB)) ||
    (equivalentNumber(parts[0], expectedB) && equivalentNumber(parts[1], expectedA));
}

export function equivalentInequality(actual, variable, operator, boundary) {
  const text = normalizeSymbols(actual);
  const direct = text.match(/^([a-z]+)(<=|>=|<|>)(.+)$/);
  if (direct && direct[1] === variable && direct[2] === operator && equivalentNumber(direct[3], boundary)) return true;
  const reversed = text.match(/^(.+)(<=|>=|<|>)([a-z]+)$/);
  const reverseOperator = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
  return Boolean(reversed && reversed[3] === variable && reverseOperator[reversed[2]] === operator && equivalentNumber(reversed[1], boundary));
}

export function gradeMathAnswer(actual, expected, profile = 'expression') {
  if (['integer', 'decimal', 'fraction'].includes(profile)) return equivalentNumber(actual, expected);
  if (profile === 'function') return equivalentFunction(actual, expected);
  if (normalizeSymbols(expected).includes('=')) return equivalentEquation(actual, expected);
  return equivalentExpression(actual, expected);
}

// ---- Geometry answer semantics -------------------------------------------------
const normalizeGeometry = value => String(value ?? '')
  .normalize('NFKC')
  .trim()
  .toUpperCase()
  .replace(/[\s　]+/g, '')
  .replace(/[角]/g, '∠')
  .replace(/[三角形]/g, '△')
  .replace(/[＝]/g, '=')
  .replace(/[：]/g, ':')
  .replace(/[｜|]/g, '∥')
  .replace(/[≒～~]/g, '∽');

const normalizeSegment = value => {
  const text = normalizeGeometry(value).replace(/^線分/, '');
  const match = text.match(/^([A-Z])([A-Z])$/);
  return match ? [match[1], match[2]].sort().join('') : null;
};

const normalizeAngle = value => {
  const text = normalizeGeometry(value).replace(/^∠?/, '');
  const match = text.match(/^([A-Z])([A-Z])([A-Z])$/);
  if (!match) return null;
  const [, left, vertex, right] = match;
  return `${[left, right].sort().join('')}:${vertex}`;
};

const parseGeometryAtom = value => {
  const text = normalizeGeometry(value);
  if (/^∠?[A-Z]{3}$/.test(text)) return { type: 'angle', value: normalizeAngle(text) };
  if (/^△?[A-Z]{3}$/.test(text)) return { type: 'triangle', value: text.replace(/^△/, '') };
  if (/^[A-Z]{2}$/.test(text)) return { type: 'segment', value: normalizeSegment(text) };
  return { type: 'literal', value: text };
};

export function equivalentSegment(actual, expected) {
  const a = normalizeSegment(actual);
  const e = normalizeSegment(expected);
  return Boolean(a && e && a === e);
}

export function equivalentAngle(actual, expected) {
  const a = normalizeAngle(actual);
  const e = normalizeAngle(expected);
  return Boolean(a && e && a === e);
}

export function equivalentTriangle(actual, expected) {
  const a = normalizeGeometry(actual).replace(/^△/, '');
  const e = normalizeGeometry(expected).replace(/^△/, '');
  return /^[A-Z]{3}$/.test(a) && /^[A-Z]{3}$/.test(e) && a === e;
}

export function equivalentGeometryRelation(actual, expected) {
  const operatorPattern = /(≡|∽|∥|⊥|=)/;
  const split = value => {
    const text = normalizeGeometry(value);
    const match = text.match(operatorPattern);
    if (!match) return null;
    const index = match.index;
    return [text.slice(0, index), match[1], text.slice(index + match[1].length)];
  };
  const a = split(actual), e = split(expected);
  if (!a || !e || a[1] !== e[1]) return false;
  const [aLeft, op, aRight] = a;
  const [eLeft, , eRight] = e;

  if (op === '≡' || op === '∽') {
    // 合同・相似の頂点順は意味を持つ。左右全体の交換だけ許容する。
    const cleanTriangle = value => normalizeGeometry(value).replace(/^△/, '');
    const direct = cleanTriangle(aLeft) === cleanTriangle(eLeft) && cleanTriangle(aRight) === cleanTriangle(eRight);
    const swapped = cleanTriangle(aLeft) === cleanTriangle(eRight) && cleanTriangle(aRight) === cleanTriangle(eLeft);
    return direct || swapped;
  }

  const atomEqual = (left, right) => {
    const l = parseGeometryAtom(left), r = parseGeometryAtom(right);
    return l.type === r.type && l.value === r.value;
  };
  // 等号・平行・垂直は左右交換を許容。辺の向きも atom 側で吸収する。
  return (atomEqual(aLeft, eLeft) && atomEqual(aRight, eRight)) ||
    (atomEqual(aLeft, eRight) && atomEqual(aRight, eLeft));
}

export function equivalentGeometryAnswer(actual, expected) {
  const a = normalizeGeometry(actual);
  const e = normalizeGeometry(expected);
  if (!a || !e) return false;
  if (a === e) return true;
  if (/(≡|∽|∥|⊥|=)/.test(a) || /(≡|∽|∥|⊥|=)/.test(e)) return equivalentGeometryRelation(a, e);
  if (/^∠?[A-Z]{3}$/.test(e)) return equivalentAngle(a, e);
  if (/^△?[A-Z]{3}$/.test(e)) return equivalentTriangle(a, e);
  if (/^[A-Z]{2}$/.test(e)) return equivalentSegment(a, e);
  return false;
}
