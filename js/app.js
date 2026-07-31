import { loadState, saveState, clearState, exportState, importState } from './storage.js';
import { roadmapStages, skills, templates, getSkill } from './content/index.js';
import { chooseSession, recordAttempt, finishSession, masteryFor, isUnlocked, stats } from './engine.js';
import { initMathKeyboard, openMathKeyboard, closeMathKeyboard } from './math-keyboard.js';
import { inferInputSpec } from './math-input-profiles.js';
import { schemaSummary } from './platform/answer-schema.js';
import { openAIStudyAssist, closeAIStudyAssist } from './ai-study-assist.js';
import { platformSnapshot, problemPreview } from './platform/developer-tools.js';
import { generateProblem } from './platform/problem-runtime.js';
import { evaluateProblem } from './evaluators/registry.js';
import { renderProblem } from './renderers/registry.js';

const app = document.querySelector('#app');
const menu = document.querySelector('#menu');
const menuButton = document.querySelector('#menu-button');
let state = loadState();
let session = null;
let diagnosticResult = null;
let activeAIConsultationId = null;


function mathInputAttrs(problemOrAnswer = '') {
  const spec = inferInputSpec(problemOrAnswer);
  const variables = spec.variables.join(',');
  const geometryLabels = spec.geometryLabels.join(',');
  const extraKeys = spec.extraKeys.join(',');
  return `data-math-profile="${spec.profile}" data-math-variables="${variables}" data-math-geometry-labels="${geometryLabels}" data-math-extra-keys="${extraKeys}"`;
}

function textOnly(html = '') {
  const node = document.createElement('div');
  node.innerHTML = String(html);
  return (node.textContent || '').replace(/\s+/g, ' ').trim();
}

function aiLearningContext(item) {
  const skill = getSkill(item.template.skillId);
  const prerequisiteSkills = (skill?.prerequisites || []).map(getSkill).filter(Boolean);
  const strongSkills = prerequisiteSkills
    .filter(base => masteryFor(state, base.id).score >= 60)
    .map(base => base.title);
  const weakSkills = prerequisiteSkills
    .filter(base => masteryFor(state, base.id).score < 60)
    .map(base => base.title);
  if (item.attemptCount > 0 && !weakSkills.includes(skill.title)) weakSkills.unshift(skill.title);
  return {
    problemId: item.template.id,
    skillId: item.template.skillId,
    skillTitle: skill?.title || item.template.skillId,
    problemText: textOnly(item.problem.prompt),
    currentAnswer: document.querySelector('#answer-input')?.value || '',
    attemptCount: item.attemptCount || 0,
    hintsUsed: item.hintsUsed || 0,
    explanationViewed: Boolean(item.explanationViewed),
    strongSkills,
    weakSkills,
    candidateSkills: [skill, ...prerequisiteSkills].filter(Boolean).map(base => ({ id: base.id, title: base.title }))
  };
}

