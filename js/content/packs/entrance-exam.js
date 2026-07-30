export const manifest = Object.freeze({
  id: 'entrance-exam',
  label: '高校入試演習',
  version: '1.0.0',
  contractVersion: '1',
  locale: 'ja-JP',
  grades: ['entrance-exam'],
  status: 'bundled',
  entry: './packs/entrance-exam.js',
  selectionMode: 'curated-runtime',
  dependsOn: ['junior-high-core']
});

// 入試演習は独自問題を複製せず、コアパックのテンプレートを
// 大問構成・診断結果に応じて選ぶランタイム型パックとして扱う。
export const packRoadmapStages = [];
export const packSkills = [];
export const packTemplates = [];
