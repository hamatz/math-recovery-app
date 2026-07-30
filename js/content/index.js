export { roadmapStages, skills, templates, contentPacks, getContentPack, getTemplatesForPack, contentCatalogSnapshot } from './catalog.js';
import { skills, templates } from './catalog.js';

export const getSkill = id => skills.find(skill => skill.id === id);
export const getTemplatesForSkill = id => templates.filter(template => template.skillId === id);

export { validateProblemBank } from './packs/junior-high-core/validation.js';
