import * as juniorHighCore from './packs/junior-high-core.js';
import * as entranceExam from './packs/entrance-exam.js';

const PACK_MODULES = Object.freeze([juniorHighCore, entranceExam]);

function assertUnique(items, label) {
  const seen = new Set();
  items.forEach(item => {
    if (!item?.id) throw new Error(`${label} contains an item without id`);
    if (seen.has(item.id)) throw new Error(`Duplicate ${label} id: ${item.id}`);
    seen.add(item.id);
  });
}

export const contentPacks = Object.freeze(PACK_MODULES.map(module => module.manifest));
export const roadmapStages = Object.freeze(PACK_MODULES.flatMap(module => module.packRoadmapStages || []));
export const skills = Object.freeze(PACK_MODULES.flatMap(module => module.packSkills || []));
export const templates = Object.freeze(PACK_MODULES.flatMap(module => module.packTemplates || []));

assertUnique(contentPacks, 'content pack');
assertUnique(skills, 'skill');
assertUnique(templates, 'template');

export function getContentPack(id) {
  return contentPacks.find(pack => pack.id === id) || null;
}

export function getTemplatesForPack(id) {
  return templates.filter(template => template.contentPackId === id);
}

export function contentCatalogSnapshot() {
  return contentPacks.map(pack => ({
    ...pack,
    grades: [...(pack.grades || [])],
    dependsOn: [...(pack.dependsOn || [])],
    templateCount: getTemplatesForPack(pack.id).length
  }));
}
