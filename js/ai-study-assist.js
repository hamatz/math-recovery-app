const REQUESTS = {
  small_hint: {
    label: '少しだけヒントが欲しい',
    instruction: '答えや途中式の全体は示さず、最初の一歩だけを短く教えてください。質問を一つ返して、私に考えさせてください。'
  },
  thinking: {
    label: '考え方を教えてほしい',
    instruction: '答えを先に示さず、この問題で何に注目すればよいかを中学生向けに説明してください。段階ごとに問いかけてください。'
  },
  method: {
    label: '解き方を教えてほしい',
    instruction: '答えを最初に書かず、一段ずつ確認しながら解き方を教えてください。各段階で私が理解できたか確認してください。'
  },
  explanation: {
    label: '最後まで解説してほしい',
    instruction: '中学生向けに、途中式とその理由を省略せず最後まで解説してください。最後に、同じ型の問題を自力で解くための確認ポイントを一つ示してください。'
  }
};

const AI_NAMES = {
  generic: '好きなチャットAI',
  chatgpt: 'ChatGPT',
  gemini: 'Gemini',
  claude: 'Claude',
  copilot: 'Copilot'
};

let activeContext = null;
let onCopied = null;
let onOutcome = null;

function esc(value = '') {
  return String(value).replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char]));
}

