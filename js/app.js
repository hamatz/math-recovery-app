import { loadState, saveState, clearState, exportState, importState } from './storage.js';
import { skills, getSkill } from './data/problems.js';
import { chooseSession, recordAttempt, finishSession, masteryFor, isUnlocked, stats } from './engine.js';

const app = document.querySelector('#app');
const menu = document.querySelector('#menu');
const menuButton = document.querySelector('#menu-button');
let state = loadState();
let session = null;

const esc = value => String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const num = (value, extra = '') => `<span class="num${extra ? ` ${extra}` : ''}">${esc(value)}</span>`;
const typeset = () => window.MathJax?.typesetPromise?.([app]).catch(console.warn);
const navigate = route => { location.hash = route; };
const closeMenu = () => { menu.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); };
const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const parseLocalDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};
const formatDate = value => parseLocalDate(value)?.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }) || '未設定';

function daysUntilExam() {
  const exam = parseLocalDate(state.profile?.examDate);
  if (!exam) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  exam.setHours(0, 0, 0, 0);
  return Math.ceil((exam - today) / 86400000);
}

function planFor(days) {
  if (days === null) return { phase: '基礎を見つける期間', message: 'まずは回答から、戻る場所を見つけます。', minutes: 15, questions: 9 };
  if (days > 120) return { phase: '計算の土台を取り戻す期間', message: '基礎を戻しながら、得意と苦手を見つけます。', minutes: 15, questions: 9 };
  if (days > 60) return { phase: '頻出パターンを増やす期間', message: '取れる問題を増やし、弱点を短く復習します。', minutes: 20, questions: 12 };
  if (days > 30) return { phase: '入試形式に慣れる期間', message: '入試に近い問題と、弱点の補修を組み合わせます。', minutes: 25, questions: 12 };
  return { phase: '取れる問題を確実にする期間', message: '新しい難問より、基礎得点とミスの削減を優先します。', minutes: 25, questions: 15 };
}

function todayAttemptCount() {
  const key = localDateKey(new Date());
  return state.attempts.filter(a => localDateKey(new Date(a.at)) === key).length;
}

function renderOnboarding() {
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  app.innerHTML = `
    <section class="onboarding-wrap">
      <div class="card onboarding-card">
        <p class="eyebrow">Welcome to Math Steps</p>
        <h1>目標の日を、<br>ひとつだけ。</h1>
        <p class="lead">本命校の入試日をもとに、残りの日数に合わせて毎日のおすすめ量を調整します。あとから何度でも変更できます。</p>
        <form id="onboarding-form" class="date-form">
          <label for="exam-date">本命校の入試日</label>
          <input id="exam-date" class="date-input" type="date" min="${localDateKey(tomorrow)}" required>
          <button class="primary-button wide" type="submit">この日を目標に始める</button>
        </form>
        <button id="skip-onboarding" class="ghost-button wide" type="button">入試日はあとで決める</button>
        <p class="small-note">最初に実力を自己申告する必要はありません。解いた問題から、必要な復習を少しずつ判断します。</p>
      </div>
    </section>`;
  document.querySelector('#onboarding-form').addEventListener('submit', event => {
    event.preventDefault();
    state.profile.examDate = document.querySelector('#exam-date').value;
    state.profile.onboardingCompleted = true;
    saveState(state);
    navigate('/home');
    renderHome();
  });
  document.querySelector('#skip-onboarding').addEventListener('click', () => {
    state.profile.onboardingCompleted = true;
    saveState(state);
    navigate('/home');
    renderHome();
  });
}