function startAIConsultation(item) {
  closeMathKeyboard();
  activeAIConsultationId = null;
  openAIStudyAssist(aiLearningContext(item), {
    onCopied: payload => {
      state.aiConsultations ||= [];
      const record = {
        id: crypto.randomUUID?.() || `ai-${Date.now()}`,
        at: new Date().toISOString(),
        problemId: payload.problemId,
        skillId: payload.skillId,
        skillTitle: payload.skillTitle,
        problemText: payload.problemText,
        currentAnswer: payload.currentAnswer,
        attemptCount: payload.attemptCount,
        hintsUsed: payload.hintsUsed,
        explanationViewed: payload.explanationViewed,
        requestType: payload.requestId,
        requestLabel: payload.requestLabel,
        provider: payload.provider,
        providerLabel: payload.providerLabel,
        outcome: null
      };
      state.aiConsultations.push(record);
      activeAIConsultationId = record.id;
      saveState(state);
    },
    onOutcome: outcome => {
      const record = (state.aiConsultations || []).find(entry => entry.id === activeAIConsultationId);
      if (record) {
        record.outcome = outcome;
        record.outcomeAt = new Date().toISOString();
        saveState(state);
      }
      if (outcome === 'still_difficult') {
        item.hintsUsed = Math.max(item.hintsUsed || 0, 1);
      }
    },
    onFeedback: feedback => {
      state.aiFeedbackInsights ||= [];
      state.reviewRecommendations ||= [];
      const feedbackId = crypto.randomUUID?.() || `aif-${Date.now()}`;
      const insight = {
        id: feedbackId,
        at: new Date().toISOString(),
        consultationId: activeAIConsultationId,
        problemId: item.template.id,
        skillId: item.template.skillId,
        ...feedback
      };
      state.aiFeedbackInsights.push(insight);
      if (feedback.recommendedAction !== 'continue') {
        feedback.difficultySkillIds.forEach(skillId => {
          const detail = feedback.misconceptions.find(entry => entry.skillId === skillId);
          const existing = state.reviewRecommendations.find(entry => entry.skillId === skillId && entry.status === 'active');
          const recommendation = {
            id: existing?.id || (crypto.randomUUID?.() || `air-${Date.now()}-${skillId}`),
            skillId,
            source: 'ai_feedback',
            feedbackId,
            note: detail?.note || feedback.summary,
            confidence: detail?.confidence || 0.5,
            status: 'active',
            createdAt: existing?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          if (existing) Object.assign(existing, recommendation);
          else state.reviewRecommendations.push(recommendation);
        });
      }
      const consultation = (state.aiConsultations || []).find(entry => entry.id === activeAIConsultationId);
      if (consultation) consultation.feedbackId = feedbackId;
      saveState(state);
    }
  });
}

const stage1ReviewUnits = [
  { id: 'foundation', order: 1, title: '計算の土台を確認', shortTitle: '計算の土台を3問で確認', description: '分数・割合、正負の数、文字式、分配法則を横断して確認します。', skillIds: ['whole-four-operations', 'fraction-four-operations', 'percentage-basic', 'negative-power', 'like-terms', 'distributive'], kind: 'checkpoint' },
  { id: 'equations', order: 2, title: '方程式をまとめて確認', shortTitle: '方程式を3問で確認', description: '一次方程式、不等式、連立方程式と文章化を確認します。', skillIds: ['linear-basic', 'linear-parentheses', 'linear-fraction', 'inequality-solve', 'simultaneous-basic', 'simultaneous-word'], kind: 'checkpoint' },
  { id: 'entrance-calculation', order: 3, title: '入試計算をまとめて確認', shortTitle: '入試計算を3問で確認', description: '平方根、展開、因数分解、二次方程式を確認します。', skillIds: ['square-root-calc', 'expansion-formula', 'factor-formula', 'quadratic-basic', 'quadratic-formula', 'quadratic-word'], kind: 'checkpoint' },
  { id: 'comprehensive', order: 4, title: '第1段階を通して見直す', shortTitle: '第1段階を通して確認', description: '計算と方程式を単元横断で確認し、第2段階へ進む土台を整えます。', skillIds: ['negative-power', 'distributive', 'linear-fraction', 'simultaneous-basic', 'square-root-calc', 'factor-formula', 'quadratic-basic'], kind: 'comprehensive' }
];
const stage1Unit = id => stage1ReviewUnits.find(unit => unit.id === id);

const stage2ReviewUnits = [
  { id: 'coordinates', order: 1, title: '座標を正確に読む', description: 'xとy、象限、対称、2点の差を確認します。', skillIds: ['coordinate-basic'] },
  { id: 'proportion', order: 2, title: '比例と反比例を見分ける', description: '表・式・グラフと、一定になる量の違いを確認します。', skillIds: ['proportion-basic', 'inverse-proportion'] },
  { id: 'rate', order: 3, title: '変化の割合をつかむ', description: 'xとyの増加量から、傾きへつなげます。', skillIds: ['rate-of-change'] },
  { id: 'linear', order: 4, title: '一次関数を表・式・グラフで結ぶ', description: '傾き、切片、値、変域を一続きで確認します。', skillIds: ['linear-function-basic'] },
  { id: 'lines', order: 5, title: '直線の式と交点', description: '1点・2点・平行条件・2直線の交点を確認します。', skillIds: ['line-equation'] },
  { id: 'linear-word', order: 6, title: '一次関数を文章から作る', description: '料金、水槽、移動で、変わらない量と増え方を見つけます。', skillIds: ['linear-function-word'] },
  { id: 'quadratic', order: 7, title: '関数 y=ax² を読む', description: '放物線、比例定数、変域、変化の割合を確認します。', skillIds: ['quadratic-function-basic'] },
  { id: 'application', order: 8, title: '関数と図形・規則性', description: '交点、面積、n番目の式までを入試基礎として確認します。', skillIds: ['function-geometry', 'patterns-sequences'] }
];
const stage2Unit = id => stage2ReviewUnits.find(unit => unit.id === id);

const stage3ReviewUnits = [
  { id: 'angles-proof', order: 1, title: '角度・合同・証明を確認', shortTitle: '角度・合同・証明を3問で確認', description: '角度、合同条件、証明の根拠、三角形・四角形の性質を横断して確認します。', skillIds: ['angle-basic', 'congruence-basic', 'proof-foundation', 'triangle-quadrilateral'], kind: 'checkpoint' },
  { id: 'similarity-circle-pythagorean', order: 2, title: '相似・円・三平方を確認', shortTitle: '相似・円・三平方を3問で確認', description: '相似比、円周角、接線、三平方、面積・体積のつながりを確認します。', skillIds: ['similarity-basic', 'circle-basic', 'pythagorean-basic', 'area-volume'], kind: 'checkpoint' },
  { id: 'probability-data', order: 3, title: '確率・資料・標本調査を確認', shortTitle: '確率・資料を3問で確認', description: '場合の数、確率、代表値、箱ひげ図、標本調査を横断して確認します。', skillIds: ['counting-basic', 'probability-basic', 'data-summary', 'boxplot-data', 'sampling-basic'], kind: 'checkpoint' },
  { id: 'comprehensive', order: 4, title: '第3段階を通して見直す', shortTitle: '第3段階を通して確認', description: '図形・確率・資料を混ぜて、問題に応じた考え方を選べるか確認します。', skillIds: ['angle-basic', 'proof-foundation', 'similarity-basic', 'circle-basic', 'pythagorean-basic', 'probability-basic', 'boxplot-data', 'sampling-basic'], kind: 'comprehensive' }
];
const stage3Unit = id => stage3ReviewUnits.find(unit => unit.id === id);

// 見直しは、先の教材を予告するのではなく、学習済み範囲を短く確認する導線として扱う。
const hasSeenSkill = skillId => Boolean(masteryFor(state, skillId).lastSeen);
const reviewDone = (stage, unitId) => Boolean(state.reviewProgress?.[stage]?.[unitId]?.completed);

function stage1UnitUnlocked(unit) {
  if (unit.kind === 'comprehensive') {
    return stage1ReviewUnits.filter(item => item.kind === 'checkpoint').every(item => reviewDone('stage1', item.id));
  }
  return unit.skillIds.every(hasSeenSkill);
}

function nextStage1Review() {
  const checkpoints = stage1ReviewUnits.filter(unit => unit.kind === 'checkpoint');
  const pending = checkpoints.find(unit => stage1UnitUnlocked(unit) && !reviewDone('stage1', unit.id));
  if (pending) return pending;
  const comprehensive = stage1Unit('comprehensive');
  if (stage1UnitUnlocked(comprehensive) && !reviewDone('stage1', comprehensive.id)) return comprehensive;
  return null;
}

function stage2ReviewStatus() {
  const coveredUnits = stage2ReviewUnits.filter(unit => unit.skillIds.some(hasSeenSkill));
  return {
    covered: coveredUnits.length,
    total: stage2ReviewUnits.length,
    unlocked: reviewDone('stage1', 'comprehensive') && coveredUnits.length === stage2ReviewUnits.length
  };
}

function stage2ReviewCompleted() {
  return stage2ReviewUnits.every(unit => reviewDone('stage2', unit.id));
}

function stage3UnitUnlocked(unit) {
  if (!stage2ReviewCompleted()) return false;
  if (unit.kind === 'comprehensive') {
    return stage3ReviewUnits.filter(item => item.kind === 'checkpoint').every(item => reviewDone('stage3', item.id));
  }
  return unit.skillIds.every(hasSeenSkill);
}

function nextStage3Review() {
  const checkpoints = stage3ReviewUnits.filter(unit => unit.kind === 'checkpoint');
  const pending = checkpoints.find(unit => stage3UnitUnlocked(unit) && !reviewDone('stage3', unit.id));
  if (pending) return pending;
  const comprehensive = stage3Unit('comprehensive');
  if (stage3UnitUnlocked(comprehensive) && !reviewDone('stage3', comprehensive.id)) return comprehensive;
  return null;
}


const diagnosticAreas = [
  { id: 'calculation', title: '計算と方程式', skillIds: ['negative-power','fraction-four-operations','distributive','linear-fraction','simultaneous-basic','square-root-calc','factor-formula','quadratic-basic'] },
  { id: 'functions', title: '関数', skillIds: ['coordinate-basic','proportion-basic','inverse-proportion','rate-of-change','linear-function-basic','line-equation','quadratic-function-basic','patterns-sequences'] },
  { id: 'word', title: '文章題', skillIds: ['speed-chase','speed-circle','quantity-price','over-shortage','percentage-discount','mixture-basic','simultaneous-word','linear-function-word','quadratic-word'] },
  { id: 'geometry', title: '図形', skillIds: ['angle-basic','congruence-basic','proof-foundation','triangle-quadrilateral','similarity-basic','circle-basic','pythagorean-basic','area-volume'] },
  { id: 'probability-data', title: '確率・資料', skillIds: ['counting-basic','probability-basic','data-summary','boxplot-data','sampling-basic'] }
];

const diagnosticUnlocked = () => reviewDone('stage3', 'comprehensive');

function diagnosticItems() {
  const items = [];
  for (const area of diagnosticAreas) {
    const source = templates.filter(template => area.skillIds.includes(template.skillId) && (template.difficulty || 1) <= 3);
    const bySkill = new Map();
    for (const template of [...source].sort(() => Math.random() - 0.5)) {
      if (!bySkill.has(template.skillId)) bySkill.set(template.skillId, template);
    }
    const candidates = [...bySkill.values()].sort(() => Math.random() - 0.5);
    while (candidates.length < 3 && source.length) candidates.push(source[Math.floor(Math.random() * source.length)]);
    items.push(...candidates.slice(0, 3).map(template => ({ template, problem: generateProblem(template), areaId: area.id })));
  }
  return items;
}

function startDiagnostic() {
  session = { mode: 'diagnostic', items: diagnosticItems(), index: 0, answers: [], startedAt: new Date().toISOString() };
  diagnosticResult = null;
  navigate('/diagnostic');
  renderDiagnostic();
}

function renderDiagnostic() {
  if (!session || session.mode !== 'diagnostic') return startDiagnostic();
  const item = session.items[session.index];
  if (!item) return finishDiagnostic();
  const { template, problem } = item;
  const skill = getSkill(template.skillId);
  const area = diagnosticAreas.find(area => area.id === item.areaId);
  app.innerHTML = `
    <section class="problem-card card diagnostic-card">
      <div class="problem-meta">
        <div><span class="pill">${esc(area?.title || '混合診断')}</span><div class="problem-number">診断 ${num(session.index + 1, 'light')} / ${num(session.items.length, 'light')}</div></div>
        <span class="small-note">回答中は正誤を表示しません</span>
      </div>
      <div class="diagnostic-progress"><div style="width:${Math.round((session.index / session.items.length) * 100)}%"></div></div>
      <div class="problem-text">${problem.prompt}</div>
      <form id="diagnostic-answer-form" class="answer-form">
        ${problem.choices ? `<fieldset class="choice-fieldset"><legend class="answer-label">${problem.choiceMode === 'multiple' ? '当てはまるものをすべて選ぶ' : '最も適切なものを1つ選ぶ'}</legend><div class="answer-choices">${problem.choices.map(choice => `<label class="answer-choice"><input type="${problem.choiceMode === 'multiple' ? 'checkbox' : 'radio'}" name="diagnostic-choice" value="${esc(choice.id)}"><span class="choice-symbol">${esc(choice.id)}</span><span>${esc(choice.label)}</span></label>`).join('')}</div></fieldset>` : `<label class="answer-label" for="diagnostic-answer-input">答えを入力</label><input id="diagnostic-answer-input" class="answer-input math-input" type="text" inputmode="none" autocomplete="off" readonly data-math-input ${mathInputAttrs(problem)} data-math-submit="true" required>`}
        <button class="primary-button" type="submit">${session.index + 1 === session.items.length ? '診断を終える' : '回答して次へ'}</button>
      </form>
      <div id="diagnostic-feedback" aria-live="polite"></div>
      <button id="diagnostic-stop" class="ghost-button wide" type="button">ここで終了する</button>
      <p class="small-note diagnostic-note">紙に途中式を書いて構いません。ヒントと解説は、診断終了後に確認できます。</p>
    </section>`;
  document.querySelector('#diagnostic-answer-form').addEventListener('submit', submitDiagnosticAnswer);
  document.querySelector('#diagnostic-stop').addEventListener('click', () => {
    if (confirm('ここまでの回答で診断を終了しますか？')) finishDiagnostic();
  });
  openMathKeyboard(document.querySelector('#diagnostic-answer-input'));
  typeset();
}

function submitDiagnosticAnswer(event) {
  event.preventDefault();
  const item = session.items[session.index];
  const choiceInputs = [...document.querySelectorAll('input[name="diagnostic-choice"]:checked')];
  const input = choiceInputs.length ? choiceInputs.map(node => node.value).join(',') : document.querySelector('#diagnostic-answer-input')?.value || '';
  if (item.problem.choices && !choiceInputs.length) {
    document.querySelector('#diagnostic-feedback').innerHTML = '<div class="feedback incorrect"><strong>選択肢を選んでください。</strong></div>';
    return;
  }
  session.answers.push({ input, correct: evaluateProblem(item.problem, input), templateId: item.template.id, skillId: item.template.skillId, areaId: item.areaId, title: item.template.title });
  session.index += 1;
  renderDiagnostic();
}

function finishDiagnostic() {
  if (!session || session.mode !== 'diagnostic') return navigate('/home');
  const answeredItems = session.items.slice(0, session.answers.length);
  session.answers.forEach(answer => recordAttempt(state, {
    templateId: answer.templateId, skillId: answer.skillId, input: answer.input,
    correct: answer.correct, hintsUsed: 0, explanationViewed: false,
    attemptNumber: 1, diagnostic: true
  }));
  const areaScores = diagnosticAreas.map(area => {
    const answers = session.answers.filter(answer => answer.areaId === area.id);
    return { id: area.id, title: area.title, correct: answers.filter(answer => answer.correct).length, total: answers.length };
  });
  const wrongCounts = new Map();
  session.answers.filter(answer => !answer.correct).forEach(answer => wrongCounts.set(answer.skillId, (wrongCounts.get(answer.skillId) || 0) + 1));
  const seenSkillIds = [...new Set(session.answers.map(answer => answer.skillId))];
  const priorities = seenSkillIds.sort((a, b) => {
    const wrongDiff = (wrongCounts.get(b) || 0) - (wrongCounts.get(a) || 0);
    return wrongDiff || masteryFor(state, a).score - masteryFor(state, b).score;
  }).slice(0, 3);
  diagnosticResult = {
    id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    at: new Date().toISOString(),
    startedAt: session.startedAt,
    answered: session.answers.length,
    correct: session.answers.filter(answer => answer.correct).length,
    total: session.items.length,
    areaScores,
    prioritySkillIds: priorities,
    answers: session.answers
  };
  state.diagnostics ||= [];
  state.diagnostics.push(diagnosticResult);
  saveState(state);
  session = null;
  navigate('/diagnostic-result');
  renderDiagnosticResult();
}

function renderDiagnosticResult() {
  const result = diagnosticResult || state.diagnostics?.at(-1);
  if (!result) { navigate('/home'); return renderHome(); }
  const percentage = result.answered ? Math.round(result.correct / result.answered * 100) : 0;
  const priorities = result.prioritySkillIds.map(getSkill).filter(Boolean);
  const paperAdvice = priorities.map(skill => `<li><strong>${esc(skill.title)}</strong><span>アプリで基礎を3問確認した後、市販教材の標準問題を3〜5題、途中式を紙に書いて解く</span></li>`).join('');
  app.innerHTML = `
    <section class="hero"><p class="eyebrow">Mixed diagnostic</p><h1>次に戻る場所が、見えてきました。</h1><p class="lead">点数だけでなく、アプリで補修する内容と、紙で練習する内容を分けて確認します。</p></section>
    <section class="card diagnostic-score"><div><span>今回の診断</span><strong>${num(result.correct)} / ${num(result.answered)}</strong><small>自力正解率 ${num(`${percentage}%`, 'light')}</small></div><p>${result.answered < result.total ? `全${num(result.total, 'light')}問のうち、${num(result.answered, 'light')}問まで回答しました。` : '全範囲を単元名なしで混ぜて確認しました。'}</p></section>
    <section class="diagnostic-area-grid">${result.areaScores.map(area => `<article class="card diagnostic-area"><span>${esc(area.title)}</span><strong>${num(area.correct)} / ${num(area.total)}</strong><div class="mastery-track"><div class="mastery-fill" style="width:${area.total ? Math.round(area.correct / area.total * 100) : 0}%"></div></div></article>`).join('')}</section>
    <section class="card priority-card"><span class="pill">次に優先する3つ</span><h2>まず、ここだけ戻りましょう。</h2><div class="priority-list">${priorities.length ? priorities.map((skill, index) => `<article><span class="priority-number">${num(index + 1, 'light')}</span><div><strong>${esc(skill.title)}</strong><small>${esc(skill.subtitle)}</small></div><button class="secondary-button diagnostic-practice" data-skill="${esc(skill.id)}" type="button">3問補修</button></article>`).join('') : '<p>大きな弱点は見つかりませんでした。大問演習へ進めます。</p>'}</div></section>
    <section class="card paper-bridge-card"><span class="pill">紙教材へつなぐ</span><h2>アプリで確認した後は、手で解く。</h2><ul>${paperAdvice || '<li><strong>混合問題</strong><span>市販教材の標準問題や過去問へ進みましょう。</span></li>'}</ul><p class="small-note">証明全文、作図、複雑な途中式は、紙で書く練習を優先します。</p></section>
    <div class="button-row"><button id="diagnostic-again" class="primary-button" type="button">数字を変えて再診断</button><button id="diagnostic-home" class="secondary-button" type="button">ホームへ戻る</button></div>`;
  document.querySelectorAll('.diagnostic-practice').forEach(button => button.addEventListener('click', () => startSession(false, `skill:${button.dataset.skill}`)));
  document.querySelector('#diagnostic-again').addEventListener('click', startDiagnostic);
  document.querySelector('#diagnostic-home').addEventListener('click', () => navigate('/home'));
}


const examSetDefinitions = [
  {
    id: 'quantity-equation',
    title: '方程式と数量',
    description: '同じ設定から、数量整理・式・答えまでを順に解きます。',
    minutes: 12,
    generate() {
      const adult = 900 + Math.floor(Math.random() * 4) * 100;
      const child = 500 + Math.floor(Math.random() * 4) * 100;
      const totalPeople = 18 + Math.floor(Math.random() * 8);
      const adults = 6 + Math.floor(Math.random() * (totalPeople - 11));
      const children = totalPeople - adults;
      const total = adult * adults + child * children;
      return {
        stem: `ある施設の入場料は、大人1人${adult}円、子ども1人${child}円です。大人と子どもが合わせて${totalPeople}人入場し、入場料の合計は${total}円でした。`,
        questions: [
          { id:'q1', label:'(1)', prompt:'大人を x 人とすると、子どもの人数を x を使って表しなさい。', placeholder:`例：${totalPeople}-x`, answer:`${totalPeople}-x`, evaluate:v=>String(v).replace(/\s/g,'').replace(/[－−]/g,'-')===`${totalPeople}-x` },
          { id:'q2', label:'(2)', prompt:'この問題を表す方程式として最も適切なものを選びなさい。', choices:[
            {id:'A',label:`${adult}x + ${child}(${totalPeople}-x) = ${total}`},
            {id:'B',label:`${adult}x + ${child}x = ${total}`},
            {id:'C',label:`${adult}(${totalPeople}-x) + ${child}x = ${total}`},
            {id:'D',label:`${adult}+${child}+x = ${total}`}
          ], answer:'A', evaluate:v=>v==='A' },
          { id:'q3', label:'(3)', prompt:'大人の人数を求めなさい。', suffix:'人', answer:String(adults), evaluate:v=>Number(String(v).replace(/[^0-9.-]/g,''))===adults },
          { id:'q4', label:'(4)', prompt:'子どもの人数を求めなさい。', suffix:'人', answer:String(children), evaluate:v=>Number(String(v).replace(/[^0-9.-]/g,''))===children }
        ],
        explanation:`大人を x 人とすると、子どもは ${totalPeople}-x 人です。したがって ${adult}x+${child}(${totalPeople}-x)=${total}。これを解くと大人は${adults}人、子どもは${children}人です。`
      };
    }
  },
  {
    id: 'linear-function-tank',
    title: '一次関数と水槽',
    description: '表・式・値・2つの直線の交点を一つの設定で解きます。',
    minutes: 15,
    generate() {
      const startA = 20 + Math.floor(Math.random()*4)*5;
      const rateA = 3 + Math.floor(Math.random()*3);
      const meet = 6 + Math.floor(Math.random()*5);
      const rateB = 1 + Math.floor(Math.random()*2);
      const meetY = startA + rateA*meet;
      const startB = meetY - rateB*meet;
      const askX = 4 + Math.floor(Math.random()*4);
      return {
        stem:`水槽Aには最初${startA}Lの水があり、毎分${rateA}Lずつ水を入れます。水槽Bには最初${startB}Lの水があり、毎分${rateB}Lずつ水を入れます。開始からx分後の水量をy Lとします。`,
        questions:[
          {id:'q1',label:'(1)',prompt:`水槽Aの${askX}分後の水量を求めなさい。`,suffix:'L',answer:String(startA+rateA*askX),evaluate:v=>Number(String(v).replace(/[^0-9.-]/g,''))===startA+rateA*askX},
          {id:'q2',label:'(2)',prompt:'水槽Aの水量を表す式を入力しなさい。',placeholder:`例：y=${rateA}x+${startA}`,answer:`y=${rateA}x+${startA}`,evaluate:v=>String(v).replace(/\s/g,'').replace(/[－−]/g,'-')===`y=${rateA}x+${startA}`},
          {id:'q3',label:'(3)',prompt:'水槽Bの水量を表す式を入力しなさい。',answer:`y=${rateB}x+${startB}`,evaluate:v=>String(v).replace(/\s/g,'').replace(/[－−]/g,'-')===`y=${rateB}x+${startB}`},
          {id:'q4',label:'(4)',prompt:'2つの水槽の水量が等しくなるのは開始から何分後ですか。',suffix:'分後',answer:String(meet),evaluate:v=>Number(String(v).replace(/[^0-9.-]/g,''))===meet},
          {id:'q5',label:'(5)',prompt:'そのときの水量を求めなさい。',suffix:'L',answer:String(meetY),evaluate:v=>Number(String(v).replace(/[^0-9.-]/g,''))===meetY}
        ],
        explanation:`Aは y=${rateA}x+${startA}、Bは y=${rateB}x+${startB}。水量が等しいときは2つの式の右辺を等しくし、x=${meet}。代入するとy=${meetY}です。`
      };
    }
  }
];

const examSetsUnlocked = () => (state.diagnostics?.length || 0) > 0;
let activeExamSet = null;

function renderExamSets() {
  if (!examSetsUnlocked()) { navigate('/home'); return renderHome(); }
  const latestById = new Map();
  (state.examSets || []).forEach(r => latestById.set(r.setId, r));
  app.innerHTML = `<section class="hero"><p class="eyebrow">Entrance exam sets</p><h1>一つの設定を、最後まで解く。</h1><p class="lead">小問ごとに部分点を取りながら、大問全体の流れを見る練習です。途中式は紙に書いてください。</p></section>
  <section class="exam-set-grid">${examSetDefinitions.map(def=>{const last=latestById.get(def.id);return `<article class="card exam-set-card"><span class="pill">約${num(def.minutes,'light')}分</span><h2>${esc(def.title)}</h2><p>${esc(def.description)}</p>${last?`<div class="exam-last">前回 ${num(last.correct,'light')} / ${num(last.total,'light')} 小問</div>`:''}<button class="secondary-button exam-start" data-id="${esc(def.id)}" type="button">大問を始める</button></article>`}).join('')}</section>`;
  document.querySelectorAll('.exam-start').forEach(b=>b.addEventListener('click',()=>startExamSet(b.dataset.id)));
}

function startExamSet(id) {
  const definition = examSetDefinitions.find(d=>d.id===id);
  if (!definition) return;
  activeExamSet = { definition, generated: definition.generate(), startedAt:new Date().toISOString() };
  navigate('/exam-set');
  renderExamSet();
}

function renderExamSet() {
  if (!activeExamSet) { navigate('/exam-sets'); return renderExamSets(); }
  const {definition,generated}=activeExamSet;
  app.innerHTML=`<section class="hero compact-hero"><p class="eyebrow">Entrance exam set</p><h1>${esc(definition.title)}</h1><p class="lead">前の小問が分からなくても、解ける小問から進めて構いません。</p></section><section class="card exam-sheet"><div class="exam-stem">${esc(generated.stem)}</div><form id="exam-set-form">${generated.questions.map(q=>`<fieldset class="exam-question"><legend><strong>${esc(q.label)}</strong> ${esc(q.prompt)}</legend>${q.choices?`<div class="answer-choices">${q.choices.map(c=>`<label class="answer-choice"><input type="radio" name="${esc(q.id)}" value="${esc(c.id)}"><span class="choice-symbol">${esc(c.id)}</span><span>${esc(c.label)}</span></label>`).join('')}</div>`:`<div class="exam-input-row"><input class="answer-input math-input" type="text" inputmode="none" name="${esc(q.id)}" autocomplete="off" readonly data-math-input ${mathInputAttrs(q)} placeholder="${esc(q.placeholder||'')}">${q.suffix?`<span>${esc(q.suffix)}</span>`:''}</div>`}</fieldset>`).join('')}<button class="primary-button wide" type="submit">採点する</button></form><button id="exam-cancel" class="ghost-button wide" type="button">大問一覧へ戻る</button></section>`;
  document.querySelector('#exam-set-form').addEventListener('submit',finishExamSet);
  document.querySelector('#exam-cancel').addEventListener('click',()=>{activeExamSet=null;navigate('/exam-sets');renderExamSets();});
  typeset();
}

function finishExamSet(event) {
  event.preventDefault();
  const fd=new FormData(event.currentTarget);
  const {definition,generated,startedAt}=activeExamSet;
  const answers=generated.questions.map(q=>{const input=String(fd.get(q.id)||'').trim();return {id:q.id,label:q.label,prompt:q.prompt,input,answer:q.answer,correct:evaluateProblem(q, input)};});
  const result={id:crypto.randomUUID?.()||String(Date.now()),setId:definition.id,title:definition.title,at:new Date().toISOString(),startedAt,correct:answers.filter(a=>a.correct).length,total:answers.length,answers};
  state.examSets ||= []; state.examSets.push(result); saveState(state);
  app.innerHTML=`<section class="hero"><p class="eyebrow">Set result</p><h1>大問の中で、取れた小問を確認。</h1><p class="lead">完答できなくても、前半の小問を確実に取ることが入試得点につながります。</p></section><section class="card exam-result-summary"><span>${esc(definition.title)}</span><strong>${num(result.correct)} / ${num(result.total)}</strong></section><section class="card exam-result-list">${answers.map(a=>`<article class="${a.correct?'correct':'incorrect'}"><div><strong>${esc(a.label)} ${esc(a.prompt)}</strong><span>${a.correct?'正解':'要確認'}</span></div>${a.correct?'':`<p>正答：${esc(a.answer)}　あなたの答え：${esc(a.input||'未回答')}</p>`}</article>`).join('')}</section><section class="card explanation-card"><span class="pill">解き方の流れ</span><p>${esc(generated.explanation)}</p></section><div class="button-row"><button id="exam-retry" class="primary-button" type="button">数字を変えて再挑戦</button><button id="exam-list" class="secondary-button" type="button">大問一覧へ</button></div>`;
  document.querySelector('#exam-retry').addEventListener('click',()=>startExamSet(definition.id));
  document.querySelector('#exam-list').addEventListener('click',()=>{activeExamSet=null;navigate('/exam-sets');renderExamSets();});
  typeset();
}

function renderPaperTasks() {
  state.paperTasks ||= [];
  const tasks=[...state.paperTasks].sort((a,b)=>(a.done===b.done?new Date(b.createdAt)-new Date(a.createdAt):a.done-b.done));
  app.innerHTML=`<section class="hero"><p class="eyebrow">Paper practice</p><h1>アプリの後は、紙で書いて解く。</h1><p class="lead">市販教材・過去問の範囲と感触を記録します。教材名やページは自由に入力できます。</p></section><section class="card paper-task-form-card"><form id="paper-task-form" class="paper-task-form"><label>教材名<input name="material" required placeholder="例：学校の問題集"></label><label>単元・ページ<input name="range" required placeholder="例：相似 p.42〜45"></label><label>目安<select name="count"><option value="3">3題</option><option value="5" selected>5題</option><option value="10">10題</option><option value="1">大問1題</option></select></label><button class="primary-button" type="submit">紙教材タスクを追加</button></form></section><section class="card"><div class="section-head"><h2>紙で取り組むこと</h2><span class="small-note">${num(tasks.filter(t=>!t.done).length,'light')}件 未完了</span></div>${tasks.length?`<div class="paper-task-list">${tasks.map(t=>`<article class="paper-task ${t.done?'done':''}"><label><input class="paper-task-toggle" data-id="${esc(t.id)}" type="checkbox" ${t.done?'checked':''}><span><strong>${esc(t.material)}</strong><small>${esc(t.range)}・${esc(t.count)}題</small></span></label><div class="paper-task-actions"><button class="task-feel ${t.feeling==='ok'?'active':''}" data-id="${esc(t.id)}" data-feel="ok" type="button">できた</button><button class="task-feel ${t.feeling==='hard'?'active':''}" data-id="${esc(t.id)}" data-feel="hard" type="button">難しかった</button><button class="task-delete" data-id="${esc(t.id)}" type="button">削除</button></div></article>`).join('')}</div>`:'<div class="empty">診断結果や市販教材から、紙で解く課題を追加しましょう。</div>'}</section>`;
  document.querySelector('#paper-task-form').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget);state.paperTasks.push({id:crypto.randomUUID?.()||String(Date.now()),material:String(fd.get('material')),range:String(fd.get('range')),count:String(fd.get('count')),done:false,feeling:null,createdAt:new Date().toISOString()});saveState(state);renderPaperTasks();});
  document.querySelectorAll('.paper-task-toggle').forEach(el=>el.addEventListener('change',()=>{const t=state.paperTasks.find(x=>x.id===el.dataset.id);if(t){t.done=el.checked;t.completedAt=el.checked?new Date().toISOString():null;saveState(state);renderPaperTasks();}}));
  document.querySelectorAll('.task-feel').forEach(el=>el.addEventListener('click',()=>{const t=state.paperTasks.find(x=>x.id===el.dataset.id);if(t){t.feeling=el.dataset.feel;saveState(state);renderPaperTasks();}}));
  document.querySelectorAll('.task-delete').forEach(el=>el.addEventListener('click',()=>{state.paperTasks=state.paperTasks.filter(x=>x.id!==el.dataset.id);saveState(state);renderPaperTasks();}));
}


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
        <h1>目標の日を、ひとつだけ。</h1>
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
  const stage1Review = nextStage1Review();
  const reviewStatus = stage2ReviewStatus();
  const stage3Review = nextStage3Review();
  const currentReviewCard = stage1Review ? `
    <section class="card word-entry-card review-entry-card"><div><span class="pill">今の範囲を確認</span><h2>${esc(stage1Review.shortTitle)}</h2><p class="lead">${esc(stage1Review.description)} 約5分、まずは3問です。</p></div><button id="stage1-review-button" class="secondary-button" type="button">確認する</button></section>` : reviewStatus.unlocked && !stage2ReviewCompleted() ? `
    <section class="card word-entry-card review-entry-card"><div><span class="pill">今の範囲を確認</span><h2>第2段階を通して見直す</h2><p class="lead">一度取り組んだ表・式・グラフを、座標から規則性まで順番につなぎ直します。</p></div><button id="stage2-review-button" class="secondary-button" type="button">確認する</button></section>` : stage3Review ? `
    <section class="card word-entry-card review-entry-card"><div><span class="pill">今の範囲を確認</span><h2>${esc(stage3Review.shortTitle)}</h2><p class="lead">${esc(stage3Review.description)} 約5分、まずは3問です。</p></div><button id="stage3-review-button" class="secondary-button" type="button">確認する</button></section>` : '';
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
    </section>
    ${currentReviewCard}
    ${diagnosticUnlocked() && !currentReviewCard ? `<section class="card word-entry-card diagnostic-entry-card"><div><span class="pill">全範囲混合診断</span><h2>15分で、次に戻る場所を見つける</h2><p class="lead">単元名を表示せず、計算・関数・文章題・図形・確率資料を3問ずつ確認します。</p></div><button id="diagnostic-entry-button" class="secondary-button" type="button">混合診断を始める</button></section>` : ''}
    ${examSetsUnlocked() && !currentReviewCard ? `<section class="card word-entry-card exam-entry-card"><div><span class="pill">入試大問セット</span><h2>一つの設定を、最後まで解く</h2><p class="lead">方程式と一次関数の大問を、小問ごとに部分点を意識して練習します。</p></div><button id="exam-entry-button" class="secondary-button" type="button">大問セットを見る</button></section><section class="card word-entry-card paper-entry-card"><div><span class="pill">紙教材へつなぐ</span><h2>市販教材で解く範囲を記録</h2><p class="lead">証明全文・作図・複雑な途中式は、紙で書く練習へ移します。</p></div><button id="paper-entry-button" class="secondary-button" type="button">紙教材の記録</button></section>` : ''}
    <section class="card word-entry-card"><div><span class="pill">文章題トレーニング</span><h2>長い問題文を、小さくほどく</h2><p class="lead">速さや関数、図形に加え、証明・確率・資料の長い条件を小さく整理して練習します。</p></div><button id="word-entry-button" class="secondary-button" type="button">文章題セットを見る</button></section>`;
  document.querySelector('#start-session').addEventListener('click', () => startSession(false));
  document.querySelector('#stage1-review-button')?.addEventListener('click', () => startSession(false, `review1:${stage1Review.id}`));
  document.querySelector('#stage2-review-button')?.addEventListener('click', () => navigate('/stage2-review'));
  document.querySelector('#stage3-review-button')?.addEventListener('click', () => startSession(false, `review3:${stage3Review.id}`));
  document.querySelector('#diagnostic-entry-button')?.addEventListener('click', startDiagnostic);
  document.querySelector('#exam-entry-button')?.addEventListener('click', () => navigate('/exam-sets'));
  document.querySelector('#paper-entry-button')?.addEventListener('click', () => navigate('/paper-tasks'));
  document.querySelector('#word-entry-button').addEventListener('click', () => navigate('/word-problems'));
  document.querySelector('#set-date-link')?.addEventListener('click', () => navigate('/settings'));
}

function makeItemsFromTemplates(source, count = 3) {
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  const chosen = [];
  while (chosen.length < count && shuffled.length) chosen.push(shuffled.shift());
  while (chosen.length < count && source.length) chosen.push(source[Math.floor(Math.random() * source.length)]);
  return chosen.map(template => ({ template, problem: generateProblem(template) }));
}

function reviewItems(unit) {
  const source = templates
    .filter(template => unit.skillIds.includes(template.skillId))
    .sort((a, b) => (a.difficulty || 1) - (b.difficulty || 1));
  const selected = [];
  for (const skillId of unit.skillIds) {
    const candidates = source.filter(template => template.skillId === skillId);
    if (candidates.length) selected.push(candidates[Math.min(selected.length, candidates.length - 1)]);
  }
  for (const template of source) {
    if (selected.length >= 3) break;
    if (!selected.some(item => item.id === template.id)) selected.push(template);
  }
  return makeItemsFromTemplates(selected.length ? selected : source, 3);
}

function startSession(continueExisting = false, mode = 'daily') {
  if (!continueExisting || !session || session.mode !== mode) {
    session = { mode, items: [], index: 0, results: [], chunkStart: 0, recordedChunks: 0 };
  }
  session.chunkStart = session.items.length;
  const reviewStage = mode.startsWith('review1:') ? 'stage1' : mode.startsWith('review2:') ? 'stage2' : mode.startsWith('review3:') ? 'stage3' : null;
  const reviewUnit = reviewStage === 'stage1' ? stage1Unit(mode.slice(8)) : reviewStage === 'stage2' ? stage2Unit(mode.slice(8)) : reviewStage === 'stage3' ? stage3Unit(mode.slice(8)) : null;
  session.reviewUnit = reviewUnit || session.reviewUnit || null;
  session.reviewStage = reviewStage || session.reviewStage || null;
  const nextItems = reviewUnit
    ? reviewItems(reviewUnit)
    : mode.startsWith('skill:')
      ? makeItemsFromTemplates(templates.filter(template => template.skillId === mode.slice(6)), 3)
      : mode.endsWith('-word')
        ? makeItemsFromTemplates(templates.filter(template => template.pack === mode), 3)
        : chooseSession(state, 3);
  session.items.push(...nextItems);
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
        ${problem.choices ? `<fieldset class="choice-fieldset"><legend class="answer-label">${problem.choiceMode === 'multiple' ? '当てはまるものをすべて選ぶ' : '最も適切なものを1つ選ぶ'}</legend><div class="answer-choices">${problem.choices.map(choice => `<label class="answer-choice"><input type="${problem.choiceMode === 'multiple' ? 'checkbox' : 'radio'}" name="answer-choice" value="${esc(choice.id)}"><span class="choice-symbol">${esc(choice.id)}</span><span>${esc(choice.label)}</span></label>`).join('')}</div></fieldset>` : `<label class="answer-label" for="answer-input">答えを入力</label><input id="answer-input" class="answer-input math-input" type="text" inputmode="none" autocomplete="off" readonly data-math-input ${mathInputAttrs(problem)} data-math-submit="true" aria-describedby="feedback" required>`}
        <button class="primary-button" type="submit">答える</button>
      </form>
      <div id="feedback" aria-live="polite"></div>
      <div class="button-row">
        ${problem.breakdown ? '<button id="breakdown-button" class="secondary-button" type="button">問題を小さくほどく</button>' : '<button id="hint-button" class="secondary-button" type="button">最初の一手を見る</button>'}
        <button id="explanation-button" class="ghost-button" type="button">解説を見る</button>
        <button id="ai-consult-button" class="ai-consult-button" type="button"><span aria-hidden="true">AI</span> AIに相談する</button>
      </div>
      <div id="support-area"></div>
    </section>`;
  document.querySelector('#answer-form').addEventListener('submit', event => checkAnswer(event, item));
  document.querySelector('#hint-button')?.addEventListener('click', () => showHint(item));
  document.querySelector('#breakdown-button')?.addEventListener('click', () => startBreakdown(item));
  document.querySelector('#explanation-button').addEventListener('click', () => showExplanation(item));
  document.querySelector('#ai-consult-button').addEventListener('click', () => startAIConsultation(item));
  openMathKeyboard(document.querySelector('#answer-input'));
  typeset();
}

