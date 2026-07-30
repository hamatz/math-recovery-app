import { templates, skills, contentPacks, getTemplatesForPack } from '../js/content/index.js';
import { listGenerators } from '../js/generators/registry.js';
import { generateProblem } from '../js/platform/problem-runtime.js';
import { PLATFORM_MANIFEST } from '../js/platform/manifest.js';

const errors = [];
if (PLATFORM_MANIFEST.version !== '4.0.0') errors.push(`unexpected platform version ${PLATFORM_MANIFEST.version}`);
if (!contentPacks.length) errors.push('no content packs');
if (!skills.length) errors.push('no skills');
if (!templates.length) errors.push('no templates');
if (!listGenerators().some(item => item.id === 'legacy-template')) errors.push('legacy-template generator missing');

for (const pack of contentPacks) {
  if (!pack.entry) errors.push(`${pack.id}: entry missing`);
  if (!pack.contractVersion) errors.push(`${pack.id}: contractVersion missing`);
}

for (const template of templates) {
  if (!template.contentPackId) errors.push(`${template.id}: contentPackId missing`);
  if (!template.generatorId) errors.push(`${template.id}: generatorId missing`);
  const generated = generateProblem(template);
  if (generated.generatorId !== template.generatorId) errors.push(`${template.id}: generator mismatch`);
  if (generated.contentPackId !== template.contentPackId) errors.push(`${template.id}: content pack mismatch`);
}

const coreCount = getTemplatesForPack('junior-high-core').length;
if (coreCount !== templates.length) errors.push(`core template count mismatch: ${coreCount}/${templates.length}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`v4 foundation ok: ${contentPacks.length} packs / ${templates.length} templates / ${listGenerators().length} generators`);
