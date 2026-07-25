const int = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = values => values[int(0, values.length - 1)];
const signed = n => n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
const normalize = value => String(value).trim().replace(/[，,]/g, '').replace(/[−ー–]/g, '-');
const numericEvaluator = expected => input => {
  const value = Number(normalize(input));
  return Number.isFinite(value) && Math.abs(value - expected) < 1e-9;
};

const coefficientExpression = coefficient => {
  if (coefficient === 0) return '0';
  if (coefficient === 1) return 'x';
  if (coefficient === -1) return '-x';
  return `${coefficient}x`;
};

const linearExpressionEvaluator = expectedCoefficient => input => {
  const value = normalize(input)
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[×*]x$/g, 'x');
  if (expectedCoefficient === 0) return value === '0' || value === '0x';
  if (value === 'x' || value === '+x') return expectedCoefficient === 1;
  if (value === '-x') return expectedCoefficient === -1;
  const match = value.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))x$/);
  return Boolean(match) && Math.abs(Number(match[1]) - expectedCoefficient) < 1e-9;
};

export const skills = [
  { id: 'negative-add', grade: '中1', title: '正負の数の加減', subtitle: '符号と数直線の感覚', prerequisites: [] },
  { id: 'negative-mul', grade: '中1', title: '正負の数の乗除', subtitle: '同符号・異符号のルール', prerequisites: ['negative-add'] },
  { id: 'like-terms', grade: '中1', title: '文字式の整理', subtitle: '同類項をまとめる', prerequisites: ['negative-add'] },
  { id: 'distributive', grade: '中1', title: '分配法則', subtitle: 'かっこの外し方', prerequisites: ['negative-mul', 'like-terms'] },
  { id: 'linear-one-step', grade: '中1', title: '一次方程式・1段階', subtitle: '両辺に同じ操作をする', prerequisites: ['negative-add'] },
  { id: 'linear-basic', grade: '中1', title: '一次方程式・基本', subtitle: '移項してから係数で割る', prerequisites: ['linear-one-step', 'negative-mul'] },
  { id: 'linear-both-sides', grade: '中1', title: '文字が両辺にある方程式', subtitle: '文字と数をそれぞれ集める', prerequisites: ['linear-basic', 'like-terms'] },
  { id: 'linear-parentheses', grade: '中1', title: 'かっこを含む方程式', subtitle: '分配法則から始める', prerequisites: ['linear-basic', 'distributive'] },
  { id: 'linear-fraction', grade: '中1', title: '分数を含む方程式', subtitle: '分母を払って簡単にする', prerequisites: ['linear-parentheses'] },
  { id: 'linear-word', grade: '中1', title: '一次方程式の文章題', subtitle: '何をxとするか決める', prerequisites: ['linear-basic'] }
];

