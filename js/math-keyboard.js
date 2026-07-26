const KEYS = [
  ['7', '8', '9', 'backspace'],
  ['4', '5', '6', 'sign'],
  ['1', '2', '3', 'fraction'],
  ['0', 'decimal', 'clear', 'done']
];

const LABELS = {
  backspace: '⌫',
  sign: '±',
  fraction: '/',
  decimal: '.',
  clear: 'クリア',
  done: 'OK'
};

let activeInput = null;
let sheet = null;

function normalize(value) {
  let next = String(value || '').replace(/[^0-9.\/-]/g, '');
  const negative = next.startsWith('-');
  next = next.replace(/-/g, '');

  const slashIndex = next.indexOf('/');
  if (slashIndex >= 0) {
    const numerator = next.slice(0, slashIndex).replace(/\//g, '');
    const denominator = next.slice(slashIndex + 1).replace(/\//g, '');
    next = `${numerator}/${denominator}`;
  }

  const parts = next.split('/');
  next = parts.map(part => {
    const dotIndex = part.indexOf('.');
    return dotIndex < 0 ? part : part.slice(0, dotIndex + 1) + part.slice(dotIndex + 1).replace(/\./g, '');
  }).join('/');

  return `${negative && next ? '-' : ''}${next}`;
}

function emitInput() {
  activeInput?.dispatchEvent(new Event('input', { bubbles: true }));
}

function setValue(value) {
  if (!activeInput) return;
  activeInput.value = normalize(value);
  emitInput();
}

function applyKey(key) {
  if (!activeInput) return;
  const current = activeInput.value || '';

  if (/^\d$/.test(key)) setValue(current + key);
  else if (key === 'backspace') setValue(current.slice(0, -1));
  else if (key === 'clear') setValue('');
  else if (key === 'sign') {
    if (!current) setValue('-');
    else setValue(current.startsWith('-') ? current.slice(1) : `-${current}`);
  } else if (key === 'decimal') {
    const part = current.split('/').at(-1);
    if (!part.includes('.')) setValue(current + '.');
  } else if (key === 'fraction') {
    if (!current.includes('/')) setValue(current + '/');
  } else if (key === 'done') {
    const target = activeInput;
    closeMathKeyboard();
    if (target.dataset.mathSubmit === 'true') target.closest('form')?.requestSubmit();
  }
}

function ensureSheet() {
  if (sheet) return sheet;
  sheet = document.createElement('section');
  sheet.className = 'math-keyboard';
  sheet.hidden = true;
  sheet.setAttribute('aria-label', '数学入力キーボード');
  sheet.innerHTML = `
    <div class="math-keyboard-grip" aria-hidden="true"></div>
    <div class="math-keyboard-preview"><span>答え</span><strong id="math-keyboard-value">0</strong></div>
    <div class="math-keyboard-grid">
      ${KEYS.flat().map(key => `<button type="button" class="math-key math-key-${key}" data-math-key="${key}" aria-label="${key === 'backspace' ? '1文字消す' : key === 'sign' ? '正負を切り替える' : key === 'fraction' ? '分数線' : key === 'decimal' ? '小数点' : key === 'clear' ? '入力をクリア' : key === 'done' ? '入力を確定' : key}">${LABELS[key] || key}</button>`).join('')}
    </div>`;
  document.body.appendChild(sheet);
  sheet.addEventListener('click', event => {
    const button = event.target.closest('[data-math-key]');
    if (button) applyKey(button.dataset.mathKey);
  });
  return sheet;
}

function updatePreview() {
  const preview = sheet?.querySelector('#math-keyboard-value');
  if (preview) preview.textContent = activeInput?.value || '0';
}

export function openMathKeyboard(input) {
  if (!input) return;
  ensureSheet();
  activeInput?.classList.remove('math-input-active');
  activeInput = input;
  activeInput.classList.add('math-input-active');
  sheet.hidden = false;
  document.body.classList.add('math-keyboard-open');
  updatePreview();
  activeInput.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

export function closeMathKeyboard() {
  if (!sheet) return;
  activeInput?.classList.remove('math-input-active');
  activeInput = null;
  sheet.hidden = true;
  document.body.classList.remove('math-keyboard-open');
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
