import { roadmapStages, skills, templates as legacyTemplates } from './junior-high-core/index.js';

export const manifest = Object.freeze({
  id: 'junior-high-core',
  label: '中学数学コア',
  version: '1.0.0',
  contractVersion: '1',
  locale: 'ja-JP',
  grades: ['junior-1', 'junior-2', 'junior-3'],
  status: 'bundled',
  entry: './packs/junior-high-core.js'
});

export const packRoadmapStages = roadmapStages;
export const packSkills = skills;
export const packTemplates = legacyTemplates.map(template => Object.freeze({
  ...template,
  contentPackId: manifest.id,
  generatorId: template.generatorId || 'legacy-template'
}));
