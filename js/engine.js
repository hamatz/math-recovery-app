import { generateProblem } from './platform/problem-runtime.js';
import { skills, templates, getSkill } from './content/index.js';

const today = () => new Date().toISOString().slice(0, 10);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function masteryFor(state, skillId) {
  return state.mastery[skillId] || { score: 0, independentCorrect: 0, lastSeen: null };
}

export function isUnlocked(state, skill) {
  return skill.prerequisites.every(id => masteryFor(state, id).score >= 35);
}

export function chooseSession(state, count = 3) {
  const unlockedSkills = skills.filter(skill => skill.status === 'available' && templates.some(t => t.skillId === skill.id) && isUnlocked(state, skill));
  const weakSkills = [...unlockedSkills].sort((a, b) => masteryFor(state, a.id).score - masteryFor(state, b.id).score);
  const selected = [];

  const aiRecommended = (state.reviewRecommendations || [])
    .filter(item => item.status === 'active')
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
    .map(item => getSkill(item.skillId))
    .filter(skill => skill && unlockedSkills.some(item => item.id === skill.id));

  const addTemplate = skill => {
    const candidates = templates.filter(t => t.skillId === skill.id && !selected.some(s => s.id === t.id));
    if (candidates.length) selected.push(candidates[Math.floor(Math.random() * candidates.length)]);
  };

  aiRecommended.slice(0, 1).forEach(addTemplate);
  weakSkills.slice(0, selected.length ? 1 : 2).forEach(addTemplate);

  const recentWrong = [...state.attempts].reverse().find(a => !a.correct);
  if (recentWrong) {
    const review = templates.find(t => t.skillId === recentWrong.skillId && !selected.some(s => s.id === t.id));
    if (review) selected.push(review);
  }

  for (const skill of weakSkills) {
    if (selected.length >= count) break;
    addTemplate(skill);
  }

  const eligibleTemplates = templates.filter(template => isUnlocked(state, getSkill(template.skillId)));
  let safety = 0;
  while (selected.length < count && eligibleTemplates.length && safety < 50) {
    safety += 1;
    const candidate = eligibleTemplates[Math.floor(Math.random() * eligibleTemplates.length)];
    // 初期段階は解放済みテンプレートが少ないため、同じ型を別数値で再出題してよい。
    selected.push(candidate);
  }

  return selected.slice(0, count).map(template => ({ template, problem: generateProblem(template) }));
}

export function recordAttempt(state, payload) {
  const date = today();
  const attempt = { id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`, at: new Date().toISOString(), ...payload };
  state.attempts.push(attempt);

  const current = masteryFor(state, payload.skillId);
  let delta = 0;
  if (payload.correct) {
    delta = payload.explanationViewed ? 0 : payload.hintsUsed === 0 ? 8 : payload.hintsUsed === 1 ? 5 : 3;
  } else {
    delta = -2;
  }
  state.mastery[payload.skillId] = {
    score: clamp(current.score + delta, 0, 100),
    independentCorrect: current.independentCorrect + (payload.correct && payload.hintsUsed === 0 && !payload.explanationViewed ? 1 : 0),
    lastSeen: attempt.at
  };

  if (payload.correct && payload.hintsUsed === 0 && !payload.explanationViewed) {
    const recommendation = (state.reviewRecommendations || []).find(item => item.skillId === payload.skillId && item.status === 'active');
    if (recommendation) {
      recommendation.status = 'resolved';
      recommendation.resolvedAt = attempt.at;
      recommendation.resolution = 'independent_correct';
    }
  }

  if (state.streak.lastStudyDate !== date) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    state.streak.count = state.streak.lastStudyDate === yesterday.toISOString().slice(0, 10) ? state.streak.count + 1 : 1;
    state.streak.lastStudyDate = date;
  }
  return attempt;
}

export function finishSession(state, summary) {
  state.sessions.push({ at: new Date().toISOString(), ...summary });
}

export function stats(state) {
  const attempts = state.attempts;
  const independent = attempts.filter(a => a.correct && a.hintsUsed === 0 && !a.explanationViewed).length;
  const correct = attempts.filter(a => a.correct).length;
  const mastered = skills.filter(s => s.status === 'available' && masteryFor(state, s.id).score >= 70).length;
  return {
    streak: state.streak.count || 0,
    attempts: attempts.length,
    independentRate: attempts.length ? Math.round(independent / attempts.length * 100) : 0,
    correctRate: attempts.length ? Math.round(correct / attempts.length * 100) : 0,
    mastered
  };
}