function checkAnswer(event, item) {
  event.preventDefault();
  const choiceInputs = [...document.querySelectorAll('input[name="answer-choice"]:checked')];
  const input = choiceInputs.length ? choiceInputs.map(input => input.value).join(',') : document.querySelector('#answer-input')?.value || '';
  if (item.problem.choices && !choiceInputs.length) {
    document.querySelector('#feedback').innerHTML = '<div class="feedback incorrect"><strong>選択肢を選んでください。</strong></div>';
    return;
  }
  const correct = evaluateProblem(item.problem, input);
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
    const skill = getSkill(item.template.skillId);
    const prerequisites = (skill?.prerequisites || []).map(getSkill).filter(Boolean);
    const foundation = prerequisites.length
      ? `<div class="foundation-note"><span>この問題を支える基礎</span><div class="foundation-actions">${prerequisites.map(base => {
          const hasMaterial = templates.some(template => template.skillId === base.id);
          return hasMaterial ? `<button class="foundation-button" type="button" data-skill="${esc(base.id)}">${esc(base.title)}を3問練習</button>` : `<strong>${esc(base.title)}</strong>`;
        }).join('')}</div></div>`
      : '';
    feedback.innerHTML = `<div class="feedback incorrect"><strong>まだ大丈夫。どこで迷ったかを一つずつ確認しよう。</strong><br>${esc(item.problem.commonMistake)}${foundation}</div>`;
    feedback.querySelectorAll('.foundation-button').forEach(button => button.addEventListener('click', () => startSession(false, `skill:${button.dataset.skill}`)));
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

function startBreakdown(item) {
  item.breakdownIndex = 0;
  item.hintsUsed = Math.max(item.hintsUsed, 1);
  renderBreakdownStep(item);
}

function renderBreakdownStep(item) {
  const step = item.problem.breakdown[item.breakdownIndex];
  const progress = `${item.breakdownIndex + 1} / ${item.problem.breakdown.length}`;
  const control = step.options
    ? `<div class="breakdown-options">${step.options.map(option => `<button class="choice-button" type="button" data-value="${esc(option)}">${esc(option)}</button>`).join('')}</div>`
    : `<form id="breakdown-form" class="mini-answer-form"><input id="breakdown-input" class="answer-input compact math-input" type="text" inputmode="none" autocomplete="off" readonly data-math-input ${mathInputAttrs(step)} data-math-submit="true" required><button class="primary-button" type="submit">確認する</button></form>`;
  document.querySelector('#support-area').innerHTML = `<div class="breakdown-panel"><div class="breakdown-head"><h3>問題を小さくほどく</h3><span>${num(progress, 'light')}</span></div><p class="breakdown-question">${esc(step.question)}</p>${control}<div id="breakdown-feedback" aria-live="polite"></div></div>`;
  document.querySelectorAll('.choice-button').forEach(button => button.addEventListener('click', () => checkBreakdown(item, button.dataset.value)));
  document.querySelector('#breakdown-form')?.addEventListener('submit', event => { event.preventDefault(); checkBreakdown(item, document.querySelector('#breakdown-input').value); });
  typeset();
}

function checkBreakdown(item, value) {
  const step = item.problem.breakdown[item.breakdownIndex];
  const correct = String(value).trim().replace(/[，,]/g, '') === String(step.answer).trim().replace(/[，,]/g, '');
  const feedback = document.querySelector('#breakdown-feedback');
  if (!correct) {
    feedback.innerHTML = '<div class="mini-feedback incorrect">もう一度、問題文の数字と聞かれていることを見てみよう。</div>';
    return;
  }
  const last = item.breakdownIndex === item.problem.breakdown.length - 1;
  feedback.innerHTML = `<div class="mini-feedback correct"><strong>ここまで正解。</strong><br>${esc(step.explanation)}<button id="breakdown-next" class="ghost-button" type="button">${last ? '元の問題に戻る' : '次の小さな問いへ'}</button></div>`;
  document.querySelector('#breakdown-next').addEventListener('click', () => {
    if (last) document.querySelector('#support-area').innerHTML = '<div class="hint-panel"><h3>式の骨組みができました</h3><p>上の答え欄に、元の問題の答えを入力してみよう。</p></div>';
    else { item.breakdownIndex += 1; renderBreakdownStep(item); }
  });
}

function showExplanation(item) {
  item.explanationViewed = true;
  document.querySelector('#support-area').innerHTML = `<div class="explanation"><h3>一行ずつ確認</h3><ol class="step-list">${item.problem.explanation.map(step => `<li>${step}</li>`).join('')}</ol><div class="answer">答え：${item.problem.answer}${item.problem.unit || ''}</div><p class="small-note">答えを見た問題は、今回だけでは定着扱いになりません。数字を変えた類題で確認します。</p></div>`;
  typeset();
}

function renderSessionEnd() {
  const chunkResults = session.results.slice(session.recordedChunks * 3);
  const correct = chunkResults.filter(r => r.correct).length;
  const independent = chunkResults.filter(r => r.correct && r.hintsUsed === 0 && !r.explanationViewed).length;
  finishSession(state, { total: 3, correct, independent, mode: session.mode });
  if (session.reviewUnit) {
    const reviewStage = session.reviewStage || 'stage2';
    state.reviewProgress ||= { stage1: {}, stage2: {}, stage3: {} };
    state.reviewProgress[reviewStage] ||= {};
    const previous = state.reviewProgress[reviewStage][session.reviewUnit.id] || {};
    state.reviewProgress[reviewStage][session.reviewUnit.id] = {
      completed: true,
      independent: Math.max(previous.independent || 0, independent),
      correct: Math.max(previous.correct || 0, correct),
      lastCompletedAt: new Date().toISOString()
    };
  }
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
      <div class="button-row"><button id="continue-button" class="primary-button">${session.reviewUnit ? '同じ範囲をもう3問' : `あと${num(3)}問続ける`}</button><button id="finish-button" class="secondary-button">${session.reviewUnit ? '見直しへ戻る' : '今日はここまで'}</button></div>
    </section>`;
  document.querySelector('#continue-button').addEventListener('click', () => startSession(true, session.mode || 'daily'));
  document.querySelector('#finish-button').addEventListener('click', () => { const reviewStage = session?.reviewStage; session = null; navigate(reviewStage === 'stage1' ? '/stage1-review' : reviewStage === 'stage2' ? '/stage2-review' : reviewStage === 'stage3' ? '/stage3-review' : '/home'); });
}


function renderStage1Review() {
  state.reviewProgress ||= { stage1: {}, stage2: {}, stage3: {} };
  state.reviewProgress.stage1 ||= {};
  const completed = stage1ReviewUnits.filter(unit => reviewDone('stage1', unit.id)).length;
  app.innerHTML = `
    <section class="hero"><p class="eyebrow">Stage 1 review</p><h1>計算と方程式を、短く確かめる。</h1><p class="lead">今まで取り組んだ範囲だけを3問ずつ確認します。先の確認は、必要な学習が済むまで表示しません。</p></section>
    <section class="roadmap-overview card review-summary"><strong>第1段階の確認</strong><div><span>${num(completed, 'light')} / ${num(stage1ReviewUnits.length, 'light')} 単位</span><b>→</b><span>基礎計算から二次方程式まで</span></div><p>自力で解けなかった内容は、日々の出題と基礎補修へ戻されます。</p></section>
    <section class="review-unit-list">${stage1ReviewUnits.filter(unit => stage1UnitUnlocked(unit) || reviewDone('stage1', unit.id)).map(unit => {
      const progress = state.reviewProgress.stage1[unit.id];
      const status = progress?.completed ? (progress.independent === 3 ? '確認済み' : `練習中・自力 ${progress.independent}/3`) : '確認できます';
      return `<article class="card review-unit-card ${progress?.completed ? 'completed' : ''}"><div class="review-unit-number">${num(String(unit.order).padStart(2,'0'), 'light')}</div><div><span class="pill ${progress?.independent === 3 ? 'success' : progress?.completed ? 'warning' : ''}">${status}</span><h2>${esc(unit.title)}</h2><p>${esc(unit.description)}</p><div class="review-skill-tags">${unit.skillIds.map(id => `<span>${esc(getSkill(id)?.title || id)}</span>`).join('')}</div></div><button class="secondary-button review1-start-button" type="button" data-unit="${esc(unit.id)}">${progress?.completed ? 'もう一度確認' : '3問で確認'}</button></article>`;
    }).join('')}</section>`;
  document.querySelectorAll('.review1-start-button').forEach(button => button.addEventListener('click', () => startSession(false, `review1:${button.dataset.unit}`)));
}

function renderStage2Review() {
  state.reviewProgress ||= { stage2: {} };
  state.reviewProgress.stage2 ||= {};
  const completed = stage2ReviewUnits.filter(unit => state.reviewProgress.stage2[unit.id]?.completed).length;
  app.innerHTML = `
    <section class="hero"><p class="eyebrow">Stage 2 review</p><h1>第2段階を、最初からつなぎ直す。</h1><p class="lead">各単元を3問ずつ確認します。自力で解けなかった範囲は、終了後も弱点として残り、日々の出題へ戻されます。</p></section>
    <section class="roadmap-overview card review-summary"><strong>通し見直しの進捗</strong><div><span>${num(completed, 'light')} / ${num(stage2ReviewUnits.length, 'light')} 単位</span><b>→</b><span>座標から規則性まで</span></div><p>一度終えた単位も、数字を変えて何度でも確認できます。</p></section>
    <section class="review-unit-list">${stage2ReviewUnits.map(unit => {
      const progress = state.reviewProgress.stage2[unit.id];
      const status = progress?.completed ? `確認済み・自力 ${progress.independent}/3` : '未確認';
      return `<article class="card review-unit-card ${progress?.completed ? 'completed' : ''}"><div class="review-unit-number">${num(String(unit.order).padStart(2,'0'), 'light')}</div><div><span class="pill ${progress?.completed ? 'success' : ''}">${status}</span><h2>${esc(unit.title)}</h2><p>${esc(unit.description)}</p><div class="review-skill-tags">${unit.skillIds.map(id => `<span>${esc(getSkill(id)?.title || id)}</span>`).join('')}</div></div><button class="secondary-button review-start-button" type="button" data-unit="${esc(unit.id)}">${progress?.completed ? 'もう一度確認' : '3問で確認'}</button></article>`;
    }).join('')}</section>`;
  document.querySelectorAll('.review-start-button').forEach(button => button.addEventListener('click', () => startSession(false, `review2:${button.dataset.unit}`)));
}

function renderStage3Review() {
  state.reviewProgress ||= { stage1: {}, stage2: {}, stage3: {} };
  state.reviewProgress.stage3 ||= {};
  const visibleUnits = stage3ReviewUnits.filter(unit => stage3UnitUnlocked(unit) || reviewDone('stage3', unit.id));
  const completed = stage3ReviewUnits.filter(unit => reviewDone('stage3', unit.id)).length;
  app.innerHTML = `
    <section class="hero"><p class="eyebrow">Stage 3 review</p><h1>図形・確率・資料を、短く確かめる。</h1><p class="lead">今まで取り組んだ範囲だけを3問ずつ確認します。未到達の確認は、必要な学習が済むまで表示しません。</p></section>
    <section class="roadmap-overview card review-summary"><strong>第3段階の確認</strong><div><span>${num(completed, 'light')} / ${num(stage3ReviewUnits.length, 'light')} 単位</span><b>→</b><span>角度・証明から標本調査まで</span></div><p>自力で解けなかった内容は、日々の出題と基礎補修へ戻されます。</p></section>
    <section class="review-unit-list">${visibleUnits.map(unit => {
      const progress = state.reviewProgress.stage3[unit.id];
      const status = progress?.completed ? (progress.independent === 3 ? '確認済み' : `練習中・自力 ${progress.independent}/3`) : '確認できます';
      return `<article class="card review-unit-card ${progress?.completed ? 'completed' : ''}"><div class="review-unit-number">${num(String(unit.order).padStart(2,'0'), 'light')}</div><div><span class="pill ${progress?.independent === 3 ? 'success' : progress?.completed ? 'warning' : ''}">${status}</span><h2>${esc(unit.title)}</h2><p>${esc(unit.description)}</p><div class="review-skill-tags">${unit.skillIds.map(id => `<span>${esc(getSkill(id)?.title || id)}</span>`).join('')}</div></div><button class="secondary-button review3-start-button" type="button" data-unit="${esc(unit.id)}">${progress?.completed ? 'もう一度確認' : '3問で確認'}</button></article>`;
    }).join('')}</section>`;
  document.querySelectorAll('.review3-start-button').forEach(button => button.addEventListener('click', () => startSession(false, `review3:${button.dataset.unit}`)));
}

function renderWordProblems() {
  const packs = [
    {
      id: 'speed-word',
      label: '速さの文章題',
      title: '進む・追いつく・出会うを図にする',
      description: '距離・速さ・時間、追いつき、向かい合う出会い、池の周回を扱います。'
    },
    {
      id: 'quantity-word',
      label: '数量と方程式',
      title: '個数・過不足・数の関係を式にする',
      description: '代金、過不足、連続する整数、年齢、平均、2桁の整数を扱います。'
    },
    {
      id: 'percentage-word',
      label: '割合と食塩水',
      title: '何を100%とするかを見抜く',
      description: '割引、増減、比の配分、食塩の量と混合を扱います。'
    },
    {
      id: 'relation-word',
      label: '比例・反比例の文章題',
      title: '何倍になるか、積が一定かを見抜く',
      description: '材料の分量、人数と日数、歯車の回転を扱います。'
    },
    {
      id: 'function-word',
      label: '一次関数の文章題',
      title: '変わらない量と、増え方を見つける',
      description: '基本料金、水槽、移動、ろうそく、温度の変化を扱います。'
    },
    {
      id: 'quadratic-word',
      label: '二次関数の文章題',
      title: '長さの変化を、面積の変化へつなぐ',
      description: '面積や移動距離が時間・長さの2乗で変化する問題を扱います。'
    }
,
    {
      id: 'similarity-word',
      label: '相似の文章問題',
      title: '対応する長さと倍率を見つける',
      description: '影、縮尺、川幅を、相似な図形の対応関係へ整理します。'
    },
    {
      id: 'circle-word',
      label: '円の文章問題',
      title: '弧・直径・接線の条件を見抜く',
      description: '直径に対する円周角、内接四角形、同じ点から引いた接線を扱います。'
    },
    {
      id: 'pythagorean-word',
      label: '三平方の文章問題',
      title: '立体や実生活の中に直角三角形を見つける',
      description: 'はしご、直方体の対角線、展開図上の最短距離を扱います。'
    }
    ,{
      id: 'proof-word',
      label: '証明を読み解く',
      title: '必要な条件・不足・誤りを見つける',
      description: '合同に必要な条件、証明の不足、平行四辺形になる条件を扱います。'
    },
    {
      id: 'probability-word',
      label: '確率の複合問題',
      title: '全体を整理し、数え漏れを防ぐ',
      description: '戻さずに引く、少なくとも1回、カードの並べ方を扱います。'
    },
    {
      id: 'data-word',
      label: '資料と調査を読み解く',
      title: '図表から言えることだけを選ぶ',
      description: '箱ひげ図の主張、誤解を招くグラフ、偏った標本を扱います。'
    }
  ];
  app.innerHTML = `<section class="hero"><p class="eyebrow">Word problem training</p><h1>長い文章を、小さな問いにほどく。</h1><p class="lead">文章を一度に理解しなくても大丈夫です。「何を求めるか」「どの量が同じか」「足すのか引くのか」を順番に見つけます。</p></section>
    <section class="word-pack-list">${packs.map(pack => {
      const packTemplates = templates.filter(template => template.pack === pack.id);
      return `<article class="card word-pack-card"><div class="status-row"><span class="pill">${esc(pack.label)}</span><span class="small-note">全${num(packTemplates.length, 'light')}パターン</span></div><h2>${esc(pack.title)}</h2><p class="lead">${esc(pack.description)}</p><div class="pattern-grid">${packTemplates.map(t => `<div class="pattern-chip">${esc(t.title)}</div>`).join('')}</div><button class="primary-button wide start-word-pack" data-pack="${esc(pack.id)}" type="button">このセットを${num(3)}問やってみる</button></article>`;
    }).join('')}</section>`;
  document.querySelectorAll('.start-word-pack').forEach(button => {
    button.addEventListener('click', () => startSession(false, button.dataset.pack));
  });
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
  const stageSections = roadmapStages.map(stage => {
    const stageSkills = skills.filter(skill => skill.stage === stage.id);
    const domains = [...new Set(stageSkills.map(skill => skill.domain))];
    const availableCount = stageSkills.filter(skill => skill.status === 'available').length;
    return `<section class="roadmap-stage">
      <div class="roadmap-stage-head"><div><p class="eyebrow">Learning stage ${num(stage.order, 'light')}</p><h2>${esc(stage.title)}</h2><p>${esc(stage.description)}</p></div><span class="small-note">実装済み ${num(availableCount, 'light')} / ${num(stageSkills.length, 'light')}技能</span></div>
      ${domains.map(domain => `<div class="roadmap-domain"><h3>${esc(domain)}</h3><div class="skill-list">${stageSkills.filter(skill => skill.domain === domain).map(skill => {
        const mastery = masteryFor(state, skill.id);
        const available = skill.status === 'available';
        const unlocked = available && isUnlocked(state, skill);
        const label = !available ? '教材準備中' : !unlocked ? '前提を練習中' : mastery.score >= 70 ? '日を空けても解ける' : mastery.score >= 35 ? '一人で解ける練習中' : mastery.score > 0 ? '解説を見れば解ける' : 'これから';
        const prereqs = skill.prerequisites.map(getSkill).filter(Boolean);
        const dependents = skills.filter(candidate => candidate.status === 'available' && candidate.prerequisites.includes(skill.id)).slice(0, 3);
        return `<article class="skill-card ${available ? '' : 'planned'} ${available && !unlocked ? 'locked' : ''}"><div class="skill-head"><div><div class="skill-title">${esc(skill.title)}</div><div class="skill-subtitle">${esc(skill.subtitle)}</div></div><span class="pill ${mastery.score >= 70 ? 'success' : mastery.score > 0 ? 'warning' : ''}">${label}</span></div>${available ? `<div class="mastery-track"><div class="mastery-fill" style="width:${mastery.score}%"></div></div>` : ''}<p class="small-note">${available ? `定着度 ${num(mastery.score, 'light')} / ${num(100, 'light')}` : '今後、基礎問題と診断問題を追加します'}${prereqs.length ? ` ・ 前提：${prereqs.map(base => esc(base.title)).join('、')}` : ''}</p>${dependents.length ? `<div class="supports-row"><span>この先につながる</span>${dependents.map(next => `<em>${esc(next.title)}</em>`).join('')}</div>` : ''}${available && templates.some(template => template.skillId === skill.id) ? `<button class="skill-practice-button secondary-button" type="button" data-skill="${esc(skill.id)}">この基礎を${num(3, 'light')}問練習</button>` : ''}</article>`;
      }).join('')}</div></div>`).join('')}
    </section>`;
  }).join('');
  app.innerHTML = `<section class="hero"><p class="eyebrow">Learning map</p><h1>応用問題から、戻るべき基礎が分かる。</h1><p class="lead">学校の単元名だけでなく、問題を解くために必要な小さな技能へ分解しました。薄いカードは今後追加する教材で、既存問題も同じ技能マップへ接続されています。</p></section><section class="roadmap-overview card"><strong>学習エンジンの考え方</strong><div><span>基礎技能</span><b>→</b><span>計算・式</span><b>→</b><span>文章題・関数・証明</span></div><p>応用問題で間違えたときは、直接の答えだけでなく、その問題を支える基礎技能を示します。</p></section>${stageSections}`;
  document.querySelectorAll('.skill-practice-button').forEach(button => button.addEventListener('click', () => startSession(false, `skill:${button.dataset.skill}`)));
}


function renderHistory() {
  const rows = [...state.attempts].reverse().slice(0, 50);
  const consultations = [...(state.aiConsultations || [])].reverse().slice(0, 20);
  const aiInsights = [...(state.aiFeedbackInsights || [])].reverse().slice(0, 20);
  app.innerHTML = `<section class="hero"><p class="eyebrow">Study record</p><h1>できなかった記録も、次の出題に使います。</h1><p class="lead">間違いもAIへの相談も、戻る場所を見つけるための情報です。</p></section><section class="card"><div class="section-head"><h2>最近の回答</h2><span class="small-note">最新${num(50, 'light')}件</span></div>${rows.length ? `<div class="history-list">${rows.map(row => `<div class="history-row"><span class="history-date">${new Date(row.at).toLocaleDateString('ja-JP')}</span><span>${esc(getSkill(row.skillId)?.title || row.skillId)}</span><span class="result-mark ${row.correct ? 'ok' : 'ng'}">${row.correct ? (row.hintsUsed === 0 && !row.explanationViewed ? '自力正解' : '正解') : '不正解'}</span></div>`).join('')}</div>` : '<div class="empty">まだ学習記録はありません。</div>'}</section><section class="card ai-history-card"><div class="section-head"><h2>AIへの相談</h2><span class="small-note">最新${num(20, 'light')}件</span></div>${consultations.length ? `<div class="ai-history-list">${consultations.map(row => `<article><div><span class="history-date">${new Date(row.at).toLocaleDateString('ja-JP')}</span><strong>${esc(row.skillTitle || getSkill(row.skillId)?.title || row.skillId)}</strong></div><p>${esc(row.requestLabel)}・${esc(row.providerLabel || 'チャットAI')}</p><span class="result-mark ${row.outcome === 'understood' ? 'ok' : row.outcome === 'still_difficult' ? 'ng' : ''}">${row.outcome === 'understood' ? '理解できた' : row.outcome === 'still_difficult' ? 'まだ難しい' : '結果未入力'}</span></article>`).join('')}</div>` : '<div class="empty">AIへの相談記録はまだありません。</div>'}</section><section class="card ai-insight-card"><div class="section-head"><h2>AIから戻した学習の見立て</h2><span class="small-note">復習候補として利用</span></div>${aiInsights.length ? `<div class="ai-insight-list">${aiInsights.map(row => `<article><div><span class="history-date">${new Date(row.at).toLocaleDateString('ja-JP')}</span><strong>${esc(getSkill(row.skillId)?.title || row.skillId)}</strong></div><p>${esc(row.summary)}</p><div class="ai-insight-tags">${row.difficultySkillIds.map(id => `<span>${esc(getSkill(id)?.title || id)}</span>`).join('')}</div></article>`).join('')}</div>` : '<div class="empty">取り込んだ見立てはまだありません。</div>'}</section>`;
}


function renderDeveloper() {
  const snapshot = platformSnapshot();
  const selectedId = sessionStorage.getItem('developerPreviewTemplate') || templates[0]?.id;
  const preview = problemPreview(selectedId);
  const status = snapshot.uncoveredProfiles.length ? '要確認' : '正常';
  app.innerHTML = `
    <section class="hero"><p class="eyebrow">Developer mode</p><h1>数学学習基盤の現在地。</h1><p class="lead">プラグイン登録、問題契約、入力可能性に加え、生成問題を共通Runtime経由で確認できます。</p></section>
    <section class="card developer-summary">
      <div class="section-head"><h2>Platform Manifest</h2><span class="pill ${snapshot.uncoveredProfiles.length ? 'warning' : 'success'}">${status}</span></div>
      <div class="developer-metrics"><div><span>Platform</span><strong>${esc(snapshot.manifest.id)}</strong></div><div><span>Version</span><strong>${esc(snapshot.manifest.version)}</strong></div><div><span>Plugin API</span><strong>v${esc(snapshot.manifest.apiVersion)}</strong></div><div><span>Problem contract</span><strong>v${esc(snapshot.problemContractVersion)}</strong></div></div>
      <p class="small-note">入力プロファイル未被覆：${snapshot.uncoveredProfiles.length ? snapshot.uncoveredProfiles.map(esc).join('、') : 'なし'}</p>
    </section>
    <section class="card"><div class="section-head"><h2>Problem Preview</h2><span class="small-note">共通Runtimeで再生成</span></div>
      <div class="developer-preview-controls"><label>問題テンプレート<select id="developer-template-select">${templates.map(template => `<option value="${esc(template.id)}" ${template.id === preview?.template.id ? 'selected' : ''}>${esc(template.title || template.id)} — ${esc(template.id)}</option>`).join('')}</select></label><button id="developer-regenerate" class="secondary-button" type="button">別の問題を生成</button></div>
      ${preview ? `<article class="developer-problem-preview"><div class="question-text">${renderProblem(preview.problem)}</div><dl><div><dt>正答</dt><dd><code>${esc(String(preview.problem.answer))}</code></dd></div><div><dt>Widget</dt><dd><code>${esc(preview.problem.inputWidgetId)}</code></dd></div><div><dt>Evaluator</dt><dd><code>${esc(preview.problem.evaluatorId)}</code></dd></div><div><dt>Renderer</dt><dd><code>${esc(preview.problem.rendererId)}</code></dd></div><div><dt>Input profile</dt><dd><code>${esc(preview.problem.inputSpec.profile)}</code></dd></div><div><dt>Answer schema</dt><dd><code>${esc(schemaSummary(preview.problem.answerSchema))}</code></dd></div></dl><p class="small-note">正答自己判定：${evaluateProblem(preview.problem, String(preview.problem.answer)) ? '通過' : '失敗'}</p></article>` : '<div class="empty">プレビュー可能な問題がありません。</div>'}
    </section>
    <section class="card"><div class="section-head"><h2>Problem Contract</h2><span class="pill ${snapshot.contractAudit.errors.length ? 'warning' : 'success'}">${snapshot.contractAudit.errors.length ? '要確認' : '正常'}</span></div><div class="developer-metrics"><div><span>Templates</span><strong>${num(snapshot.contractAudit.templateCount, 'light')}</strong></div><div><span>Generated</span><strong>${num(snapshot.contractAudit.generatedCount, 'light')}</strong></div><div><span>Errors</span><strong>${num(snapshot.contractAudit.errors.length, 'light')}</strong></div><div><span>Input profiles</span><strong>${num(snapshot.profileCount, 'light')}</strong></div></div>${snapshot.contractAudit.errors.length ? `<div class="empty">${snapshot.contractAudit.errors.slice(0,5).map(esc).join('<br>')}</div>` : '<p class="small-note">すべての問題が共通Runtimeを通り、Widget・Evaluator・Rendererが解決されています。</p>'}</section>
    <section class="card"><div class="section-head"><h2>Plugin Registries</h2><span class="small-note">実行部品</span></div><div class="plugin-columns"><div><h3>Input Widgets</h3><div class="plugin-list">${snapshot.widgets.map(widget => `<article><strong>${esc(widget.label)}</strong><code>${esc(widget.id)}</code><p>${widget.profiles.map(profile => `<span>${esc(profile)}</span>`).join('')}</p></article>`).join('')}</div></div><div><h3>Generators</h3><div class="plugin-list">${snapshot.generators.map(plugin => `<article><strong>${esc(plugin.label)}</strong><code>${esc(plugin.id)}</code></article>`).join('')}</div><h3>Evaluators</h3><div class="plugin-list">${snapshot.evaluators.map(plugin => `<article><strong>${esc(plugin.label)}</strong><code>${esc(plugin.id)}</code></article>`).join('')}</div><h3>Renderers</h3><div class="plugin-list">${snapshot.renderers.map(plugin => `<article><strong>${esc(plugin.label)}</strong><code>${esc(plugin.id)}</code></article>`).join('')}</div></div></div></section>
    <section class="card"><div class="section-head"><h2>Content Packs</h2><span class="small-note">${num(snapshot.contentPacks.length, 'light')}件</span></div><div class="plugin-list">${snapshot.contentPacks.map(pack => `<article><strong>${esc(pack.label)}</strong><code>${esc(pack.id)} @ ${esc(pack.version)}</code><p>${pack.grades.map(grade => `<span>${esc(grade)}</span>`).join('')}</p><p class="small-note">${num(pack.templateCount || 0, 'light')} templates · ${esc(pack.entry || '')}</p></article>`).join('')}</div></section>
    <section class="card"><div class="section-head"><h2>Capabilities</h2><span class="small-note">宣言済み機能</span></div><div class="ai-insight-tags">${snapshot.manifest.capabilities.map(capability => `<span>${esc(capability)}</span>`).join('')}</div></section>`;
  const select = document.querySelector('#developer-template-select');
  const regenerate = document.querySelector('#developer-regenerate');
  select?.addEventListener('change', () => { sessionStorage.setItem('developerPreviewTemplate', select.value); renderDeveloper(); });
  regenerate?.addEventListener('click', renderDeveloper);
  typeset();
}

function route() {
  closeMenu();
  const path = location.hash.replace(/^#/, '') || '/home';
  if (!state.profile?.onboardingCompleted && path !== '/settings') renderOnboarding();
  else if (path === '/practice') renderPractice();
  else if (path === '/diagnostic') { if (diagnosticUnlocked()) renderDiagnostic(); else { navigate('/home'); renderHome(); } }
  else if (path === '/diagnostic-result') { if (diagnosticUnlocked()) renderDiagnosticResult(); else { navigate('/home'); renderHome(); } }
  else if (path === '/exam-sets') renderExamSets();
  else if (path === '/exam-set') renderExamSet();
  else if (path === '/paper-tasks') renderPaperTasks();
  else if (path === '/stage1-review') renderStage1Review();
  else if (path === '/stage2-review') {
    if (stage2ReviewStatus().unlocked) renderStage2Review();
    else { navigate('/home'); renderHome(); }
  }
  else if (path === '/stage3-review') {
    if (stage2ReviewCompleted() && stage3ReviewUnits.some(unit => stage3UnitUnlocked(unit) || reviewDone('stage3', unit.id))) renderStage3Review();
    else { navigate('/home'); renderHome(); }
  }
  else if (path === '/word-problems') renderWordProblems();
  else if (path === '/skills') renderSkills();
  else if (path === '/history') renderHistory();
  else if (path === '/settings') renderSettings();
  else if (path === '/developer') renderDeveloper();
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
initMathKeyboard();
route();
