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
let onFeedback = null;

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
      <details id="ai-feedback-panel" class="ai-feedback-panel" hidden>
        <summary>AIの見立てを学習に戻す</summary>
        <p>相談したAIに分析用の依頼文を送り、返ってきたJSONを貼り付けます。AIの見立ては習熟度を直接変更せず、復習候補として扱います。</p>
        <button id="ai-feedback-copy" class="secondary-button wide" type="button">分析依頼をコピー</button>
        <label class="ai-feedback-input">AIから返ってきた内容
          <textarea id="ai-feedback-text" rows="8" placeholder='{ "summary": "…", "difficulty_skill_ids": ["…"] }'></textarea>
        </label>
        <button id="ai-feedback-import" class="primary-button wide" type="button">内容を確認して取り込む</button>
        <p id="ai-feedback-status" class="ai-copy-status" aria-live="polite"></p>
      </details>
    </section>`);

  document.querySelector('#ai-study-close').addEventListener('click', closeAIStudyAssist);
  document.querySelector('#ai-study-backdrop').addEventListener('click', closeAIStudyAssist);
  document.querySelectorAll('input[name="ai-request"]').forEach(input => input.addEventListener('change', updatePreview));
  document.querySelector('#ai-provider').addEventListener('change', updatePreview);
  document.querySelector('#ai-copy-button').addEventListener('click', copyPrompt);
  document.querySelectorAll('[data-ai-outcome]').forEach(button => button.addEventListener('click', () => recordOutcome(button.dataset.aiOutcome)));
  document.querySelector('#ai-feedback-copy').addEventListener('click', copyFeedbackPrompt);
  document.querySelector('#ai-feedback-import').addEventListener('click', importFeedback);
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


export function buildFeedbackPrompt(context) {
  const candidates = (context.candidateSkills || []).map(skill => `- ${skill.id}: ${skill.title}`).join('\n');
  return `先ほどの数学学習の相談内容と、私との対話を振り返ってください。

目的は正答を出すことではなく、学習アプリが「どこへ戻るとよいか」を判断するための情報を作ることです。

【選択できるスキル】
${candidates || `- ${context.skillId}: ${context.skillTitle}`}

【出力ルール】
- 必ずJSONだけを返してください。Markdownやコードフェンスは禁止です。
- difficulty_skill_ids には上記のIDだけを入れてください。
- 会話だけでは判断できない場合は、無理に断定せず confidence を低くしてください。
- 成績、性格、能力を断定しないでください。
- summary と note は中学生本人が読んでも傷つかない、具体的で短い日本語にしてください。

【JSON形式】
{
  "summary": "今回つまずいていた点の短い説明",
  "difficulty_skill_ids": ["skill-id"],
  "misconceptions": [
    {
      "skill_id": "skill-id",
      "note": "観察できたつまずき",
      "confidence": 0.0
    }
  ],
  "recommended_action": "retry"
}

recommended_action は retry / review_prerequisite / continue のいずれかにしてください。`;
}

function extractJson(text) {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('JSONが見つかりません。');
  return JSON.parse(cleaned.slice(start, end + 1));
}

export function validateFeedback(raw, context) {
  const allowed = new Map((context.candidateSkills || []).map(skill => [skill.id, skill]));
  if (!allowed.size) allowed.set(context.skillId, { id: context.skillId, title: context.skillTitle });
  const actions = new Set(['retry', 'review_prerequisite', 'continue']);
  const ids = Array.isArray(raw.difficulty_skill_ids) ? raw.difficulty_skill_ids.filter(id => allowed.has(id)).slice(0, 5) : [];
  const misconceptions = Array.isArray(raw.misconceptions) ? raw.misconceptions
    .filter(item => item && allowed.has(item.skill_id))
    .slice(0, 5)
    .map(item => ({
      skillId: item.skill_id,
      skillTitle: allowed.get(item.skill_id).title,
      note: String(item.note || '').trim().slice(0, 180),
      confidence: Math.max(0, Math.min(1, Number(item.confidence) || 0))
    })) : [];
  misconceptions.forEach(item => { if (!ids.includes(item.skillId)) ids.push(item.skillId); });
  return {
    summary: String(raw.summary || '').trim().slice(0, 240) || 'AIから短い見立てが返されました。',
    difficultySkillIds: ids,
    misconceptions,
    recommendedAction: actions.has(raw.recommended_action) ? raw.recommended_action : 'retry'
  };
}

async function copyFeedbackPrompt() {
  if (!activeContext) return;
  const status = document.querySelector('#ai-feedback-status');
  try {
    await copyText(buildFeedbackPrompt(activeContext));
    status.textContent = '分析依頼をコピーしました。同じAIとの会話へ貼り付けてください。';
  } catch (error) {
    status.textContent = '自動コピーできませんでした。ブラウザのコピー許可をご確認ください。';
  }
}

function importFeedback() {
  const status = document.querySelector('#ai-feedback-status');
  try {
    const raw = extractJson(document.querySelector('#ai-feedback-text').value);
    const feedback = validateFeedback(raw, activeContext);
    if (!feedback.difficultySkillIds.length && feedback.recommendedAction !== 'continue') {
      throw new Error('候補にあるスキルIDが含まれていません。');
    }
    onFeedback?.(feedback);
    status.textContent = feedback.recommendedAction === 'continue'
      ? '見立てを保存しました。追加の復習候補は作成していません。'
      : `見立てを保存し、${feedback.difficultySkillIds.length}件を復習候補へ追加しました。`;
    document.querySelector('#ai-feedback-import').disabled = true;
  } catch (error) {
    status.textContent = `取り込めませんでした：${error.message}`;
  }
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
    document.querySelector('#ai-feedback-panel').hidden = false;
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
  document.querySelector('#ai-feedback-panel').hidden = true;
  document.querySelector('#ai-feedback-text').value = '';
  document.querySelector('#ai-feedback-status').textContent = '';
  document.querySelector('#ai-feedback-import').disabled = false;
}

export function openAIStudyAssist(context, callbacks = {}) {
  ensureSheet();
  activeContext = context;
  onCopied = callbacks.onCopied || null;
  onOutcome = callbacks.onOutcome || null;
  onFeedback = callbacks.onFeedback || null;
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
