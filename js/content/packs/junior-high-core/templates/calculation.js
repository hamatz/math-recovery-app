import {
  int,
  pick,
  signed,
  normalize,
  numericEvaluator,
  choiceEvaluator,
  gcd,
  fractionText,
  rationalEvaluator,
  coefficientExpression,
  linearExpressionEvaluator,
  compactMath,
  exactExpressionEvaluator,
  pairEvaluator,
  unorderedPairEvaluator,
  inequalityEvaluator,
  ratioEvaluator,
  normalizeSymbolsForRatio,
  linearFunctionText,
  linearFunctionEvaluator,
  slopeInterceptEvaluator,
  tableHtml,
  coordinateSvg,
  coordinateEvaluator,
  textEvaluator,
  geometrySvg,
  dataListHtml,
  histogramSvg,
  boxplotSvg
} from '../shared/math.js';

export const calculationTemplates = [
  {
    id: 'literal-times-01', skillId: 'literal-expression', title: '数量を文字式で表す', difficulty: 1,
    generate() {
      const count=int(2,9); return { prompt:`1個$x$円の商品を${count}個買った代金を、文字式で表しなさい。<br><span class="small-note">例：3x</span>`, answer:`${count}x`, evaluate:linearExpressionEvaluator(count), hints:['代金＝1個の値段×個数です。'], explanation:[`$x\\times${count}=${count}x$`,`答えは ${count}x`], commonMistake:'x円と個数を足さず、掛ける。' };
    }
  },
  {
    id: 'substitution-01', skillId: 'substitution', title: '式の値を求める', difficulty: 2,
    generate() {
      const x=int(-5,7), a=int(2,6), b=int(-8,8), answer=a*x+b;
      return { prompt:`$x=${x}$ のとき、$${a}x ${signed(b)}$ の値を求めなさい。`, answer, evaluate:numericEvaluator(answer), hints:[`式のxを(${x})に置き換えます。`], explanation:[`$${a}\\times(${x}) ${signed(b)}=${answer}$`,`答えは ${answer}`], commonMistake:'負の数を代入するときは、かっこを付ける。' };
    }
  },
  {
    id: 'monomial-mul-01', skillId: 'monomial-polynomial', title: '単項式の乗法', difficulty: 2,
    generate() {
      const a=int(2,7), b=int(2,7), answer=a*b; return { prompt:`$${a}x\\times${b}$ を簡単にしなさい。`, answer:`${answer}x`, evaluate:linearExpressionEvaluator(answer), hints:['数字どうしを掛け、xは残します。'], explanation:[`$${a}\\times${b}\\times x=${answer}x$`,`答えは ${answer}x`], commonMistake:'xを消さず、係数だけを掛ける。' };
    }
  },
  {
    id: 'eq-decimal-01', skillId: 'linear-fraction', title: '小数を含む方程式', difficulty: 3,
    generate() {
      const x=int(-6,9), a=pick([0.2,0.4,0.5,1.2,1.5]), b=int(-5,5), c=Number((a*x+b).toFixed(1));
      return { prompt:`$${a}x ${signed(b)}=${c}$ を解きなさい。`, answer:x, evaluate:numericEvaluator(x), hints:['両辺を10倍すると、小数のない方程式になります。'], explanation:[`両辺を10倍して小数をなくす`,`方程式を解くと $x=${x}$`], commonMistake:'片方だけでなく、両辺のすべての項を10倍する。' };
    }
  },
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
    id: 'eq-word-01', skillId: 'quantity-price', title: '2種類の商品を買う', difficulty: 3, pack: 'quantity-word',
    generate() {
      const cheap = int(10, 14) * 10; const expensive = int(16, 20) * 10; const totalCount = int(8, 14); const answer = int(2, totalCount - 2); const total = cheap * answer + expensive * (totalCount - answer);
      return { prompt: `1個${cheap}円のりんごと1個${expensive}円のオレンジを合わせて${totalCount}個買い、合計は${total}円でした。りんごは何個ですか。`, answer, evaluate: numericEvaluator(answer),
        hints: ['りんごの個数を $x$ 個とします。', `オレンジは $${totalCount}-x$ 個です。`, `$${cheap}x+${expensive}(${totalCount}-x)=${total}$ という式を作ります。`],
        breakdown: [
          { question: '求めるりんごの個数を何と置きますか。', options: ['$x$個', '$x$円', '$x$分'], answer: '$x$個', explanation: '求めるものは個数なので、りんごを $x$ 個と置きます。' },
          { question: `オレンジの個数はどの式で表せますか。`, options: [`${totalCount}-x`, `${totalCount}+x`, `${total}-x`], answer: `${totalCount}-x`, explanation: `全部で${totalCount}個なので、オレンジは ${totalCount}-x 個です。` },
          { question: '代金の合計を表す式はどれですか。', options: [`${cheap}x+${expensive}(${totalCount}-x)=${total}`, `${cheap}+${expensive}x=${total}`, `${cheap}x+${expensive}x=${totalCount}`], answer: `${cheap}x+${expensive}(${totalCount}-x)=${total}`, explanation: 'それぞれの「単価×個数」を足して、合計金額にします。' }
        ],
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
  },
  {
    id: 'over-shortage-01', skillId: 'over-shortage', title: '品物を分ける過不足', difficulty: 4, pack: 'quantity-word',
    generate() {
      const people = int(5, 12); const eachSmall = int(2, 4); const extra = int(1, 5); const eachLarge = eachSmall + 1; const shortage = people - extra;
      const items = eachSmall * people + extra;
      return { prompt: `何人かの子どもに折り紙を配ります。1人に${eachSmall}枚ずつ配ると${extra}枚余り、1人に${eachLarge}枚ずつ配ると${shortage}枚足りません。子どもは何人ですか。`, answer: people, unit: '人', evaluate: numericEvaluator(people),
        hints: ['子どもの人数を $x$ 人とします。', `折り紙の総数は「${eachSmall}枚ずつ配って${extra}枚余る」と「${eachLarge}枚ずつ配るには${shortage}枚足りない」の2通りで表せます。`, `$${eachSmall}x+${extra}=${eachLarge}x-${shortage}$ を解きます。`],
        breakdown: [
          { question: `${eachSmall}枚ずつ配って${extra}枚余るとき、折り紙の総数はどれですか。`, options: [`${eachSmall}x+${extra}`, `${eachSmall}x-${extra}`, `${eachSmall}+x+${extra}`], answer: `${eachSmall}x+${extra}`, explanation: '配った枚数に、余った枚数を足します。' },
          { question: `${eachLarge}枚ずつ配ると${shortage}枚足りないとき、必要な総数はどれですか。`, options: [`${eachLarge}x-${shortage}`, `${eachLarge}x+${shortage}`, `${eachLarge}+x-${shortage}`], answer: `${eachLarge}x-${shortage}`, explanation: '実際の総数は、必要な枚数より足りない分だけ少なくなります。' },
          { question: '同じ折り紙の総数を表す方程式はどれですか。', options: [`${eachSmall}x+${extra}=${eachLarge}x-${shortage}`, `${eachSmall}x-${extra}=${eachLarge}x+${shortage}`, `${eachSmall}+${extra}=${eachLarge}-${shortage}`], answer: `${eachSmall}x+${extra}=${eachLarge}x-${shortage}`, explanation: '2通りの表し方は、同じ折り紙の総数です。' }
        ],
        explanation: [`子どもの人数を $x$ 人とする`, `$${eachSmall}x+${extra}=${eachLarge}x-${shortage}$`, `$x=${people}$`, `答えは ${people}人`], commonMistake: '「余る」は配った枚数に足し、「足りない」は必要な枚数から引いて実際の総数を表す。' };
    }
  },
  {
    id: 'discount-01', skillId: 'percentage-discount', title: '割引後の値段', difficulty: 2, pack: 'percentage-word',
    generate() {
      const rate = pick([10, 20, 25, 30]); const baseUnit = rate === 25 ? 400 : 100; const price = int(5, 25) * baseUnit; const answer = price * (100-rate) / 100;
      return { prompt: `定価${price}円の商品を${rate}%引きで買います。代金はいくらですか。`, answer, unit: '円', evaluate: numericEvaluator(answer),
        hints: [`${rate}%引きは、定価の${100-rate}%を支払うという意味です。`, `$${price} \\times \\frac{${100-rate}}{100}$ を計算します。`],
        breakdown: [
          { question: `${rate}%引きでは、定価の何%を支払いますか。`, answer: String(100-rate), explanation: `100−${rate}=${100-rate}%です。` },
          { question: '支払額を求める式はどれですか。', options: [`${price}×${100-rate}÷100`, `${price}×${rate}÷100`, `${price}−${rate}`], answer: `${price}×${100-rate}÷100`, explanation: '定価に、支払う割合をかけます。' },
          { question: `${price}×${100-rate}÷100 はいくらですか。`, answer: String(answer), explanation: `${price}×${100-rate}÷100=${answer}円` }
        ],
        explanation: [`支払う割合は $100-${rate}=${100-rate}$%`, `$${price} \\times \\frac{${100-rate}}{100}=${answer}$`, `答えは ${answer}円`], commonMistake: '割引額を求めて終わらず、「実際に支払う金額」を答える。' };
    }
  },
  {
    id: 'original-price-01', skillId: 'percentage-discount', title: '割引前の定価', difficulty: 4, pack: 'percentage-word',
    generate() {
      const rate = pick([10,20,25]); const original = int(8, 30) * (rate === 25 ? 400 : 100); const paid = original*(100-rate)/100;
      return { prompt: `ある商品を${rate}%引きで買ったところ、代金は${paid}円でした。この商品の定価はいくらですか。`, answer: original, unit: '円', evaluate: numericEvaluator(original),
        hints: [`支払った${paid}円は、定価の${100-rate}%です。`, `定価を $x$ 円として、$\\frac{${100-rate}}{100}x=${paid}$ と置きます。`],
        breakdown: [
          { question: `${paid}円は定価の何%にあたりますか。`, answer: String(100-rate), explanation: `${rate}%引きなので${100-rate}%です。` },
          { question: '定価を $x$ 円とした方程式はどれですか。', options: [`${100-rate}x÷100=${paid}`, `${rate}x÷100=${paid}`, `x-${rate}=${paid}`], answer: `${100-rate}x÷100=${paid}`, explanation: '定価の支払割合が、実際の代金です。' }
        ],
        explanation: [`定価を $x$ 円とする`, `$\\frac{${100-rate}}{100}x=${paid}$`, `$x=${original}$`, `答えは ${original}円`], commonMistake: '支払額に割引率を足すのではなく、支払額が定価の何%かを考える。' };
    }
  },
  {
    id: 'salt-amount-01', skillId: 'mixture-basic', title: '食塩の量を求める', difficulty: 3, pack: 'percentage-word',
    generate() {
      const concentration = pick([5,8,10,12,15]); const solution = int(2, 10)*100; const answer = solution*concentration/100;
      return { prompt: `${concentration}%の食塩水${solution}gに含まれる食塩は何gですか。`, answer, unit: 'g', evaluate: numericEvaluator(answer),
        hints: ['食塩の量＝食塩水の重さ×濃度です。', `$${solution} \\times \\frac{${concentration}}{100}$ を計算します。`],
        breakdown: [
          { question: '濃度を小数で表すとどれですか。', options: [String(concentration/100), String(concentration), String(100/concentration)], answer: String(concentration/100), explanation: `${concentration}%=${concentration}/100=${concentration/100}` },
          { question: '食塩の量を求める式はどれですか。', options: [`${solution}×${concentration}÷100`, `${solution}÷${concentration}×100`, `${solution}+${concentration}`], answer: `${solution}×${concentration}÷100`, explanation: '食塩水全体に濃度をかけます。' }
        ],
        explanation: [`食塩の量 $=$ 食塩水の重さ $\\times$ 濃度`, `$${solution} \\times \\frac{${concentration}}{100}=${answer}$`, `答えは ${answer}g`], commonMistake: '濃度の数字をそのまま掛けず、100で割ってから使う。' };
    }
  },
  {
    id: 'salt-add-water-01', skillId: 'mixture-basic', title: '水を加えた後の濃度', difficulty: 4, pack: 'percentage-word',
    generate() {
      const initial = pick([200,300,400]); const concentration = pick([5,10,15]); const water = pick([100,200]); const salt = initial*concentration/100; const total = initial+water; const answer = salt/total*100;
      if (!Number.isInteger(answer)) return this.generate();
      return { prompt: `${concentration}%の食塩水${initial}gに水を${water}g加えました。できた食塩水の濃度は何%ですか。`, answer, unit: '%', evaluate: numericEvaluator(answer),
        hints: ['水を加えても、食塩の量は変わりません。', `最初の食塩は $${initial} \\times \\frac{${concentration}}{100}=${salt}$g。`, `全体は $${initial}+${water}=${total}$g です。`],
        breakdown: [
          { question: '水を加えた後、食塩の量は何gですか。', answer: String(salt), explanation: `水には食塩がないので、食塩は${salt}gのままです。` },
          { question: 'できた食塩水全体は何gですか。', answer: String(total), explanation: `${initial}+${water}=${total}g` },
          { question: '濃度を求める式はどれですか。', options: [`${salt}÷${total}×100`, `${total}÷${salt}×100`, `${salt}÷${initial}×100`], answer: `${salt}÷${total}×100`, explanation: '濃度＝食塩の量÷食塩水全体×100です。' }
        ],
        explanation: [`食塩は $${salt}$gのまま`, `全体は $${total}$g`, `$${salt} \\div ${total} \\times 100=${answer}$`, `答えは ${answer}%`], commonMistake: '水を加えたときは食塩の量は増えず、全体の重さだけが増える。' };
    }
  },
  {
    id: 'consecutive-numbers-01', skillId: 'number-relation', title: '連続する整数', difficulty: 3, pack: 'quantity-word',
    generate() {
      const first = int(3, 20); const count = pick([2,3]); const sum = count === 2 ? first+(first+1) : first+(first+1)+(first+2);
      return { prompt: `連続する${count}つの正の整数の和が${sum}です。最も小さい整数を求めなさい。`, answer: first, evaluate: numericEvaluator(first),
        hints: ['最も小さい整数を $x$ とします。', count === 2 ? '次の整数は $x+1$ です。' : '続く整数は $x+1$, $x+2$ です。', count === 2 ? `$x+(x+1)=${sum}$ を解きます。` : `$x+(x+1)+(x+2)=${sum}$ を解きます。`],
        breakdown: [
          { question: '最も小さい整数を $x$ とすると、次の整数はどれですか。', options: ['$x+1$', '$2x$', '$x-1$'], answer: '$x+1$', explanation: '連続する整数は1ずつ増えます。' },
          ...(count === 3 ? [{ question: '3番目の整数はどれですか。', options: ['$x+2$', '$2x+1$', '$x+3$'], answer: '$x+2$', explanation: '$x$から2つ先なので$x+2$です。' }] : [])
        ],
        explanation: [count === 2 ? `$x+(x+1)=${sum}$` : `$x+(x+1)+(x+2)=${sum}$`, `$x=${first}$`, `答えは ${first}`], commonMistake: '連続する整数を $x,2x,3x$ とせず、$x,x+1,x+2$ と表す。' };
    }
  },
  {
    id: 'simultaneous-add-01', skillId: 'simultaneous-basic', title: '加減法で連立方程式を解く', difficulty: 3,
    generate() {
      const x=int(1,8), y=int(1,8); const a=int(1,4), b=int(1,4), c=int(1,4);
      const r1=a*x+b*y, r2=c*x-b*y;
      const answer=`x=${x}, y=${y}`;
      return { prompt:`次の連立方程式を解きなさい。<br>$$\\begin{cases}${a}x+${b}y=${r1}\\\\${c}x-${b}y=${r2}\\end{cases}$$<span class="small-note">例：x=2, y=3</span>`, answer, evaluate:pairEvaluator(x,y),
        hints:['2つの式を足すと、yの項が消えます。',`$(${a}+${c})x=${r1+r2}$ です。`],
        explanation:[`2式を加えて $${a+c}x=${r1+r2}$`,`$x=${x}$`,`元の式へ代入して $y=${y}$`,`答えは ${answer}`], commonMistake:'一方の文字を消した後、求めた値を元の式へ代入してもう一方を求める。' };
    }
  },
  {
    id: 'simultaneous-substitution-01', skillId: 'simultaneous-basic', title: '代入法で連立方程式を解く', difficulty: 3,
    generate() {
      const x=int(1,9), y=int(1,9), a=int(2,5), total=x+y, result=a*x+y;
      const answer=`x=${x}, y=${y}`;
      return { prompt:`次の連立方程式を解きなさい。<br>$$\\begin{cases}x+y=${total}\\\\${a}x+y=${result}\\end{cases}$$`, answer, evaluate:pairEvaluator(x,y), hints:[`1つ目の式から $y=${total}-x$ と表せます。`,`それを2つ目の式へ代入します。`], explanation:[`$y=${total}-x$`,`$${a}x+(${total}-x)=${result}$`,`$x=${x},\ y=${y}$`,`答えは ${answer}`], commonMistake:'代入する式をかっこで囲み、符号を保つ。' };
    }
  },
  {
    id: 'simultaneous-price-01', skillId: 'simultaneous-word', title: '代金と個数を連立方程式にする', difficulty: 4, pack:'quantity-word',
    generate() {
      const x=int(2,8), y=int(2,8), p1=pick([80,100,120]), p2=pick([150,180,200]); const count=x+y, total=p1*x+p2*y;
      const answer=`x=${x}, y=${y}`;
      return { prompt:`1個${p1}円の商品Aと1個${p2}円の商品Bを合わせて${count}個買い、代金は${total}円でした。A、Bをそれぞれ何個買いましたか。<br><span class="small-note">Aをx個、Bをy個として入力：x=3, y=4</span>`, answer, evaluate:pairEvaluator(x,y), hints:['個数の合計と代金の合計で、2つの式を作ります。',`$x+y=${count}$`,`$${p1}x+${p2}y=${total}$`], breakdown:[{question:'個数の合計を表す式はどれですか。',options:[`x+y=${count}`,`${p1}x+${p2}y=${count}`,`x-y=${count}`],answer:`x+y=${count}`,explanation:'AとBの個数を足すと全体の個数になります。'}], explanation:[`$\\begin{cases}x+y=${count}\\\\${p1}x+${p2}y=${total}\\end{cases}$`,`これを解いて $x=${x},\ y=${y}$`,`答えは ${answer}`], commonMistake:'個数の式と金額の式で単位を混ぜない。' };
    }
  },
  {
    id: 'sqrt-meaning-01', skillId: 'square-root-meaning', title: '平方根を答える', difficulty: 2,
    generate() {
      const n=int(2,12), square=n*n; const answer=`${n}, -${n}`;
      return { prompt:`${square}の平方根をすべて答えなさい。<br><span class="small-note">例：3, -3</span>`, answer, evaluate:unorderedPairEvaluator(n,-n), hints:[`2乗して${square}になる数を考えます。`,`正の数と負の数の2つがあります。`], explanation:[`$${n}^2=${square}$`,`$(-${n})^2=${square}$`,`答えは ${answer}`], commonMistake:'「平方根」と聞かれたら、正と負の両方を答える。' };
    }
  },
  {
    id: 'sqrt-simplify-01', skillId: 'square-root-calc', title: '根号を簡単にする', difficulty: 3,
    generate() {
      const outside=int(2,7), inside=pick([2,3,5,6,7]); const value=outside*outside*inside; const answer=`${outside}√${inside}`;
      return { prompt:`$\\sqrt{${value}}$ を簡単にしなさい。<br><span class="small-note">例：3√2</span>`, answer, evaluate:exactExpressionEvaluator(answer,`${outside}sqrt${inside}`), hints:[`${value}を「平方数×残り」に分けます。`,`$${value}=${outside*outside}\\times${inside}$`], explanation:[`$\\sqrt{${value}}=\\sqrt{${outside*outside}\\times${inside}}$`,`$=${outside}\\sqrt{${inside}}$`,`答えは ${answer}`], commonMistake:'根号の外へ出せるのは、平方になっている因数。' };
    }
  },
  {
    id: 'sqrt-add-01', skillId: 'square-root-calc', title: '同じ根号の項をまとめる', difficulty: 3,
    generate() {
      const a=int(2,8), b=int(1,7), r=pick([2,3,5,7]); const c=a-b; const answer=c===1?`√${r}`:`${c}√${r}`;
      return { prompt:`$${a}\\sqrt{${r}}-${b}\\sqrt{${r}}$ を計算しなさい。`, answer, evaluate:exactExpressionEvaluator(answer,`${c}sqrt${r}`), hints:['根号の中が同じ項は、係数をまとめられます。'], explanation:[`$(${a}-${b})\\sqrt{${r}}$`,`$=${c}\\sqrt{${r}}$`,`答えは ${answer}`], commonMistake:'根号の中が同じか確認してから係数を計算する。' };
    }
  },
  {
    id: 'expand-binomial-01', skillId: 'expansion-basic', title: '2つの多項式を展開する', difficulty: 3,
    generate() {
      const a=int(1,7), b=int(1,7), sum=a+b, prod=a*b; const answer=`x^2+${sum}x+${prod}`;
      return { prompt:`$(x+${a})(x+${b})$ を展開しなさい。<br><span class="small-note">x²は x^2 と入力できます</span>`, answer, evaluate:exactExpressionEvaluator(answer,`x²+${sum}x+${prod}`), hints:['前のxを2項へ、後ろの数も2項へ掛けます。',`中央の項は $${a}x+${b}x$ です。`], explanation:[`$x^2+${b}x+${a}x+${prod}$`,`$=x^2+${sum}x+${prod}$`,`答えは ${answer}`], commonMistake:'4つの積を書き出し、中央の同類項をまとめる。' };
    }
  },
  {
    id: 'expand-square-01', skillId: 'expansion-formula', title: '平方の公式で展開する', difficulty: 3,
    generate() {
      const a=int(2,9), middle=2*a, last=a*a; const answer=`x^2+${middle}x+${last}`;
      return { prompt:`$(x+${a})^2$ を展開しなさい。`, answer, evaluate:exactExpressionEvaluator(answer,`x²+${middle}x+${last}`), hints:['$(x+a)^2=x^2+2ax+a^2$ を使います。'], explanation:[`$x^2+2\\times${a}x+${a}^2$`,`$=x^2+${middle}x+${last}$`,`答えは ${answer}`], commonMistake:'中央の項 $2ax$ を忘れない。' };
    }
  },
  {
    id: 'factor-common-01', skillId: 'factor-common', title: '共通因数でくくる', difficulty: 2,
    generate() {
      const g=int(2,8), a=int(2,7), b=int(1,9); const answer=`${g}(${a}x+${b})`;
      return { prompt:`$${g*a}x+${g*b}$ を因数分解しなさい。`, answer, evaluate:exactExpressionEvaluator(answer), hints:[`2つの項に共通する${g}でくくります。`], explanation:[`$${g*a}x+${g*b}=${g}(${a}x+${b})$`,`答えは ${answer}`], commonMistake:'かっこの中を再び展開して元の式になるか確認する。' };
    }
  },
  {
    id: 'factor-sum-product-01', skillId: 'factor-formula', title: '和と積から因数分解する', difficulty: 3,
    generate() {
      const a=int(1,8), b=int(1,8), sum=a+b, prod=a*b; const answer=`(x+${a})(x+${b})`;
      return { prompt:`$x^2+${sum}x+${prod}$ を因数分解しなさい。`, answer, evaluate:exactExpressionEvaluator(answer,`(x+${b})(x+${a})`), hints:[`和が${sum}、積が${prod}になる2数を探します。`,`${a}と${b}です。`], explanation:[`$x^2+${sum}x+${prod}=(x+${a})(x+${b})$`,`答えは ${answer}`], commonMistake:'中央の係数は2数の和、定数項は2数の積。' };
    }
  },
  {
    id: 'factor-difference-squares-01', skillId: 'factor-formula', title: '平方差を因数分解する', difficulty: 3,
    generate() {
      const a=int(2,12), sq=a*a; const answer=`(x-${a})(x+${a})`;
      return { prompt:`$x^2-${sq}$ を因数分解しなさい。`, answer, evaluate:exactExpressionEvaluator(answer,`(x+${a})(x-${a})`), hints:['$A^2-B^2=(A-B)(A+B)$ を使います。'], explanation:[`$x^2-${a}^2=(x-${a})(x+${a})$`,`答えは ${answer}`], commonMistake:'平方の差は、同じ2項の「差」と「和」の積になる。' };
    }
  },
  {
    id: 'quadratic-factor-01', skillId: 'quadratic-basic', title: '因数分解で二次方程式を解く', difficulty: 4,
    generate() {
      const a=int(1,8), b=int(a+1,10), sum=a+b, prod=a*b; const answer=`${a}, ${b}`;
      return { prompt:`$x^2-${sum}x+${prod}=0$ を解きなさい。<br><span class="small-note">例：2, 5</span>`, answer, evaluate:unorderedPairEvaluator(a,b), hints:[`積が${prod}、和が${sum}になる2数を探します。`,`$(x-${a})(x-${b})=0$ と因数分解できます。`], explanation:[`$(x-${a})(x-${b})=0$`,`$x=${a}$ または $x=${b}$`,`答えは ${answer}`], commonMistake:'積が0なら、どちらかの因数が0。解は2つとも答える。' };
    }
  },
  {
    id: 'quadratic-square-root-01', skillId: 'quadratic-basic', title: '平方根を使って二次方程式を解く', difficulty: 3,
    generate() {
      const a=int(2,12), sq=a*a; const answer=`${a}, -${a}`;
      return { prompt:`$x^2=${sq}$ を解きなさい。`, answer, evaluate:unorderedPairEvaluator(a,-a), hints:['2乗して${sq}になる数は正負の2つです。'], explanation:[`$x=\\pm\\sqrt{${sq}}$`,`$x=${a},\ -${a}$`,`答えは ${answer}`], commonMistake:'平方根を取るときは±を忘れない。' };
    }
  },
  {
    id: 'quadratic-formula-01', skillId: 'quadratic-formula', title: '解の公式を使う', difficulty: 5,
    generate() {
      const r1=int(1,7), r2=int(r1+1,10); const b=-(r1+r2), c=r1*r2; const answer=`${r1}, ${r2}`;
      return { prompt:`$x^2${b<0?'-':'+'}${Math.abs(b)}x+${c}=0$ を解の公式で解きなさい。`, answer, evaluate:unorderedPairEvaluator(r1,r2), invalidAnswers:[String(r1), String(r2)], hints:['$a=1$, $b='+b+'$, $c='+c+'$ を解の公式へ代入します。','判別式を先に計算します。'], explanation:[`$x=\\frac{-(${b})\\pm\\sqrt{(${b})^2-4\\times1\\times${c}}}{2}$`,`$x=${r1},\ ${r2}$`,`答えは ${answer}`], commonMistake:'係数bは符号を含めて代入する。' };
    }
  },
  {
    id: 'negative-power-01', skillId: 'negative-power', title: '負の数と累乗', difficulty: 2,
    generate() {
      const a=int(2,9), answer=-(a*a);
      return { prompt:`$-${a}^2$ を計算しなさい。`, answer, evaluate:numericEvaluator(answer), invalidAnswers:[String(a*a)],
        hints:['累乗は、先に数へ作用します。',`$-${a}^2$ は $-(${a}^2)$ という意味です。`],
        explanation:[`$-${a}^2=-(${a}\\times${a})$`,`$=${answer}$`,`答えは ${answer}`], commonMistake:'かっこがない −a² は、負の数全体を2乗するのではない。' };
    }
  },
  {
    id: 'negative-power-parentheses-01', skillId: 'negative-power', title: 'かっこを含む累乗', difficulty: 2,
    generate() {
      const a=int(2,9), answer=a*a;
      return { prompt:`$(-${a})^2$ を計算しなさい。`, answer, evaluate:numericEvaluator(answer), invalidAnswers:[String(-answer)],
        hints:['かっこの中の負の数全体を2回掛けます。'], explanation:[`$(-${a})^2=(-${a})\\times(-${a})$`,`$=${answer}$`,`答えは ${answer}`], commonMistake:'負の数を偶数回掛けると正になる。' };
    }
  },
  {
    id: 'linear-fraction-02', skillId: 'linear-fraction', title: '分数を含む一次方程式', difficulty: 4,
    generate() {
      const denominator=pick([2,3,4,5]), right=int(2,10), add=int(1,8), x=denominator*right-add;
      if (x <= 0) return this.generate();
      return { prompt:`$\\frac{x+${add}}{${denominator}}=${right}$ を解きなさい。`, answer:x, evaluate:numericEvaluator(x), invalidAnswers:[String(right-add/denominator), String(right-add)],
        hints:[`両辺に${denominator}を掛けて分母を払います。`,`$x+${add}=${denominator*right}$ です。`], explanation:[`$x+${add}=${denominator*right}$`,`$x=${x}$`,`答えは ${x}`], commonMistake:'分母を払うときは、右辺にも同じ数を掛ける。' };
    }
  },
  {
    id: 'inequality-read-01', skillId: 'inequality-basic', title: '数の範囲を不等式で表す', difficulty: 2,
    generate() {
      const boundary=int(-6,8), inclusive=Math.random()<.5, greater=Math.random()<.5;
      const op=greater?(inclusive?'>=':'>'):(inclusive?'<=':'<'); const phrase=greater?(inclusive?'以上':'より大きい'):(inclusive?'以下':'より小さい'); const answer=`x${op}${boundary}`;
      const wrong=greater?`x<${boundary}`:`x>${boundary}`;
      return { prompt:`「$x$ は ${boundary} ${phrase}」を不等式で表しなさい。<br><span class="small-note">例：x>=3</span>`, answer, evaluate:inequalityEvaluator('x',op,boundary), invalidAnswers:[wrong],
        hints:[inclusive?'「以上・以下」は境界を含みます。':'「より大きい・より小さい」は境界を含みません。'], explanation:[`範囲を不等式にすると $${answer.replace('>=','\\ge ').replace('<=','\\le ')}$`,`答えは ${answer}`], commonMistake:'以上・以下では等号を付け、大小の向きも確認する。' };
    }
  },
  {
    id: 'inequality-negative-01', skillId: 'inequality-solve', title: '負の数で割る一次不等式', difficulty: 4,
    generate() {
      const k=int(2,8), boundary=int(-5,8), rhs=-k*boundary, answer=`x>${boundary}`;
      return { prompt:`$-${k}x<${rhs}$ を解きなさい。`, answer, evaluate:inequalityEvaluator('x','>',boundary), invalidAnswers:[`x<${boundary}`],
        hints:[`両辺を $-${k}$ で割ります。`,'負の数で割ると、不等号の向きが逆になります。'], explanation:[`$x>${boundary}$`,`答えは ${answer}`], commonMistake:'負の数を掛ける・割るときは不等号を反転する。' };
    }
  },
  {
    id: 'simultaneous-speed-01', skillId: 'simultaneous-word', title: '速さを連立方程式で求める', difficulty: 5, pack:'speed-word',
    generate() {
      const walk=pick([50,60,70]), bike=walk*3, t1=int(2,5), t2=t1+int(2,4), distance=walk*t1+bike*t2;
      const answer=`x=${walk}, y=${bike}`;
      return { prompt:`Aさんは毎分$x$mで${t1}分、続いて自転車で毎分$y$mで${t2}分進み、合計${distance}m進みました。また、$y$は$x$の3倍です。$x,y$を求めなさい。<br><span class="small-note">x=60, y=180 のように入力</span>`, answer, evaluate:pairEvaluator(walk,bike), invalidAnswers:[`x=${bike}, y=${walk}`],
        hints:[`距離の式は $${t1}x+${t2}y=${distance}$ です。`,'もう1つは $y=3x$ です。'], breakdown:[{question:'歩く速さをx、自転車の速さをyとすると、距離の式はどれですか。',options:[`${t1}x+${t2}y=${distance}`,`${t2}x+${t1}y=${distance}`,`x+y=${distance}`],answer:`${t1}x+${t2}y=${distance}`,explanation:'それぞれの速さ×時間を足して全距離にします。'},{question:'自転車の速さが歩く速さの3倍である式はどれですか。',options:['y=3x','x=3y','x+y=3'],answer:'y=3x',explanation:'yがxの3倍です。'}], explanation:[`$\begin{cases}${t1}x+${t2}y=${distance}\\y=3x\end{cases}$`,`代入して $x=${walk},\ y=${bike}$`,`答えは ${answer}`], commonMistake:'xとyが何の速さかを最後まで対応させる。' };
    }
  },
  {
    id: 'quadratic-rectangle-01', skillId: 'quadratic-word', title: '長方形の辺を二次方程式で求める', difficulty: 5,
    generate() {
      const short=int(3,12), diff=int(2,7), long=short+diff, area=short*long;
      return { prompt:`縦より横が${diff}cm長い長方形の面積が${area}cm²です。縦の長さを求めなさい。`, answer:short, unit:'cm', evaluate:numericEvaluator(short), invalidAnswers:[String(long), String(-long)],
        hints:[`縦を $x$ cmとすると、横は $x+${diff}$ cmです。`,`面積から $x(x+${diff})=${area}$ と置きます。`], breakdown:[{question:'縦をx cmとしたとき、横はどれですか。',options:[`x+${diff}`,`x-${diff}`,`${diff}x`],answer:`x+${diff}`,explanation:'横は縦より指定された長さだけ長い。'}], explanation:[`$x(x+${diff})=${area}$`,`$x^2+${diff}x-${area}=0$`,`$(x-${short})(x+${long})=0$`,`長さなので $x=${short}$`,`答えは ${short}`], commonMistake:'二次方程式の負の解は、長さとして不適切なので除く。' };
    }
  },
  {
    id: 'age-relation-01', skillId: 'linear-word', title: '年齢の関係を方程式にする', difficulty: 3, pack: 'quantity-word',
    generate() {
      const younger=int(10,16), gap=int(3,8), older=younger+gap, years=int(2,6), futureSum=older+younger+2*years;
      return { prompt:`姉は妹より${gap}歳年上です。${years}年後の2人の年齢の合計は${futureSum}歳になります。現在の妹の年齢を求めなさい。`, answer:younger, unit:'歳', evaluate:numericEvaluator(younger), invalidAnswers:[older,younger+years],
        hints:['現在の妹の年齢を $x$ 歳とします。',`現在の姉は $x+${gap}$ 歳です。`,`$${years}$年後は、それぞれの年齢に${years}を足します。`],
        breakdown:[
          {question:'現在の妹を $x$ 歳とすると、現在の姉は何歳ですか。',options:[`x+${gap}`,`x-${gap}`,`${gap}x`],answer:`x+${gap}`,explanation:`姉は妹より${gap}歳年上です。`},
          {question:`${years}年後の妹の年齢はどれですか。`,options:[`x+${years}`,`x-${years}`,`${years}x`],answer:`x+${years}`,explanation:'経過した年数を現在の年齢へ足します。'},
          {question:'2人の年齢の合計を表す方程式はどれですか。',options:[`(x+${years})+(x+${gap+years})=${futureSum}`,`x+(x+${gap})=${futureSum}`,`(x+${years})(x+${gap+years})=${futureSum}`],answer:`(x+${years})+(x+${gap+years})=${futureSum}`,explanation:'同じ時点である「数年後」の2人の年齢を足します。'}
        ],
        explanation:[`妹を $x$ 歳とすると、${years}年後は $x+${years}$ 歳`,`姉の${years}年後は $x+${gap+years}$ 歳`,`$(x+${years})+(x+${gap+years})=${futureSum}$`,`$x=${younger}$`,`答えは ${younger}`], commonMistake:'現在と数年後の年齢を同じ式の中で混ぜず、同じ時点どうしを比べる。' };
    }
  },
  {
    id: 'average-missing-01', skillId: 'linear-word', title: '平均から不足する値を求める', difficulty: 3, pack: 'quantity-word',
    generate() {
      const count=5, average=int(55,85), values=[int(40,90),int(40,90),int(40,90),int(40,90)];
      const missing=average*count-values.reduce((a,b)=>a+b,0);
      if (missing<20 || missing>100) return this.generate();
      return {prompt:`5回のテストの平均点は${average}点でした。最初の4回の点数が${values.join('点、')}点のとき、5回目は何点ですか。`,answer:missing,unit:'点',evaluate:numericEvaluator(missing),invalidAnswers:[average*count,values.reduce((a,b)=>a+b,0)],
        hints:['平均×個数で、5回分の合計点を求めます。','その合計から、分かっている4回分を引きます。'],
        breakdown:[
          {question:'5回分の合計点を求める式はどれですか。',options:[`${average}×5`,`${average}÷5`,`${average}+5`],answer:`${average}×5`,explanation:'平均＝合計÷個数なので、合計＝平均×個数です。'},
          {question:'5回目の点数を求めるにはどうしますか。',options:['5回分の合計−最初の4回の合計','最初の4回の合計÷4','5回分の合計＋最初の4回の合計'],answer:'5回分の合計−最初の4回の合計',explanation:'全体から分かっている部分を引きます。'}
        ],
        explanation:[`5回分の合計は $${average}\\times5=${average*count}$`,`最初の4回の合計は $${values.join('+')}=${values.reduce((a,b)=>a+b,0)}$`,`$${average*count}-${values.reduce((a,b)=>a+b,0)}=${missing}$`,`答えは ${missing}`],commonMistake:'平均点そのものを合計と考えず、まず平均×回数で全体を求める。'};
    }
  },
  {
    id: 'two-digit-number-01', skillId: 'simultaneous-word', title: '2桁の整数を連立方程式で求める', difficulty: 5, pack: 'quantity-word',
    generate() {
      const tens=int(2,8), ones=int(1,9); if(tens===ones) return this.generate();
      const number=10*tens+ones, reversed=10*ones+tens, sum=tens+ones, diff=Math.abs(number-reversed), larger=number>reversed?'もとの数':'数字を入れ替えた数';
      const answer=number;
      return {prompt:`十の位と一の位の和が${sum}である2桁の整数があります。${larger}は、もう一方より${diff}大きくなります。もとの整数を求めなさい。`,answer,evaluate:numericEvaluator(answer),invalidAnswers:[reversed,sum],
        hints:['十の位を $x$、一の位を $y$ とします。','もとの整数は $10x+y$、数字を入れ替えると $10y+x$ です。',`位の和から $x+y=${sum}$ を作ります。`],
        breakdown:[
          {question:'十の位をx、一の位をyとすると、もとの整数はどれですか。',options:['10x+y','x+10y','xy'],answer:'10x+y',explanation:'十の位の数字は10倍して表します。'},
          {question:'数字を入れ替えた整数はどれですか。',options:['10y+x','10x+y','x+y'],answer:'10y+x',explanation:'今度はyが十の位になります。'},
          {question:'位の数字の和を表す式はどれですか。',options:[`x+y=${sum}`,`10x+y=${sum}`,`xy=${sum}`],answer:`x+y=${sum}`,explanation:'数字そのものの和なのでx+yです。'}
        ],
        explanation:[`$x+y=${sum}$`,`もとの数は $10x+y$、入れ替えた数は $10y+x$`,`条件から $x=${tens},\\ y=${ones}$`,`もとの整数は $10\\times${tens}+${ones}=${number}$`,`答えは ${answer}`],commonMistake:'2桁の数をx+yとせず、十の位を10倍して10x+yと表す。'};
    }
  },
  {
    id: 'ratio-distribution-01', skillId: 'percentage-discount', title: '比に分けて配分する', difficulty: 3, pack: 'percentage-word',
    generate() {
      const a=int(2,6), b=int(2,7), unit=int(20,80), total=(a+b)*unit, answer=a*unit;
      return {prompt:`${total}円をAさんとBさんで $${a}:${b}$ に分けます。Aさんは何円受け取りますか。`,answer,unit:'円',evaluate:numericEvaluator(answer),invalidAnswers:[total*a/b,total/a],
        hints:[`比の合計は $${a}+${b}=${a+b}$ です。`,`1つ分は $${total}\\div${a+b}=${unit}$ 円です。`,`Aさんはその${a}つ分です。`],
        breakdown:[
          {question:'比の全体はいくつ分ですか。',answer:String(a+b),explanation:`${a}+${b}=${a+b}です。`},
          {question:'1つ分を求める式はどれですか。',options:[`${total}÷${a+b}`,`${total}÷${a}`,`${total}×${a}`],answer:`${total}÷${a+b}`,explanation:'全体を比の合計で割ります。'}
        ],
        explanation:[`比の合計は $${a+b}$`,`1つ分は $${total}\\div${a+b}=${unit}$`,`Aさんは $${unit}\\times${a}=${answer}$`,`答えは ${answer}`],commonMistake:'全体をAの比だけで割らず、まず比の合計で1つ分を求める。'};
    }
  },
  {
    id: 'percent-change-01', skillId: 'percentage-discount', title: '増加後・減少後の量', difficulty: 3, pack: 'percentage-word',
    generate() {
      const original=int(5,30)*100, rate=pick([10,15,20,25,30]), increase=Math.random()<.5, factor=increase?(100+rate):(100-rate), answer=original*factor/100;
      const word=increase?'増えました':'減りました';
      return {prompt:`ある商品の価格は${original}円でした。${rate}%${word}。新しい価格はいくらですか。`,answer,unit:'円',evaluate:numericEvaluator(answer),invalidAnswers:[original*rate/100,increase?original-original*rate/100:original+original*rate/100],
        hints:[increase?`増加後はもとの${100+rate}%です。`:`減少後はもとの${100-rate}%です。`,`$${original}\\times\\frac{${factor}}{100}$ を計算します。`],
        breakdown:[
          {question:'新しい価格は、もとの価格の何%ですか。',options:[`${factor}%`,`${rate}%`,`${100}%`],answer:`${factor}%`,explanation:increase?'増えた分を100%へ足します。':'減った分を100%から引きます。'},
          {question:'新しい価格を求める式はどれですか。',options:[`${original}×${factor}÷100`,`${original}×${rate}÷100`,`${original}÷${factor}×100`],answer:`${original}×${factor}÷100`,explanation:'もとの価格に、増減後の割合を掛けます。'}
        ],
        explanation:[`増減後はもとの $${factor}%$`,`$${original}\\times\\frac{${factor}}{100}=${answer}$`,`答えは ${answer}`],commonMistake:'変化した部分だけでなく、変化後の全体を答える。'};
    }
  },
  {
    id: 'salt-mix-01', skillId: 'mixture-basic', title: '2種類の食塩水を混ぜる', difficulty: 5, pack: 'percentage-word',
    generate() {
      const w1=pick([100,200,300]), w2=pick([100,200,300]), c1=pick([4,6,8,10]), c2=pick([12,14,16,18]);
      const salt1=w1*c1/100, salt2=w2*c2/100, total=w1+w2, answer=(salt1+salt2)/total*100;
      if(!Number.isInteger(answer)) return this.generate();
      return {prompt:`${c1}%の食塩水${w1}gと、${c2}%の食塩水${w2}gを混ぜました。できた食塩水の濃度は何%ですか。`,answer,unit:'%',evaluate:numericEvaluator(answer),invalidAnswers:[(c1+c2)/2,c1+c2],
        hints:['濃度を直接平均せず、まずそれぞれの食塩の量を求めます。',`1つ目の食塩は $${w1}\\times${c1}\\div100=${salt1}$g。`,`2つ目の食塩は $${w2}\\times${c2}\\div100=${salt2}$g。`],
        breakdown:[
          {question:'混ぜた後の食塩の量は何gですか。',answer:String(salt1+salt2),explanation:`${salt1}+${salt2}=${salt1+salt2}gです。`},
          {question:'混ぜた後の食塩水全体は何gですか。',answer:String(total),explanation:`${w1}+${w2}=${total}gです。`},
          {question:'濃度を求める式はどれですか。',options:[`${salt1+salt2}÷${total}×100`,`${c1}+${c2}÷2`,`${total}÷${salt1+salt2}×100`],answer:`${salt1+salt2}÷${total}×100`,explanation:'食塩の合計÷食塩水全体×100です。'}
        ],
        explanation:[`食塩は $${salt1}+${salt2}=${salt1+salt2}$g`,`全体は $${total}$g`,`$${salt1+salt2}\\div${total}\\times100=${answer}$`,`答えは ${answer}`],commonMistake:'重さが違う場合、濃度どうしを単純に平均しない。'};
    }
  },
  {
    id: 'train-tunnel-01', skillId: 'speed-basic', title: '電車がトンネルを通過する', difficulty: 4, pack: 'speed-word',
    generate() {
      const train=pick([80,100,120,150]), tunnel=pick([300,400,500,600]), seconds=pick([20,25,30,40]);
      const total=train+tunnel, speed=total/seconds;
      if(!Number.isInteger(speed)) return this.generate();
      return {prompt:`長さ${train}mの電車が、長さ${tunnel}mのトンネルに入り始めてから完全に出るまで${seconds}秒かかりました。電車の速さは毎秒何mですか。`,answer:speed,unit:'m',evaluate:numericEvaluator(speed),invalidAnswers:[tunnel/seconds,train/seconds],
        hints:['先頭が進む距離は、トンネルの長さだけではありません。','電車が完全に出るまで、先頭は「トンネル＋電車の長さ」だけ進みます。'],
        breakdown:[
          {question:'電車の先頭が進む距離は何mですか。',answer:String(total),explanation:`${tunnel}+${train}=${total}mです。`},
          {question:'速さを求める式はどれですか。',options:[`${total}÷${seconds}`,`${tunnel}÷${seconds}`,`${seconds}÷${total}`],answer:`${total}÷${seconds}`,explanation:'速さ＝距離÷時間です。'}
        ],
        explanation:[`先頭が進む距離は $${tunnel}+${train}=${total}$m`,`$${total}\\div${seconds}=${speed}$`,`答えは ${speed}`],commonMistake:'トンネルの長さだけでなく、電車自身の長さも進む距離に加える。'};
    }
  },
  {
    id: 'round-trip-speed-01', skillId: 'simultaneous-word', title: '往復の速さと合計時間', difficulty: 5, pack: 'speed-word',
    generate() {
      const distance=pick([6,8,10,12]), out=pick([3,4,5,6]), back=pick([4,5,6,8]);
      if(distance%out || distance%back || out===back) return this.generate();
      const total=distance/out+distance/back;
      return {prompt:`家から目的地まで${distance}kmあります。行きは時速${out}km、帰りは時速${back}kmで移動しました。往復にかかった時間は合計何時間ですか。`,answer:total,unit:'時間',evaluate:numericEvaluator(total),invalidAnswers:[2*distance/((out+back)/2),distance/(out+back)],
        hints:['行きと帰りの時間を別々に求めます。','時間＝距離÷速さです。','最後に2つの時間を足します。'],
        breakdown:[
          {question:'行きにかかる時間は何時間ですか。',answer:String(distance/out),explanation:`${distance}÷${out}=${distance/out}時間です。`},
          {question:'帰りにかかる時間は何時間ですか。',answer:String(distance/back),explanation:`${distance}÷${back}=${distance/back}時間です。`},
          {question:'往復時間を求めるにはどうしますか。',options:['行きの時間＋帰りの時間','往復距離÷速さの平均','速さの差で距離を割る'],answer:'行きの時間＋帰りの時間',explanation:'速さが異なるので、それぞれの時間を足します。'}
        ],
        explanation:[`行きは $${distance}\\div${out}=${distance/out}$時間`,`帰りは $${distance}\\div${back}=${distance/back}$時間`,`合計は $${distance/out}+${distance/back}=${total}$時間`,`答えは ${total}`],commonMistake:'速さを単純平均せず、行きと帰りの時間を別々に求める。'};
    }
  }
];
