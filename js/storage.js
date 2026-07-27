const STORAGE_KEY = 'math_steps_state_v1';

const initialState = () => ({
  version: 6,
  createdAt: new Date().toISOString(),
  profile: {
    examDate: null,
    onboardingCompleted: false
  },
  reviewProgress: { stage1: {}, stage2: {}, stage3: {} },
  diagnostics: [],
  paperTasks: [],
  examSets: [],
  aiConsultations: [],
  aiFeedbackInsights: [],
  reviewRecommendations: [],
  attempts: [],
  mastery: {},
  sessions: [],
  streak: { lastStudyDate: null, count: 0 }
});

function migrate(parsed) {
  const base = initialState();
  return {
    ...base,
    ...parsed,
    version: 6,
    profile: { ...base.profile, ...(parsed.profile || {}) },
    streak: { ...base.streak, ...(parsed.streak || {}) },
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    mastery: parsed.mastery && typeof parsed.mastery === 'object' ? parsed.mastery : {},
    diagnostics: Array.isArray(parsed.diagnostics) ? parsed.diagnostics : [],
    paperTasks: Array.isArray(parsed.paperTasks) ? parsed.paperTasks : [],
    examSets: Array.isArray(parsed.examSets) ? parsed.examSets : [],
    aiConsultations: Array.isArray(parsed.aiConsultations) ? parsed.aiConsultations : [],
    aiFeedbackInsights: Array.isArray(parsed.aiFeedbackInsights) ? parsed.aiFeedbackInsights : [],
    reviewRecommendations: Array.isArray(parsed.reviewRecommendations) ? parsed.reviewRecommendations : [],
    reviewProgress: { stage1: {}, stage2: {}, stage3: {}, ...(parsed.reviewProgress || {}), stage1: { ...((parsed.reviewProgress || {}).stage1 || {}) }, stage2: { ...((parsed.reviewProgress || {}).stage2 || {}) }, stage3: { ...((parsed.reviewProgress || {}).stage3 || {}) } }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    return migrate(JSON.parse(raw));
  } catch (error) {
    console.warn('学習記録を読み込めませんでした。', error);
    return initialState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportState(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `math-steps-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function importState(file) {
  const text = await file.text();
  const parsed = migrate(JSON.parse(text));
  if (!Array.isArray(parsed.attempts)) throw new Error('対応していない学習記録です。');
  saveState(parsed);
  return parsed;
}
