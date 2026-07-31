import { registerInputWidget } from './registry.js';

const strip = value => String(value || '').replace(/[()\s]/g, '');

function partsOf(value) {
  const raw = strip(value);
  const comma = raw.indexOf(',');
  if (comma < 0) return { x: raw, y: '', hasComma: false };
  return { x: raw.slice(0, comma), y: raw.slice(comma + 1), hasComma: true };
}

function compose({ x, y, hasComma }) {
  if (!x && !y && !hasComma) return '';
  return `${x}${hasComma ? `,${y}` : ''}`;
}

function toggleSign(value) {
  if (!value) return '-';
  return value.startsWith('-') ? value.slice(1) : `-${value}`;
}

function appendNumber(value, token) {
  if (token === '.' && value.includes('.')) return value;
  return `${value}${token}`;
}

registerInputWidget({
  id: 'coordinate',
  label: '座標入力',
  supports: ['coordinate'],
  limits: { coordinateDimensions: 2 },
  profiles: ['coordinate'],
  apply({ key, current, token }) {
    const parts = partsOf(current);
    const target = parts.hasComma ? 'y' : 'x';

    if (key === 'clear') return '';
    if (key === 'comma') return compose({ ...parts, hasComma: true });
    if (key === 'sign' || key === 'minus') {
      parts[target] = toggleSign(parts[target]);
      return compose(parts);
    }
    if (key === 'backspace') {
      if (parts.hasComma && parts.y) parts.y = parts.y.slice(0, -1);
      else if (parts.hasComma) parts.hasComma = false;
      else parts.x = parts.x.slice(0, -1);
      return compose(parts);
    }
    if (token && (/^\d$/.test(token) || token === '.')) {
      parts[target] = appendNumber(parts[target], token);
      return compose(parts);
    }
    return compose(parts);
  },
  display(value, displayMathInput) {
    const { x, y, hasComma } = partsOf(value);
    if (!x && !y && !hasComma) return '( x , y )';
    const shownX = displayMathInput(x) || 'x';
    const shownY = displayMathInput(y) || 'y';
    return hasComma ? `( ${shownX} , ${shownY} )` : `( ${shownX} , y )`;
  },
  isComplete(value) {
    const { x, y, hasComma } = partsOf(value);
    return hasComma && /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x) && /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(y);
  }
});
