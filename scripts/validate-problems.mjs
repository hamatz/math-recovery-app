import { templates, validateProblemBank } from '../js/data/problems.js';

const iterations = 2000;
const errors = validateProblemBank(iterations);
if (errors.length) {
  console.error(`問題データの整合性チェックに失敗しました（${errors.length}件）`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`${templates.length}テンプレート × ${iterations}回の生成・判定・解説整合性チェックに成功しました。`);
