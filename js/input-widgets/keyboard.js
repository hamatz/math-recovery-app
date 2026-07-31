import { registerInputWidget } from './registry.js';

function append(current, token) {
  if (token === '^2' && (!current || current.endsWith('^2'))) return current;
  return `${current}${token}`;
}

registerInputWidget({
  id: 'keyboard',
  label: '標準数式入力',
  supports: ['integer','decimal','fraction','ratio','expression','segment','angle','triangle','relation','ordering'],
  limits: { orderingSlots: 9 },
  profiles: ['integer','decimal','fraction','ordering','ratio','linear-expression','quadratic-expression','function','inequality','geometry-segment','geometry-angle','geometry-triangle','geometry-relation','geometry-measurement','expression'],
  apply({ key, current, token }) {
    if (key === 'backspace') return current.slice(0, -1);
    if (key === 'clear') return '';
    if (key === 'sign') {
      if (!current) return '-';
      return current.startsWith('-') ? current.slice(1) : `-${current}`;
    }
    return token ? append(current, token) : current;
  },
  display(value, displayMathInput) {
    return displayMathInput(value) || '0';
  }
});
