import '../js/input-widgets/keyboard.js';
import '../js/input-widgets/coordinate.js';
import { templates } from '../js/content/index.js';
import { auditProblemContracts, generateProblem, PROBLEM_CONTRACT_VERSION } from '../js/platform/problem-runtime.js';

const audit = auditProblemContracts(templates, 25);
if (audit.errors.length) throw new Error(audit.errors.slice(0, 10).join('\n'));
const coordinateTemplate = templates.find(template => template.id === 'coordinate-read-01');
const problem = generateProblem(coordinateTemplate);
if (problem.contractVersion !== PROBLEM_CONTRACT_VERSION) throw new Error('contract version missing');
if (problem.inputWidgetId !== 'coordinate') throw new Error(`coordinate widget was not resolved: ${problem.inputWidgetId}`);
if (problem.inputSpec.profile !== 'coordinate') throw new Error(`coordinate profile was not resolved: ${problem.inputSpec.profile}`);
console.log(`problem runtime ok: ${audit.templateCount} templates / ${audit.generatedCount} generated`);
