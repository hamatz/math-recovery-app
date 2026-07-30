import { skills } from './skills.js';
import { templates } from './templates/index.js';

export const getSkill = id => skills.find(skill => skill.id === id);
export const getTemplatesForSkill = id => templates.filter(template => template.skillId === id);