function renderHome() {
  if (!state.profile?.onboardingCompleted) return renderOnboarding();
  const s = stats(state);
  const days = daysUntilExam();
  const plan = planFor(days);
  const doneToday = todayAttemptCount();
  const remaining = Math.max(0, plan.questions - doneToday);
  const latestWin = [...state.attempts].reverse().find(a => a.correct && a.hintsUsed === 0 && !a.explanationViewed);
  const winSkill = latestWin ? getSkill(latestWin.skillId) : null;
  const countdown = days === null
    ? `<button class="inline-link" id="set-date-link" type="button">入試日を設定して学習計画を作る</button>`
    : days < 0
      ? `設定した入試日を過ぎています。目標日を更新してください。`
      : `入試まで ${num(days)}日`;
  app.innerHTML = `
    <section class="hero">
      <p class="eyebrow">Daily practice</p>
      <h1>まずは、${num(3)}問だけ。</h1>
      <p class="lead">やり始めるための入口は小さく。最初の${num(3)}問が終わったら、その日の調子に合わせて続けられます。</p>
    </section>
    <section class="countdown-card" aria-label="入試までの計画">
      <div><span class="countdown-label">${countdown}</span><strong>${esc(plan.phase)}</strong></div>
      <p>${esc(plan.message)}</p>
    </section>
    <section class="summary-grid" aria-label="学習状況">
      <div class="metric"><strong>${num(s.streak)}</strong><span>連続学習日</span></div>
      <div class="metric"><strong>${num(`${s.independentRate}%`)}</strong><span>自力正解率</span></div>
      <div class="metric"><strong>${num(s.mastered)}</strong><span>定着した技能</span></div>
    </section>
    <section class="card today-card">
      <div class="status-row"><span class="pill">今日の学習</span><span class="small-note">標準 ${num(plan.minutes, 'light')}分・約${num(plan.questions, 'light')}問</span></div>
      <h2>${doneToday ? `今日は${num(doneToday)}問進みました` : '基礎をひとつずつ取り戻す'}</h2>
      <p class="lead">${doneToday ? `おすすめ量までは、あと${num(remaining)}問です。過去の遅れは足さず、今日からの現実的な量に毎日組み直します。` : '解説を見ても大丈夫です。ただし、次の類題を自力で解けるまでは定着扱いになりません。'}</p>
      <button id="start-session" class="primary-button wide" type="button">${doneToday ? '次の' : '最初の'}${num(3)}問を始める</button>
      ${winSkill ? `<div class="recent-win"><strong>最近、自力で解けたこと</strong>${esc(winSkill.title)}</div>` : `<div class="recent-win"><strong>最初の目標</strong>正負の数を、答えを見ずに${num(3)}問解く</div>`}
    </section>`;
  document.querySelector('#start-session').addEventListener('click', () => startSession(false));
  document.querySelector('#set-date-link')?.addEventListener('click', () => navigate('/settings'));
}

function startSession(continueExisting = false) {
  if (!continueExisting || !session) {
    session = { items: [], index: 0, results: [], chunkStart: 0, recordedChunks: 0 };
  }
  session.chunkStart = session.items.length;
  session.items.push(...chooseSession(state, 3));
  navigate('/practice');
  renderPractice();
}

function renderPractice() {
  if (!session) return startSession(false);
  const item = session.items[session.index];
  if (!item) return renderSessionEnd();
  const { template, problem } = item;
  item.hintsUsed ??= 0;
  item.explanationViewed ??= false;
  item.attemptCount ??= 0;
  const skill = getSkill(template.skillId);
  const chunkPosition = session.index - session.chunkStart + 1;
  app.innerHTML = `
    <section class="problem-card card">
      <div class="problem-meta">
        <div><span class="pill">${esc(skill.title)}</span><div class="problem-number">今回の問題 ${num(chunkPosition, 'light')} / ${num(3, 'light')} ・ 今日${num(session.index + 1, 'light')}問目</div></div>
        <div class="progress-dots">${[0,1,2].map(i => `<span class="progress-dot ${i < chunkPosition - 1 ? 'done' : i === chunkPosition - 1 ? 'current' : ''}"></span>`).join('')}</div>
      </div>
      <div class="problem-text">${problem.prompt}</div>
      <form id="answer-form" class="answer-form">
        <label class="answer-label" for="answer-input">答えを入力</label>
        <input id="answer-input" class="answer-input" inputmode="decimal" autocomplete="off" aria-describedby="feedback" required>
        <button class="primary-button" type="submit">答える</button>
      </form>
      <div id="feedback" aria-live="polite"></div>
      <div class="button-row">
        <button id="hint-button" class="secondary-button" type="button">最初の一手を見る</button>
        <button id="explanation-button" class="ghost-button" type="button">解説を見る</button>
      </div>
      <div id="support-area"></div>
    </section>`;
  document.querySelector('#answer-form').addEventListener('submit', event => checkAnswer(event, item));
  document.querySelector('#hint-button').addEventListener('click', () => showHint(item));
  document.querySelector('#explanation-button').addEventListener('click', () => showExplanation(item));
  document.querySelector('#answer-input').focus();
  typeset();
}

