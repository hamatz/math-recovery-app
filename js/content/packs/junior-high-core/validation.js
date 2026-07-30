import { skills } from './skills.js';
import { templates } from './templates/index.js';

// 教材追加時に、正答判定と解説用の答えが矛盾していないかを検査する。
// ブラウザの開発者コンソールと scripts/validate-problems.mjs の両方から利用できる。
export function validateProblemBank(iterations = 300) {
  const errors = [];
  const skillIds = new Set(skills.map(skill => skill.id));
  if (skillIds.size !== skills.length) errors.push('技能IDが重複しています');
  for (const skillItem of skills) {
    for (const prerequisite of skillItem.prerequisites) {
      if (!skillIds.has(prerequisite)) errors.push(`${skillItem.id}: 存在しない前提技能 ${prerequisite}`);
      if (prerequisite === skillItem.id) errors.push(`${skillItem.id}: 自分自身を前提技能にしています`);
    }
  }
  const functionSkills = skills.filter(skillItem => skillItem.stage === 'functions' && skillItem.status === 'available');
  for (const skillItem of functionSkills) {
    const count = templates.filter(template => template.skillId === skillItem.id).length;
    if (count < 2) errors.push(`${skillItem.id}: 第2段階の教材が${count}件しかありません`);
  }
  const geometrySkills = skills.filter(skillItem => skillItem.stage === 'geometry' && skillItem.status === 'available');
  for (const skillItem of geometrySkills) {
    const count = templates.filter(template => template.skillId === skillItem.id).length;
    if (count < 2) errors.push(`${skillItem.id}: 第3段階前半の教材が${count}件しかありません`);
  }
  const wordTemplates = templates.filter(template => template.pack);
  for (const template of wordTemplates) {
    const sample = template.generate();
    if (!Array.isArray(sample.breakdown) || sample.breakdown.length === 0) errors.push(`${template.id}: 文章題に小さくほどく手順がありません`);
    if (!sample.commonMistake) errors.push(`${template.id}: 文章題に典型誤答の説明がありません`);
  }
  const packIds = [...new Set(wordTemplates.map(template => template.pack))];
  for (const packId of packIds) {
    const count = wordTemplates.filter(template => template.pack === packId).length;
    if (count < 3) errors.push(`${packId}: 文章題セットが${count}件しかありません`);
  }
  const templateIds = new Set(templates.map(template => template.id));
  if (templateIds.size !== templates.length) errors.push('問題テンプレートIDが重複しています');
  for (const template of templates) {
    if (!skillIds.has(template.skillId)) errors.push(`${template.id}: 存在しない技能 ${template.skillId}`);
  }
  for (const template of templates) {
    for (let i = 0; i < iterations; i += 1) {
      const problem = template.generate();
      const expectedInput = String(problem.answer);
      if (!problem.evaluate(expectedInput)) {
        errors.push(`${template.id}: 表示上の答え「${expectedInput}」が正解判定されません`);
        break;
      }
      for (const invalidAnswer of problem.invalidAnswers || []) {
        if (String(invalidAnswer).replace(/\s+/g, '') === expectedInput.replace(/\s+/g, '')) continue;
        if (problem.evaluate(String(invalidAnswer))) {
          errors.push(`${template.id}: 典型誤答「${invalidAnswer}」を正解判定しています`);
          break;
        }
      }
      if (errors.at(-1)?.startsWith(`${template.id}: 典型誤答`)) break;
      if (!Array.isArray(problem.explanation) || problem.explanation.length === 0) {
        errors.push(`${template.id}: 解説がありません`);
        break;
      }
      const finalStep = String(problem.explanation.at(-1));
      const compactAnswer = expectedInput.replace(/\s+/g, '');
      if (!finalStep.replace(/\s+/g, '').includes(compactAnswer)) {
        errors.push(`${template.id}: 解説最終行「${finalStep}」と答え「${expectedInput}」が一致しません`);
        break;
      }
      const displayStrings = [
        problem.prompt,
        ...(problem.hints || []),
        ...(problem.explanation || []),
        ...((problem.breakdown || []).flatMap(step => [step.question, step.explanation]))
      ].filter(value => typeof value === 'string');
      const malformedMath = displayStrings.find(value => /(?:^|[^A-Za-z])imes(?:[^A-Za-z]|$)|(?:^|[^\\A-Za-z])div(?:[^A-Za-z]|$)|\t+imes/.test(value.replace(/<[^>]*>/g, '')));
      if (malformedMath) {
        errors.push(`${template.id}: 数式コマンドが崩れています「${malformedMath}」`);
        break;
      }
    }
  }
  return errors;
}
