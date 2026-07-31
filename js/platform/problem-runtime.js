import { inferInputSpec } from '../math-input-profiles.js';
import { getInputWidgetForProfile, validateAnswerWidgetCapability } from '../input-widgets/registry.js';
import '../input-widgets/keyboard.js';
import '../input-widgets/coordinate.js';
import { resolveEvaluator } from '../evaluators/registry.js';
import { resolveRenderer } from '../renderers/registry.js';
import { generateFromTemplate, resolveGenerator } from '../generators/registry.js';

export const PROBLEM_CONTRACT_VERSION = '1';

export function validateTemplateContract(template) {
  const errors = [];
  if (!template || typeof template !== 'object') return ['template must be an object'];
  if (!template.id || typeof template.id !== 'string') errors.push('id is required');
  if (!template.skillId || typeof template.skillId !== 'string') errors.push('skillId is required');
  if (typeof template.generate !== 'function') errors.push('generate() is required');
  return errors;
}

export function validateGeneratedProblem(problem) {
  const errors = [];
  if (!problem || typeof problem !== 'object') return ['generated problem must be an object'];
  if (!problem.prompt || typeof problem.prompt !== 'string') errors.push('prompt is required');
  if (problem.answer === undefined || problem.answer === null) errors.push('answer is required');
  if (typeof problem.evaluate !== 'function') errors.push('evaluate() is required');
  if (!Array.isArray(problem.hints)) errors.push('hints must be an array');
  if (!Array.isArray(problem.explanation)) errors.push('explanation must be an array');
  return errors;
}

export function generateProblem(template) {
  const templateErrors = validateTemplateContract(template);
  if (templateErrors.length) throw new Error(`Problem template ${template?.id || '(unknown)'}: ${templateErrors.join(', ')}`);

  const generator = resolveGenerator(template);
  const generated = generateFromTemplate(template);
  const problem = {
    hints: [],
    explanation: [],
    ...generated
  };
  const errors = validateGeneratedProblem(problem);
  if (errors.length) throw new Error(`Generated problem ${template.id}: ${errors.join(', ')}`);

  const inputSpec = inferInputSpec(problem);
  const widget = getInputWidgetForProfile(inputSpec.profile);
  const capabilityErrors = validateAnswerWidgetCapability(widget, inputSpec.answerSchema);
  if (capabilityErrors.length) throw new Error(`Generated problem ${template.id}: ${capabilityErrors.join(', ')}`);
  const runtimeCandidate = { ...problem, templateId: template.id, skillId: template.skillId };
  const evaluator = resolveEvaluator(runtimeCandidate);
  const renderer = resolveRenderer(runtimeCandidate);
  return Object.freeze({
    ...problem,
    contractVersion: PROBLEM_CONTRACT_VERSION,
    templateId: template.id,
    skillId: template.skillId,
    answerSchema: Object.freeze(structuredClone(inputSpec.answerSchema)),
    inputSpec: Object.freeze({
      ...inputSpec,
      variables: [...inputSpec.variables],
      geometryLabels: [...inputSpec.geometryLabels],
      extraKeys: [...inputSpec.extraKeys]
    }),
    contentPackId: template.contentPackId || 'unassigned',
    generatorId: generator.id,
    inputWidgetId: widget.id,
    evaluatorId: evaluator.id,
    rendererId: renderer.id
  });
}

export function auditProblemContracts(templates, iterations = 1) {
  const errors = [];
  let generatedCount = 0;
  templates.forEach(template => {
    const templateErrors = validateTemplateContract(template);
    templateErrors.forEach(error => errors.push(`${template?.id || '(unknown)'}: ${error}`));
    if (templateErrors.length) return;
    for (let index = 0; index < iterations; index += 1) {
      try {
        generateProblem(template);
        generatedCount += 1;
      } catch (error) {
        errors.push(error.message);
        break;
      }
    }
  });
  return { templateCount: templates.length, generatedCount, errors };
}