function checkAnswer(event, item) {
  event.preventDefault();
  const input = document.querySelector('#answer-input').value;
  const correct = item.problem.evaluate(input);
  item.attemptCount += 1;
  const attempt = recordAttempt(state, {
    templateId: item.template.id, skillId: item.template.skillId, input,
    correct, hintsUsed: item.hintsUsed, explanationViewed: item.explanationViewed,
    attemptNumber: item.attemptCount
  });
  saveState(state);
  const feedback = document.querySelector('#feedback');
  if (correct) {
    const independent = item.hintsUsed === 0 && !item.explanationViewed;
    feedback.innerHTML = `<div class="feedback correct"><strong>${independent ? '自力で正解できました。' : '正解です。次は自力で確認します。'}</strong><br>${independent ? 'この解き方の定着度が上がりました。' : '数字を変えた類題を、後日もう一度出題します。'}</div>`;
    session.results.push({ ...attempt, title: item.template.title });
    document.querySelector('#answer-form').remove();
    const chunkFinished = session.index - session.chunkStart === 2;
    document.querySelector('.button-row').innerHTML = `<button id="next-button" class="primary-button wide" type="button">${chunkFinished ? '今回の結果を見る' : '次の問題へ'}</button>`;
    document.querySelector('#next-button').addEventListener('click', () => { session.index += 1; renderPractice(); });
  } else {
    feedback.innerHTML = `<div class="feedback incorrect"><strong>まだ大丈夫。どこで迷ったかを一つずつ確認しよう。</strong><br>${esc(item.problem.commonMistake)}</div>`;
  }
  typeset();
}

function showHint(item) {
  const index = Math.min(item.hintsUsed, item.problem.hints.length - 1);
  item.hintsUsed += 1;
  document.querySelector('#support-area').innerHTML = `<div class="hint-panel"><h3>ヒント ${num(Math.min(item.hintsUsed, item.problem.hints.length))}</h3><p>${item.problem.hints[index]}</p></div>`;
  const button = document.querySelector('#hint-button');
  button.textContent = item.hintsUsed < item.problem.hints.length ? 'もう一段ヒントを見る' : 'ヒントはここまで';
  if (item.hintsUsed >= item.problem.hints.length) button.disabled = true;
  typeset();
}

function showExplanation(item) {
  item.explanationViewed = true;
  document.querySelector('#support-area').innerHTML = `<div class="explanation"><h3>一行ずつ確認</h3><ol class="step-list">${item.problem.explanation.map(step => `<li>${step}</li>`).join('')}</ol><div class="answer">答え：${item.problem.answer}</div><p class="small-note">答えを見た問題は、今回だけでは定着扱いになりません。数字を変えた類題で確認します。</p></div>`;
  typeset();
}

function renderSessionEnd() {
  const chunkResults = session.results.slice(session.recordedChunks * 3);
  const correct = chunkResults.filter(r => r.correct).length;
  const independent = chunkResults.filter(r => r.correct && r.hintsUsed === 0 && !r.explanationViewed).length;
  finishSession(state, { total: 3, correct, independent });
  session.recordedChunks += 1;
  saveState(state);
  const plan = planFor(daysUntilExam());
  const doneToday = todayAttemptCount();
  const remaining = Math.max(0, plan.questions - doneToday);
  app.innerHTML = `
    <section class="card session-result">
      <p class="eyebrow">First step complete</p>
      <h1>まずは${num(3)}問、完了。</h1>
      <div class="session-score">${num(independent)}<small>${num('/3', 'light')}</small></div>
      <p class="lead">自力で解けた問題は${num(independent)}問でした。${remaining > 0 ? `今日は、あと${num(remaining)}問ほど進めると標準ペースです。` : '今日のおすすめ量に到達しました。続ける場合も、無理に増やす必要はありません。'}</p>
      <div class="history-list">${chunkResults.map(r => `<div class="history-row"><span class="result-mark ${r.hintsUsed === 0 && !r.explanationViewed ? 'ok' : 'ng'}">${r.hintsUsed === 0 && !r.explanationViewed ? '自力' : '練習中'}</span><span>${esc(r.title)}</span><span>${num(r.hintsUsed, 'light')}ヒント</span></div>`).join('')}</div>
      <div class="continue-panel"><strong>もう少し続けられそうですか？</strong><p>次も${num(3)}問だけです。終わったら、また止められます。</p></div>
      <div class="button-row"><button id="continue-button" class="primary-button">あと${num(3)}問続ける</button><button id="finish-button" class="secondary-button">今日はここまで</button></div>
    </section>`;
  document.querySelector('#continue-button').addEventListener('click', () => startSession(true));
  document.querySelector('#finish-button').addEventListener('click', () => { session = null; navigate('/home'); });
}

