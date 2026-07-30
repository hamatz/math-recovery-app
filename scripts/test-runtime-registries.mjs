import { templates } from '../js/content/index.js';
import { generateProblem } from '../js/platform/problem-runtime.js';
import { evaluateProblem, listEvaluators } from '../js/evaluators/registry.js';
import { renderProblem, listRenderers } from '../js/renderers/registry.js';

if (!listEvaluators().length) throw new Error('No evaluator registered');
if (!listRenderers().length) throw new Error('No renderer registered');
for (const template of templates) {
  const problem = generateProblem(template);
  if (!problem.evaluatorId || !problem.rendererId) throw new Error(`${template.id}: runtime plugin unresolved`);
  if (!evaluateProblem(problem, String(problem.answer))) throw new Error(`${template.id}: expected answer rejected`);
  if (typeof renderProblem(problem) !== 'string') throw new Error(`${template.id}: renderer did not return string`);
}
console.log(`Runtime registries OK: ${templates.length} templates, ${listEvaluators().length} evaluator(s), ${listRenderers().length} renderer(s)`);
