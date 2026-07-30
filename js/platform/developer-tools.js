import { INPUT_PROFILES } from '../math-input-profiles.js';
import { listInputWidgets, validateInputWidgetCoverage } from '../input-widgets/registry.js';
import { PLATFORM_MANIFEST } from './manifest.js';
import { templates } from '../content/index.js';
import { auditProblemContracts, PROBLEM_CONTRACT_VERSION } from './problem-runtime.js';
import { listContentPacks } from '../content/manifest.js';
import { listEvaluators } from '../evaluators/registry.js';
import { listRenderers } from '../renderers/registry.js';
import { listGenerators } from '../generators/registry.js';
import { generateProblem } from './problem-runtime.js';

export function platformSnapshot() {
  const profileIds = Object.keys(INPUT_PROFILES);
  const widgets = listInputWidgets();
  const contractAudit = auditProblemContracts(templates, 1);
  return {
    manifest: PLATFORM_MANIFEST,
    problemContractVersion: PROBLEM_CONTRACT_VERSION,
    contractAudit,
    contentPacks: listContentPacks(),
    widgets,
    evaluators: listEvaluators(),
    renderers: listRenderers(),
    generators: listGenerators(),
    profileCount: profileIds.length,
    uncoveredProfiles: validateInputWidgetCoverage(profileIds)
  };
}

export function problemPreview(templateId) {
  const template = templates.find(item => item.id === templateId) || templates[0];
  if (!template) return null;
  return { template, problem: generateProblem(template) };
}