function renderSettings() {
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const days = daysUntilExam();
  app.innerHTML = `
    <section class="hero"><p class="eyebrow">Learning goal</p><h1>目標日は、いつでも変えられます。</h1><p class="lead">本命校や受験日程が変わっても、過去の学習記録はそのまま残ります。</p></section>
    <section class="card settings-card">
      <form id="settings-form" class="date-form">
        <label for="settings-exam-date">本命校の入試日</label>
        <input id="settings-exam-date" class="date-input" type="date" min="${localDateKey(tomorrow)}" value="${esc(state.profile.examDate || '')}">
        <button class="primary-button" type="submit">目標日を保存する</button>
      </form>
      <div class="setting-summary"><span>現在の設定</span><strong>${formatDate(state.profile.examDate)}</strong>${days !== null && days >= 0 ? `<small>入試まで ${num(days, 'light')}日</small>` : ''}</div>
      <button id="clear-date" class="ghost-button" type="button">入試日の設定だけ外す</button>
    </section>`;
  document.querySelector('#settings-form').addEventListener('submit', event => {
    event.preventDefault();
    const value = document.querySelector('#settings-exam-date').value;
    if (!value) return alert('入試日を選んでください。');
    state.profile.examDate = value;
    state.profile.onboardingCompleted = true;
    saveState(state);
    renderSettings();
  });
  document.querySelector('#clear-date').addEventListener('click', () => {
    state.profile.examDate = null;
    saveState(state);
    renderSettings();
  });
}

function renderSkills() {
  app.innerHTML = `<section class="hero"><p class="eyebrow">Learning map</p><h1>どこまで戻ればよいかを、見えるように。</h1><p class="lead">前提となる技能が安定すると、次の技能が開きます。学年ではなく、実際のつまずきに合わせて進みます。</p></section><section class="skill-list">${skills.map(skill => {
    const mastery = masteryFor(state, skill.id); const unlocked = isUnlocked(state, skill);
    const label = !unlocked ? '前提を練習中' : mastery.score >= 70 ? '日を空けても解ける' : mastery.score >= 35 ? '一人で解ける練習中' : mastery.score > 0 ? '解説を見れば解ける' : 'これから';
    return `<article class="skill-card ${unlocked ? '' : 'locked'}"><div class="skill-head"><div><div class="skill-title">${esc(skill.title)}</div><div class="skill-subtitle">${esc(skill.subtitle)}</div></div><span class="pill ${mastery.score >= 70 ? 'success' : mastery.score > 0 ? 'warning' : ''}">${label}</span></div><div class="mastery-track"><div class="mastery-fill" style="width:${mastery.score}%"></div></div><p class="small-note">定着度 ${num(mastery.score, 'light')} / ${num(100, 'light')}${skill.prerequisites.length ? ` ・ 前提：${skill.prerequisites.map(id => esc(getSkill(id).title)).join('、')}` : ''}</p></article>`;
  }).join('')}</section>`;
}

function renderHistory() {
  const rows = [...state.attempts].reverse().slice(0, 50);
  app.innerHTML = `<section class="hero"><p class="eyebrow">Study record</p><h1>できなかった記録も、次の出題に使います。</h1><p class="lead">間違いは失敗ではなく、戻る場所を見つけるための情報です。</p></section><section class="card"><div class="section-head"><h2>最近の回答</h2><span class="small-note">最新${num(50, 'light')}件</span></div>${rows.length ? `<div class="history-list">${rows.map(row => `<div class="history-row"><span class="history-date">${new Date(row.at).toLocaleDateString('ja-JP')}</span><span>${esc(getSkill(row.skillId)?.title || row.skillId)}</span><span class="result-mark ${row.correct ? 'ok' : 'ng'}">${row.correct ? (row.hintsUsed === 0 && !row.explanationViewed ? '自力正解' : '正解') : '不正解'}</span></div>`).join('')}</div>` : '<div class="empty">まだ学習記録はありません。</div>'}</section>`;
}

function route() {
  closeMenu();
  const path = location.hash.replace(/^#/, '') || '/home';
  if (!state.profile?.onboardingCompleted && path !== '/settings') renderOnboarding();
  else if (path === '/practice') renderPractice();
  else if (path === '/skills') renderSkills();
  else if (path === '/history') renderHistory();
  else if (path === '/settings') renderSettings();
  else renderHome();
  app.focus({ preventScroll: true });
}

menuButton.addEventListener('click', () => { menu.hidden = !menu.hidden; menuButton.setAttribute('aria-expanded', String(!menu.hidden)); });
menu.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.querySelector('#export-button').addEventListener('click', () => exportState(state));
document.querySelector('#import-input').addEventListener('change', async event => {
  try { state = await importState(event.target.files[0]); alert('学習記録を読み込みました。'); route(); }
  catch (error) { alert(error.message); }
  event.target.value = '';
});
document.querySelector('#reset-button').addEventListener('click', () => {
  if (confirm('すべての学習記録を削除しますか？')) { clearState(); state = loadState(); session = null; closeMenu(); navigate('/home'); route(); }
});
window.addEventListener('hashchange', route);
route();
