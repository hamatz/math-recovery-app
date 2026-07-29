import { INPUT_PROFILES, expandProfileRows } from './math-input-profiles.js';
import { normalizeMathInput, displayMathInput } from './math-input-parser.js';
import { getInputWidget } from './input-widgets/registry.js';
import './input-widgets/keyboard.js';
import './input-widgets/coordinate.js';

const LABELS = {
  backspace: '⌫', sign: '±', fraction: '/', decimal: '.', clear: 'クリア', done: 'OK',
  equals: '=', plus: '+', minus: '−', lparen: '(', rparen: ')', square: '²', root: '√',
  comma: ',', colon: ':', less: '<', greater: '>', 'less-equal': '≤', 'greater-equal': '≥',
  angle: '∠', triangle: '△', congruent: '≡', similar: '∽', parallel: '∥', perpendicular: '⊥', cube: '³'
};

const VALUES = {
  equals: '=', plus: '+', minus: '-', lparen: '(', rparen: ')', square: '^2', root: '√',
  comma: ',', colon: ':', less: '<', greater: '>', 'less-equal': '<=', 'greater-equal': '>=',
  angle: '∠', triangle: '△', congruent: '≡', similar: '∽', parallel: '∥', perpendicular: '⊥', cube: '^3'
};

let activeInput = null;
let activeSpec = { profile: 'integer', variables: [], geometryLabels: [], extraKeys: [] };
let sheet = null;
let activeWidget = null;

function specFor(input) {
  const profile = input?.dataset.mathProfile || 'integer';
  const variables = (input?.dataset.mathVariables || '').split(',').map(v => v.trim()).filter(Boolean);
  const geometryLabels = (input?.dataset.mathGeometryLabels || '').split(',').map(v => v.trim()).filter(Boolean);
  const extraKeys = (input?.dataset.mathExtraKeys || '').split(',').map(v => v.trim()).filter(Boolean);
  return { profile, variables, geometryLabels, extraKeys };
}

function emitInput() {
  activeInput?.dispatchEvent(new Event('input', { bubbles: true }));
}

function setValue(value) {
  if (!activeInput) return;
  activeInput.value = normalizeMathInput(value, activeSpec);
  emitInput();
}

function tokenForKey(key) {
  if (/^\d$/.test(key) || activeSpec.variables.includes(key) || activeSpec.geometryLabels.includes(key) || activeSpec.extraKeys.includes(key)) return key;
  if (key === 'decimal') return '.';
  if (key === 'fraction') return '/';
  return VALUES[key] || '';
}

function applyKey(key) {
  if (!activeInput) return;
  if (key === 'done') {
    if (activeWidget?.isComplete && !activeWidget.isComplete(activeInput.value)) {
      activeInput.setCustomValidity('x座標とy座標の両方を入力してください。');
      activeInput.reportValidity();
      return;
    }
    activeInput.setCustomValidity('');
    const target = activeInput;
    closeMathKeyboard();
    if (target.dataset.mathSubmit === 'true') target.closest('form')?.requestSubmit();
    return;
  }

  const next = activeWidget.apply({
    key,
    current: activeInput.value || '',
    token: tokenForKey(key),
    spec: activeSpec
  });
  setValue(next);
  activeInput.setCustomValidity('');
}

function keyAria(key) {
  return {
    backspace: '1文字消す', sign: '正負を切り替える', fraction: '分数線または割り算', decimal: '小数点',
    clear: '入力をクリア', done: '入力を確定', equals: 'イコール', plus: 'プラス', minus: 'マイナス',
    lparen: '左かっこ', rparen: '右かっこ', square: '2乗', root: '平方根', comma: 'カンマ',
    colon: '比の記号', less: '小なり', greater: '大なり', 'less-equal': '以下', 'greater-equal': '以上',
    angle: '角記号', triangle: '三角形記号', congruent: '合同記号', similar: '相似記号', parallel: '平行記号', perpendicular: '垂直記号', cube: '3乗'
  }[key] || key;
}

function renderKeys() {
  if (!sheet) return;
  const profile = INPUT_PROFILES[activeSpec.profile] || INPUT_PROFILES.expression;
  const rows = expandProfileRows(activeSpec);
  const grid = sheet.querySelector('.math-keyboard-grid');
  grid.style.setProperty('--math-keyboard-columns', String(profile.columns || 4));
  grid.dataset.profile = activeSpec.profile;
  grid.innerHTML = rows.flatMap((row, rowIndex) => row.map(key =>
    `<button type="button" class="math-key math-key-${key}" data-row="${rowIndex}" data-math-key="${key}" aria-label="${keyAria(key)}">${LABELS[key] || key}</button>`
  )).join('');
  const modeLabel = sheet.querySelector('#math-keyboard-mode');
  if (modeLabel) modeLabel.textContent = profile.label || '答えを入力';
}

function ensureSheet() {
  if (sheet) return sheet;
  sheet = document.createElement('section');
  sheet.className = 'math-keyboard';
  sheet.hidden = true;
  sheet.setAttribute('aria-label', '数学入力キーボード');
  sheet.innerHTML = `
    <div class="math-keyboard-grip" aria-hidden="true"></div>
    <div class="math-keyboard-preview"><span id="math-keyboard-mode">答えを入力</span><strong id="math-keyboard-value">0</strong></div>
    <div class="math-keyboard-grid"></div>`;
  document.body.appendChild(sheet);
  sheet.addEventListener('click', event => {
    const button = event.target.closest('[data-math-key]');
    if (button) applyKey(button.dataset.mathKey);
  });
  return sheet;
}

function updatePreview() {
  const preview = sheet?.querySelector('#math-keyboard-value');
  if (preview) preview.textContent = activeWidget?.display(activeInput?.value || '', displayMathInput) || displayMathInput(activeInput?.value) || '0';
}

export function openMathKeyboard(input) {
  if (!input) return;
  ensureSheet();
  activeInput?.classList.remove('math-input-active');
  activeInput = input;
  activeSpec = specFor(input);
  activeWidget = getInputWidget(activeSpec.profile === 'coordinate' ? 'coordinate' : 'keyboard');
  activeInput.classList.add('math-input-active');
  renderKeys();
  sheet.hidden = false;
  document.body.classList.add('math-keyboard-open');
  document.body.dataset.mathKeyboardProfile = activeSpec.profile;
  updatePreview();
  activeInput.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

export function closeMathKeyboard() {
  if (!sheet) return;
  activeInput?.classList.remove('math-input-active');
  activeInput = null;
  activeWidget = null;
  sheet.hidden = true;
  document.body.classList.remove('math-keyboard-open');
  delete document.body.dataset.mathKeyboardProfile;
}

export function initMathKeyboard() {
  ensureSheet();
  document.addEventListener('click', event => {
    const input = event.target.closest('[data-math-input]');
    if (input) {
      event.preventDefault();
      openMathKeyboard(input);
      return;
    }
    if (!event.target.closest('.math-keyboard')) closeMathKeyboard();
  });
  document.addEventListener('input', event => {
    if (event.target === activeInput) updatePreview();
  });
  window.addEventListener('hashchange', closeMathKeyboard);
}
