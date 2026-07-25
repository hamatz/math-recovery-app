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
  { id: 'linear-word', grade: '中1', title: '一次方程式の文章題', subtitle: '何をxとするか決める', prerequisites: ['linear-basic'] },
  { id: 'speed-basic', grade: '中1', title: '速さ・時間・距離', subtitle: '3つの量の関係を整理する', prerequisites: ['negative-mul'] },
  { id: 'speed-chase', grade: '中1', title: '追いつきの文章題', subtitle: '最初の差を速さの差で縮める', prerequisites: ['speed-basic', 'linear-basic'] },
  { id: 'speed-meet', grade: '中1', title: '出会いの文章題', subtitle: '反対方向では速さを足す', prerequisites: ['speed-basic'] },
  { id: 'speed-circle', grade: '中1', title: '池・周回の文章題', subtitle: '1周分と相対速度を見抜く', prerequisites: ['speed-meet'] }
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
  },
  {
    id: 'speed-basic-01', skillId: 'speed-basic', title: '速さ・時間・距離の基本', difficulty: 2, pack: 'speed-word',
    generate() {
      const speed = pick([50, 60, 70, 80, 90]); const answer = int(4, 12); const distance = speed * answer;
      return { prompt: `毎分${speed}mの速さで${distance}m進みます。かかる時間は何分ですか。`, answer, unit: '分', evaluate: numericEvaluator(answer),
        hints: ['時間は「距離 ÷ 速さ」で求めます。', `$${distance} \\div ${speed}$ を計算しよう。`],
        breakdown: [
          { question: '求めるものはどれですか。', options: ['距離', '速さ', '時間'], answer: '時間', explanation: '問題は「何分」と聞いているので、求めるものは時間です。' },
          { question: '時間を求める式はどれですか。', options: ['距離 ÷ 速さ', '速さ ÷ 距離', '距離 × 速さ'], answer: '距離 ÷ 速さ', explanation: '時間＝距離÷速さです。' },
          { question: `${distance} ÷ ${speed} はいくつですか。`, answer: String(answer), explanation: `${distance} ÷ ${speed} = ${answer}` }
        ],
        explanation: [`時間 $=$ 距離 $\\div$ 速さ`, `$${distance} \\div ${speed} = ${answer}$`, `答えは ${answer}分`], commonMistake: '「何分」と聞かれているので、距離を速さで割る。' };
    }
  },
  {
    id: 'speed-chase-01', skillId: 'speed-chase', title: '後から出発して追いつく', difficulty: 3, pack: 'speed-word',
    generate() {
      const cases = [
        [60,10,180,5],[60,12,150,8],[70,8,140,8],[50,12,125,8],[80,9,200,6],[60,15,150,10]
      ];
      const [walk, delay, bike, answer] = pick(cases); const lead = walk * delay; const close = bike - walk;
      return { prompt: `妹は家を出て、毎分${walk}mの速さで歩いています。${delay}分後、姉が同じ道を毎分${bike}mの自転車で追いかけました。姉は出発してから何分後に妹に追いつきますか。`, answer, unit: '分', evaluate: numericEvaluator(answer),
        hints: ['まず、姉が出発した時点で妹が何m先にいるか求めます。', `最初の差は $${walk} \\times ${delay} = ${lead}$m です。`, `1分に縮まる距離は $${bike}-${walk}=${close}$m。最初の差をこれで割ります。`],
        breakdown: [
          { question: '先に出発したのはどちらですか。', options: ['妹', '姉'], answer: '妹', explanation: '妹が先に歩き始め、姉があとから追いかけます。' },
          { question: `姉が出るまでに、妹は何m先へ進みましたか。`, answer: String(lead), explanation: `${walk} × ${delay} = ${lead}m` },
          { question: '2人の距離は1分に何m縮まりますか。', answer: String(close), explanation: `${bike} − ${walk} = ${close}m` },
          { question: `${lead}mの差が、1分に${close}mずつ縮まります。何分かかりますか。`, answer: String(answer), explanation: `${lead} ÷ ${close} = ${answer}分` }
        ],
        explanation: [`姉が出るまでの距離の差：$${walk} \\times ${delay}=${lead}$m`, `1分で縮まる距離：$${bike}-${walk}=${close}$m`, `$${lead} \\div ${close}=${answer}$`, `答えは ${answer}分後`], commonMistake: '追いつきでは、速さを足さず「速さの差」を使う。問いは姉が出発してからの時間です。' };
    }
  },
  {
    id: 'speed-meet-01', skillId: 'speed-meet', title: '反対方向から出会う', difficulty: 3, pack: 'speed-word',
    generate() {
      const a = pick([50,60,70,80]); const b = pick([40,50,60,70]); const answer = int(5,12); const distance = (a+b)*answer;
      return { prompt: `${distance}m離れた2地点から、AさんとBさんが向かい合って同時に出発しました。Aさんは毎分${a}m、Bさんは毎分${b}mで歩きます。何分後に出会いますか。`, answer, unit: '分', evaluate: numericEvaluator(answer),
        hints: ['向かい合うので、2人が進む距離を合わせます。', `1分に縮まる距離は $${a}+${b}=${a+b}$m です。`, `全体の距離を、1分に縮まる距離で割ります。`],
        breakdown: [
          { question: '2人の間の距離は、1分に何m縮まりますか。', answer: String(a+b), explanation: `反対方向から近づくので ${a}+${b}=${a+b}m` },
          { question: '速さを足す理由として正しいものはどれですか。', options: ['2人とも間の距離を縮めるから', 'Aさんの方が速いから', '同じ場所から出るから'], answer: '2人とも間の距離を縮めるから', explanation: '2人が進んだ距離の合計だけ、間の距離が縮まります。' },
          { question: `${distance} ÷ ${a+b} はいくつですか。`, answer: String(answer), explanation: `${distance} ÷ ${a+b} = ${answer}分` }
        ],
        explanation: [`1分で縮まる距離：$${a}+${b}=${a+b}$m`, `$${distance} \\div ${a+b}=${answer}$`, `答えは ${answer}分後`], commonMistake: '反対方向から近づくときは、速さの和を使う。' };
    }
  },
  {
    id: 'speed-circle-opposite-01', skillId: 'speed-circle', title: '池を逆方向に回って出会う', difficulty: 4, pack: 'speed-word',
    generate() {
      const a = pick([60,70,80]); const b = pick([50,60,70]); const answer = int(6,12); const circumference = (a+b)*answer;
      return { prompt: `周囲${circumference}mの池があります。AさんとBさんが同じ場所から同時に出発し、池の周りを反対方向に歩きます。Aさんは毎分${a}m、Bさんは毎分${b}mです。初めて出会うのは何分後ですか。`, answer, unit: '分', evaluate: numericEvaluator(answer),
        hints: ['反対方向なので、1分間に進む距離を足します。', '初めて出会うとき、2人が進んだ距離の合計は池1周分です。', `$${circumference} \\div (${a}+${b})$ を計算します。`],
        breakdown: [
          { question: '初めて出会うとき、2人が進んだ距離の合計は池の何周分ですか。', options: ['半周分', '1周分', '2周分'], answer: '1周分', explanation: '同じ場所から逆向きに進み、2人の進んだ距離を合わせると1周になります。' },
          { question: '1分間に2人が進む距離の合計は何mですか。', answer: String(a+b), explanation: `${a}+${b}=${a+b}m` },
          { question: `${circumference} ÷ ${a+b} はいくつですか。`, answer: String(answer), explanation: `${circumference} ÷ ${a+b}=${answer}分` }
        ],
        explanation: [`初めて出会うまでに2人が進む合計は1周分`, `1分の合計：$${a}+${b}=${a+b}$m`, `$${circumference} \\div ${a+b}=${answer}$`, `答えは ${answer}分後`], commonMistake: '同じ場所から逆方向へ進む場合、初めて出会うまでの合計距離は半周ではなく1周分。' };
    }
  },
  {
    id: 'speed-circle-same-01', skillId: 'speed-circle', title: '池を同じ方向に回って追いつく', difficulty: 4, pack: 'speed-word',
    generate() {
      const slow = pick([50,60,70]); const diff = pick([20,30,40]); const fast = slow+diff; const answer = int(8,15); const circumference = diff*answer;
      return { prompt: `周囲${circumference}mの池の同じ場所から、AさんとBさんが同時に同じ方向へ歩き始めます。Aさんは毎分${fast}m、Bさんは毎分${slow}mです。Aさんが初めてBさんに追いつくのは何分後ですか。`, answer, unit: '分', evaluate: numericEvaluator(answer),
        hints: ['同じ場所から同方向なので、AさんがBさんより1周多く進んだときに追いつきます。', `1分に広がる進んだ距離の差は $${fast}-${slow}=${diff}$m です。`, `1周分の差がつく時間は $${circumference} \\div ${diff}$ です。`],
        breakdown: [
          { question: 'Aさんが初めて追いつくとき、AさんはBさんよりどれだけ多く進んでいますか。', options: ['半周分', '1周分', '2周分'], answer: '1周分', explanation: '同じ場所に再び並ぶには、速いAさんがちょうど1周分多く進みます。' },
          { question: '1分に進む距離の差は何mですか。', answer: String(diff), explanation: `${fast}−${slow}=${diff}m` },
          { question: `${circumference} ÷ ${diff} はいくつですか。`, answer: String(answer), explanation: `${circumference}÷${diff}=${answer}分` }
        ],
        explanation: [`追いつくときの進んだ距離の差は1周分`, `1分の差：$${fast}-${slow}=${diff}$m`, `$${circumference} \\div ${diff}=${answer}$`, `答えは ${answer}分後`], commonMistake: '同じ方向では速さの和ではなく差を使う。追いつくときの距離の差は1周分。' };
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
      const displayStrings = [
        problem.prompt,
        ...(problem.hints || []),
        ...(problem.explanation || []),
        ...((problem.breakdown || []).flatMap(step => [step.question, step.explanation]))
      ].filter(value => typeof value === 'string');
      const malformedMath = displayStrings.find(value => /(?:^|[^A-Za-z])imes(?:[^A-Za-z]|$)|(?:^|[^\\A-Za-z])div(?:[^A-Za-z]|$)|\t+imes/.test(value));
      if (malformedMath) {
        errors.push(`${template.id}: 数式コマンドが崩れています「${malformedMath}」`);
        break;
      }
    }
  }
  return errors;
}