export const templates = [
  {
    id: 'neg-add-01', skillId: 'negative-add', title: '正負の数のたし算', difficulty: 1,
    generate() {
      const a = int(-12, 12); const b = int(-12, 12); const answer = a + b;
      return { prompt: `$${a} ${signed(b)}$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['符号を見て、同じ向きに進むか反対向きに進むか考えよう。', `${a}から数直線上を${b >= 0 ? '右' : '左'}へ${Math.abs(b)}進みます。`],
        explanation: [`${a} ${signed(b)} = ${answer}`], commonMistake: '「−」を引き算の記号だけだと思わず、数の符号として読む。' };
    }
  },
  {
    id: 'neg-sub-01', skillId: 'negative-add', title: '正負の数のひき算', difficulty: 2,
    generate() {
      const a = int(-10, 10); const b = int(-10, 10); const answer = a - b;
      return { prompt: `$${a} - (${b})$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['ひき算を、反対の数をたす計算に直そう。', `$${a} - (${b}) = ${a} + (${-b})$`],
        explanation: [`$${a} - (${b})$`, `$= ${a} + (${-b})$`, `$= ${answer}$`], commonMistake: '負の数を引くときは、たし算に変わる。' };
    }
  },
  {
    id: 'neg-mul-01', skillId: 'negative-mul', title: '正負の数の乗法', difficulty: 1,
    generate() {
      const a = pick([-1, 1]) * int(2, 9); const b = pick([-1, 1]) * int(2, 9); const answer = a * b;
      return { prompt: `$(${a}) \\times (${b})$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['まず符号だけを決めよう。同符号なら＋、異符号なら−です。', `絶対値は $${Math.abs(a)} \\times ${Math.abs(b)}$ です。`],
        explanation: [`符号：${Math.sign(a) === Math.sign(b) ? '同符号なので正' : '異符号なので負'}`, `$${Math.abs(a)} \\times ${Math.abs(b)} = ${Math.abs(answer)}$`, `答えは $${answer}$`], commonMistake: '符号を決めてから、絶対値を計算する。' };
    }
  },
  {
    id: 'like-terms-01', skillId: 'like-terms', title: '同類項をまとめる', difficulty: 1,
    generate() {
      const a = int(-6, 8); const b = int(-6, 8); const answer = a + b;
      const answerDisplay = coefficientExpression(answer);
      return { prompt: `$${a}x ${signed(b)}x$ を簡単にしなさい。<br><span class="small-note">答えは x を含む式で入力（例：$-x$, $3x$）</span>`, answer: answerDisplay, evaluate: linearExpressionEvaluator(answer),
        hints: ['$x$ がついた項どうしは、係数をたし引きできます。', `係数だけを見ると $${a} ${signed(b)}$ です。`],
        explanation: [`$${a}x ${signed(b)}x$`, `$= (${a} ${signed(b)})x$`, `$= ${answerDisplay}$`], commonMistake: '$x+x=x^2$ ではなく、$x+x=2x$。係数が $-1$ のときは $-1x$ ではなく $-x$ と書く。' };
    }
  },
  {
    id: 'dist-01', skillId: 'distributive', title: '分配法則', difficulty: 2,
    generate() {
      const a = pick([-1, 1]) * int(2, 6); const b = int(-6, 6); const c = int(-6, 6); const answer = a * b + a * c;
      return { prompt: `$${a}(${b} ${signed(c)})$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['かっこの中の両方の項に、外の数をかけます。', `$${a} \\times ${b} ${signed(a * c)}$ と考えよう。`],
        explanation: [`$${a}(${b} ${signed(c)})$`, `$= ${a * b} ${signed(a * c)}$`, `$= ${answer}$`], commonMistake: '外の数を、かっこの最初の項だけにかけない。' };
    }
  },
  {
    id: 'eq-one-01', skillId: 'linear-one-step', title: '1段階の方程式', difficulty: 1,
    generate() {
      const x = int(-9, 9); const a = pick([-1, 1]) * int(2, 9); const c = a * x;
      return { prompt: `$${a}x = ${c}$ を解きなさい。`, answer: x, evaluate: numericEvaluator(x),
        hints: ['$x$ の前の数を1にするため、両辺を同じ数で割ります。', `両辺を $${a}$ で割ろう。`],
        explanation: [`$${a}x = ${c}$`, `両辺を $${a}$ で割る`, `$x = ${x}$`], commonMistake: '左辺だけでなく右辺も同じ数で割る。' };
    }
  },
  {
    id: 'eq-basic-01', skillId: 'linear-basic', title: '移項を使う方程式', difficulty: 2,
    generate() {
      const x = int(-8, 9); const a = pick([-1, 1]) * int(2, 7); const b = int(-12, 12); const c = a * x + b;
      return { prompt: `$${a}x ${signed(b)} = ${c}$ を解きなさい。`, answer: x, evaluate: numericEvaluator(x),
        hints: ['まず $x$ がついていない数を反対側へ移します。', `$${a}x = ${c - b}$ にしよう。`, `最後に両辺を $${a}$ で割ります。`],
        explanation: [`$${a}x ${signed(b)} = ${c}$`, `$${a}x = ${c - b}$`, `$x = ${x}$`], commonMistake: '移項するときは符号が変わる。' };
    }
  },
  {
    id: 'eq-both-01', skillId: 'linear-both-sides', title: '文字が両辺にある方程式', difficulty: 3,
    generate() {
      const x = int(-6, 8); let a = int(2, 7); let c = int(-5, 5); if (a === c) c += 1; const b = int(-9, 9); const d = a * x + b - c * x;
      return { prompt: `$${a}x ${signed(b)} = ${c}x ${signed(d)}$ を解きなさい。`, answer: x, evaluate: numericEvaluator(x),
        hints: ['$x$ の項を左辺、数だけの項を右辺に集めます。', `$${a - c}x = ${d - b}$ になります。`],
        explanation: [`$${a}x ${signed(b)} = ${c}x ${signed(d)}$`, `$${a - c}x = ${d - b}$`, `$x = ${x}$`], commonMistake: '項を反対側へ移すとき、係数ごと符号を変える。' };
    }
  },
  {
    id: 'eq-paren-01', skillId: 'linear-parentheses', title: 'かっこを含む方程式', difficulty: 3,
    generate() {
      const x = int(-5, 7); const a = pick([-1, 1]) * int(2, 5); const b = int(-5, 5); const c = a * (x + b);
      return { prompt: `$${a}(x ${signed(b)}) = ${c}$ を解きなさい。`, answer: x, evaluate: numericEvaluator(x),
        hints: ['最初に分配法則でかっこを外します。', `$${a}x ${signed(a * b)} = ${c}$ になります。`, 'その後は基本の一次方程式と同じです。'],
        explanation: [`$${a}(x ${signed(b)}) = ${c}$`, `$${a}x ${signed(a * b)} = ${c}$`, `$${a}x = ${c - a * b}$`, `$x = ${x}$`], commonMistake: '$a(x+b)$ では、$a$ を $x$ と $b$ の両方にかける。' };
    }
  },
  {
    id: 'eq-word-01', skillId: 'linear-word', title: '代金と個数の文章題', difficulty: 3,
    generate() {
      const cheap = int(10, 14) * 10; const expensive = int(16, 20) * 10; const totalCount = int(8, 14); const answer = int(2, totalCount - 2); const total = cheap * answer + expensive * (totalCount - answer);
      return { prompt: `1個${cheap}円のりんごと1個${expensive}円のオレンジを合わせて${totalCount}個買い、合計は${total}円でした。りんごは何個ですか。`, answer, evaluate: numericEvaluator(answer),
        hints: ['りんごの個数を $x$ 個とします。', `オレンジは $${totalCount}-x$ 個です。`, `$${cheap}x+${expensive}(${totalCount}-x)=${total}$ という式を作ります。`],
        explanation: [`りんごを $x$ 個、オレンジを $${totalCount}-x$ 個とする`, `$${cheap}x+${expensive}(${totalCount}-x)=${total}$`, `この方程式を解くと $x=${answer}$`], commonMistake: '合計個数が決まっているので、もう一方は「全体−x」と表す。' };
    }
  }
];

export const getSkill = id => skills.find(skill => skill.id === id);
export const getTemplatesForSkill = id => templates.filter(template => template.skillId === id);


// 教材追加時に、正答判定と解説用の答えが矛盾していないかを検査する。
// ブラウザの開発者コンソールと scripts/validate-problems.mjs の両方から利用できる。
export function validateProblemBank(iterations = 300) {
  const errors = [];
  for (const template of templates) {
    for (let i = 0; i < iterations; i += 1) {
      const problem = template.generate();
      const expectedInput = String(problem.answer);
      if (!problem.evaluate(expectedInput)) {
        errors.push(`${template.id}: 表示上の答え「${expectedInput}」が正解判定されません`);
        break;
      }
      if (!Array.isArray(problem.explanation) || problem.explanation.length === 0) {
        errors.push(`${template.id}: 解説がありません`);
        break;
      }
      const finalStep = String(problem.explanation.at(-1));
      const compactAnswer = expectedInput.replace(/\s+/g, '');
      if (!finalStep.replace(/\s+/g, '').includes(compactAnswer)) {
        errors.push(`${template.id}: 解説最終行「${finalStep}」と答え「${expectedInput}」が一致しません`);
        break;
      }
    }
  }
  return errors;
}