function ensureSheet() {
  if (document.querySelector('#ai-study-sheet')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div id="ai-study-backdrop" class="ai-study-backdrop" hidden></div>
    <section id="ai-study-sheet" class="ai-study-sheet" role="dialog" aria-modal="true" aria-labelledby="ai-study-title" hidden>
      <div class="ai-study-handle" aria-hidden="true"></div>
      <div class="ai-study-head">
        <div><p class="eyebrow">AI Study Assist</p><h2 id="ai-study-title">AIに相談する</h2></div>
        <button id="ai-study-close" class="icon-button" type="button" aria-label="閉じる">×</button>
      </div>
      <p class="ai-study-intro">問題と今の状況を、好きなチャットAIへ貼り付けられる形に整えます。APIキーやログイン連携は使いません。</p>
      <fieldset class="ai-study-options">
        <legend>何を相談しますか？</legend>
        ${Object.entries(REQUESTS).map(([id, request], index) => `<label><input type="radio" name="ai-request" value="${id}" ${index === 0 ? 'checked' : ''}><span>${esc(request.label)}</span></label>`).join('')}
      </fieldset>
      <label class="ai-study-select">利用するAI
        <select id="ai-provider">
          ${Object.entries(AI_NAMES).map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('')}
        </select>
      </label>
      <details class="ai-study-preview-wrap">
        <summary>コピーする内容を確認</summary>
        <pre id="ai-study-preview" class="ai-study-preview"></pre>
      </details>
      <button id="ai-copy-button" class="primary-button wide" type="button">相談文をコピー</button>
      <p id="ai-copy-status" class="ai-copy-status" aria-live="polite"></p>
      <div id="ai-return-panel" class="ai-return-panel" hidden>
        <strong>AIで理解できましたか？</strong>
        <p>結果を残すと、どこで支援が必要だったか学習記録から振り返れます。</p>
        <div class="button-row">
          <button type="button" class="secondary-button" data-ai-outcome="understood">理解できた</button>
          <button type="button" class="ghost-button" data-ai-outcome="still_difficult">まだ難しい</button>
        </div>
      </div>
    </section>`);

  document.querySelector('#ai-study-close').addEventListener('click', closeAIStudyAssist);
  document.querySelector('#ai-study-backdrop').addEventListener('click', closeAIStudyAssist);
  document.querySelectorAll('input[name="ai-request"]').forEach(input => input.addEventListener('change', updatePreview));
  document.querySelector('#ai-provider').addEventListener('change', updatePreview);
  document.querySelector('#ai-copy-button').addEventListener('click', copyPrompt);
  document.querySelectorAll('[data-ai-outcome]').forEach(button => button.addEventListener('click', () => recordOutcome(button.dataset.aiOutcome)));
}

function selectedRequestId() {
  return document.querySelector('input[name="ai-request"]:checked')?.value || 'small_hint';
}

function selectedProvider() {
  return document.querySelector('#ai-provider')?.value || 'generic';
}

function listLines(items = []) {
  return items.length ? items.map(item => `・${item}`).join('\n') : '・特になし';
}

export function buildStudyPrompt(context, requestId = 'small_hint', provider = 'generic') {
  const request = REQUESTS[requestId] || REQUESTS.small_hint;
  const answer = String(context.currentAnswer || '').trim() || 'まだ入力していません';
  return `私は中学数学を学び直しています。${AI_NAMES[provider] || AI_NAMES.generic}で、家庭教師のように支援してください。

【問題】
${context.problemText}

【現在の回答】
${answer}

【現在の状況】
・学習範囲：${context.skillTitle}
・この問題で答えた回数：${context.attemptCount || 0}回
・アプリ内で見たヒント：${context.hintsUsed || 0}段階
・アプリ内の解説：${context.explanationViewed ? '確認済み' : 'まだ見ていません'}

【理解が比較的安定している内容】
${listLines(context.strongSkills)}

【つまずく可能性がある内容】
${listLines(context.weakSkills)}

【お願い】
${request.instruction}
難しい専門用語を避け、紙に途中式を書く感覚で説明してください。
私の回答に誤りがある場合も、すぐに正答へ置き換えず、どこまで合っているかを先に示してください。`;
}

function updatePreview() {
  if (!activeContext) return;
  document.querySelector('#ai-study-preview').textContent = buildStudyPrompt(activeContext, selectedRequestId(), selectedProvider());
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const successful = document.execCommand('copy');
  textarea.remove();
  if (!successful) throw new Error('copy failed');
}

async function copyPrompt() {
  if (!activeContext) return;
  const requestId = selectedRequestId();
  const provider = selectedProvider();
  const prompt = buildStudyPrompt(activeContext, requestId, provider);
  const status = document.querySelector('#ai-copy-status');
  try {
    await copyText(prompt);
    status.textContent = 'コピーしました。利用するAIを開いて貼り付けてください。';
    document.querySelector('#ai-return-panel').hidden = false;
    onCopied?.({ ...activeContext, requestId, requestLabel: REQUESTS[requestId].label, provider, providerLabel: AI_NAMES[provider], prompt });
  } catch (error) {
    status.textContent = '自動コピーできませんでした。「コピーする内容を確認」を開き、長押しでコピーしてください。';
  }
}

function recordOutcome(outcome) {
  onOutcome?.(outcome);
  const status = document.querySelector('#ai-copy-status');
  status.textContent = outcome === 'understood'
    ? '理解できた記録を保存しました。元の問題をもう一度、自力で解いてみましょう。'
    : '「まだ難しい」と記録しました。基礎へ戻る候補として今後の学習に残します。';
  document.querySelector('#ai-return-panel').hidden = true;
}

export function openAIStudyAssist(context, callbacks = {}) {
  ensureSheet();
  activeContext = context;
  onCopied = callbacks.onCopied || null;
  onOutcome = callbacks.onOutcome || null;
  document.querySelector('#ai-copy-status').textContent = '';
  document.querySelector('#ai-return-panel').hidden = true;
  document.querySelector('#ai-study-sheet').hidden = false;
  document.querySelector('#ai-study-backdrop').hidden = false;
  document.body.classList.add('ai-study-open');
  updatePreview();
  document.querySelector('#ai-study-close').focus();
}

export function closeAIStudyAssist() {
  document.querySelector('#ai-study-sheet')?.setAttribute('hidden', '');
  document.querySelector('#ai-study-backdrop')?.setAttribute('hidden', '');
  document.body.classList.remove('ai-study-open');
}
