const replaceSymbols = value => String(value ?? '')
  .toLowerCase()
  .replace(/[−ー–—]/g, '-')
  .replace(/[×・]/g, '*')
  .replace(/[÷]/g, '/')
  .replace(/[≤≦]/g, '<=')
  .replace(/[≥≧]/g, '>=')
  .replace(/²/g, '^2')
  .replace(/\s+/g, '');

function keepSingle(value, token) {
  const index = value.indexOf(token);
  return index < 0 ? value : value.slice(0, index + token.length) + value.slice(index + token.length).split(token).join('');
}

function normalizeNumber(value, allowSlash = false) {
  let next = replaceSymbols(value).replace(allowSlash ? /[^0-9.\/-]/g : /[^0-9.-]/g, '');
  const negative = next.startsWith('-');
  next = next.replace(/-/g, '');
  if (allowSlash) next = keepSingle(next, '/');
  next = next.split('/').map(part => keepSingle(part, '.')).join('/');
  return `${negative && next ? '-' : ''}${next}`;
}

export function normalizeMathInput(value, spec) {
  const profile = spec?.profile || 'integer';
  if (profile === 'integer') return normalizeNumber(value, false).replace(/\./g, '');
  if (profile === 'decimal') return normalizeNumber(value, false);
  if (profile === 'fraction') return normalizeNumber(value, true);

  const variables = (spec?.variables || []).join('');
  const variablePattern = variables.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let allowed = `0-9${variablePattern}.+\\-\\/=(),:^√<>`;
  let next = replaceSymbols(value).replace(new RegExp(`[^${allowed}]`, 'g'), '');
  next = next.replace(/\^{2,}/g, '^').replace(/\^2\^2/g, '^2');
  next = next.replace(/\.{2,}/g, '.').replace(/\/{2,}/g, '/').replace(/={3,}/g, '=');
  next = next.replace(/<{3,}/g, '<').replace(/>{3,}/g, '>');
  return next;
}

export function displayMathInput(value) {
  return String(value || '').replace(/\^2/g, '²').replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/-/g, '−');
}
