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

export const bridgeTemplates = [
  {
    id: 'whole-order-01', skillId: 'whole-four-operations', title: '整数の計算順序', difficulty: 1,
    generate() {
      const a = int(2, 9); const b = int(2, 9); const c = int(2, 6); const answer = a + b * c;
      return { prompt: `$${a}+${b}\\times${c}$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['たし算より先に、かけ算を計算します。', `$${b}\\times${c}=${b*c}$ です。`],
        explanation: [`$${a}+${b}\\times${c}$`, `$=${a}+${b*c}$`, `$=${answer}$`], commonMistake: '左から順番ではなく、かけ算・わり算を先に計算する。' };
    }
  },
  {
    id: 'whole-parentheses-01', skillId: 'whole-four-operations', title: 'かっこを含む整数計算', difficulty: 1,
    generate() {
      const a = int(2, 8); const b = int(2, 8); const c = int(2, 6); const answer = (a+b)*c;
      return { prompt: `$(${a}+${b})\\times${c}$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['最初にかっこの中を計算します。', `$${a}+${b}=${a+b}$ です。`],
        explanation: [`$(${a}+${b})\\times${c}$`, `$=${a+b}\\times${c}$`, `$=${answer}$`], commonMistake: 'かっこの中を最初に計算する。' };
    }
  },
  {
    id: 'decimal-add-01', skillId: 'decimal-four-operations', title: '小数のたし算・ひき算', difficulty: 1,
    generate() {
      const a = int(11, 99)/10; const b = int(11, 89)/10; const subtract = Math.random() < .5;
      const left = subtract ? Math.max(a,b) : a; const right = subtract ? Math.min(a,b) : b;
      const answer = Number((subtract ? left-right : left+right).toFixed(1));
      return { prompt: `$${left.toFixed(1)} ${subtract?'-':'+'} ${right.toFixed(1)}$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['小数点の位置を縦にそろえて計算します。'], explanation: [`$${left.toFixed(1)} ${subtract?'-':'+'} ${right.toFixed(1)}=${answer}$`], commonMistake: '末尾ではなく、小数点の位置をそろえる。' };
    }
  },
  {
    id: 'decimal-mul-01', skillId: 'decimal-four-operations', title: '小数のかけ算', difficulty: 2,
    generate() {
      const a = int(12, 48)/10; const b = int(2, 9); const answer = Number((a*b).toFixed(1));
      return { prompt: `$${a.toFixed(1)}\\times${b}$ を計算しなさい。`, answer, evaluate: numericEvaluator(answer),
        hints: ['いったん小数点を無視して整数として掛け、最後に小数点を戻します。'], explanation: [`$${a.toFixed(1)}\\times${b}=${answer}$`], commonMistake: '答えの小数点の位置を確認する。' };
    }
  },
  {
    id: 'fraction-reduce-01', skillId: 'fraction-meaning', title: '分数を約分する', difficulty: 1,
    generate() {
      const baseN = int(1,8); const baseD = int(baseN+1,10); const k = int(2,6); const answer = fractionText(baseN,baseD);
      return { prompt: `$\\frac{${baseN*k}}{${baseD*k}}$ を約分しなさい。<br><span class="small-note">例：$\\frac{2}{3}$ は 2/3 と入力</span>`, answer, evaluate: rationalEvaluator(baseN,baseD),
        hints: [`分子と分母をともに${k}で割れます。`], explanation: [`$\\frac{${baseN*k}}{${baseD*k}}=\\frac{${baseN}}{${baseD}}$`, `答えは ${answer}`], commonMistake: '分子と分母を同じ数で割る。' };
    }
  },
  {
    id: 'fraction-add-01', skillId: 'fraction-four-operations', title: '分数のたし算', difficulty: 2,
    generate() {
      const d1 = pick([2,3,4,5,6]); const d2 = pick([2,3,4,5,6]); const n1=int(1,d1-1); const n2=int(1,d2-1);
      const numerator=n1*d2+n2*d1, denominator=d1*d2, answer=fractionText(numerator,denominator);
      return { prompt: `$\\frac{${n1}}{${d1}}+\\frac{${n2}}{${d2}}$ を計算しなさい。`, answer, evaluate:rationalEvaluator(numerator,denominator),
        hints:['分母が違うときは、まず通分します。'], explanation:[`$\\frac{${n1}}{${d1}}+\\frac{${n2}}{${d2}}=\\frac{${numerator}}{${denominator}}$`,`約分して ${answer}`], commonMistake:'分母どうしを足さず、通分してから分子を足す。' };
    }
  },
  {
    id: 'fraction-mul-01', skillId: 'fraction-four-operations', title: '分数のかけ算', difficulty: 2,
    generate() {
      const d1=int(2,8), d2=int(2,8), n1=int(1,d1), n2=int(1,d2); const numerator=n1*n2, denominator=d1*d2, answer=fractionText(numerator,denominator);
      return { prompt:`$\\frac{${n1}}{${d1}}\\times\\frac{${n2}}{${d2}}$ を計算しなさい。`, answer, evaluate:rationalEvaluator(numerator,denominator), hints:['分子どうし、分母どうしを掛け、約分します。'], explanation:[`$\\frac{${n1*n2}}{${d1*d2}}$`,`約分して ${answer}`], commonMistake:'たし算と違い、通分は必要ありません。' };
    }
  },
  {
    id: 'percent-decimal-01', skillId: 'percentage-basic', title: '百分率を小数に直す', difficulty: 1,
    generate() {
      const rate=pick([5,8,10,12,15,20,25,30,40,75]); const answer=rate/100;
      return { prompt:`${rate}%を小数で表しなさい。`, answer, evaluate:numericEvaluator(answer), hints:['%は「100分のいくつ」という意味です。',`${rate}÷100を計算します。`], explanation:[`${rate}%=${rate}÷100=${answer}`], commonMistake:'10%を0.1、1%を0.01と表す。' };
    }
  },
  {
    id: 'percent-part-01', skillId: 'percentage-basic', title: '割合から部分を求める', difficulty: 2,
    generate() {
      const rate=pick([10,20,25,30,40,50]); const whole=int(2,20)*(rate===25?400:100); const answer=whole*rate/100;
      return { prompt:`${whole}の${rate}%はいくつですか。`, answer, evaluate:numericEvaluator(answer), hints:['比べる量＝もとにする量×割合です。',`$${whole}\\times\\frac{${rate}}{100}$ を計算します。`], explanation:[`$${whole}\\times\\frac{${rate}}{100}=${answer}$`,`答えは ${answer}`], commonMistake:'%をそのまま掛けず、100で割って使う。' };
    }
  },
  {
    id: 'unit-time-01', skillId: 'unit-conversion', title: '時間の単位変換', difficulty: 1,
    generate() {
      const minutes=pick([30,45,90,120,150,180]); const answer=minutes/60;
      return { prompt:`${minutes}分は何時間ですか。`, answer, unit:'時間', evaluate:numericEvaluator(answer), hints:['60分＝1時間です。',`${minutes}÷60を計算します。`], explanation:[`$${minutes}\\div60=${answer}$`,`答えは ${answer}時間`], commonMistake:'分から時間へ直すときは60で割る。' };
    }
  },
  {
    id: 'unit-length-01', skillId: 'unit-conversion', title: '長さの単位変換', difficulty: 1,
    generate() {
      const meters=pick([1200,1500,2400,3500,4200]); const answer=meters/1000;
      return { prompt:`${meters}mは何kmですか。`, answer, unit:'km', evaluate:numericEvaluator(answer), hints:['1000m＝1kmです。',`${meters}÷1000を計算します。`], explanation:[`$${meters}\\div1000=${answer}$`,`答えは ${answer}km`], commonMistake:'mからkmへ直すときは1000で割る。' };
    }
  },
  {
    id: 'speed-foundation-01', skillId: 'speed-foundation', title: '距離＝速さ×時間', difficulty: 2,
    generate() {
      const speed=pick([40,50,60,70,80]); const time=pick([5,8,10,12,15]); const answer=speed*time;
      return { prompt:`毎分${speed}mで${time}分進むと、何m進みますか。`, answer, unit:'m', evaluate:numericEvaluator(answer), hints:['距離＝速さ×時間です。'], explanation:[`$${speed}\\times${time}=${answer}$`,`答えは ${answer}m`], commonMistake:'速さと時間を掛けると距離になる。' };
    }
  },
  {
    id: 'ratio-simplify-01', skillId: 'ratio-basic', title: '比を簡単にする', difficulty: 1,
    generate() {
      const a=int(1,8), b=int(a+1,10), k=int(2,7), d=gcd(a,b), left=a/d, right=b/d, answer=`${left}:${right}`;
      return { prompt:`比 ${a*k}:${b*k} を最も簡単な整数の比で表しなさい。`, answer, evaluate:ratioEvaluator(left,right), invalidAnswers:[`${a*k}:${b*k}`, `${right}:${left}`],
        hints:['比の両方を同じ数で割ります。',`まず${k}で割れます。`], explanation:[`${a*k}:${b*k}=${a}:${b}`,`${a}:${b}=${left}:${right}`,`答えは ${answer}`], commonMistake:'比の片方だけを割らず、両方へ同じ操作をする。' };
    }
  },
  {
    id: 'ratio-value-01', skillId: 'ratio-basic', title: '比の値を求める', difficulty: 2,
    generate() {
      const a=int(1,9), b=int(a+1,12), answer=fractionText(a,b);
      return { prompt:`比 ${a}:${b} の比の値を求めなさい。`, answer, evaluate:rationalEvaluator(a,b), invalidAnswers:[fractionText(b,a)],
        hints:['比 $a:b$ の比の値は $a\\div b$ です。'], explanation:[`$${a}\\div${b}=\\frac{${a}}{${b}}$`,`答えは ${answer}`], commonMistake:'割る順序は、前の数÷後ろの数。' };
    }
  },
  {
    id: 'average-basic-01', skillId: 'average-basic', title: '平均を求める', difficulty: 1,
    generate() {
      const count=pick([3,4,5]), average=int(4,20); const values=[]; let sum=0;
      for(let i=0;i<count-1;i++){ const v=int(Math.max(1,average-4),average+4); values.push(v); sum+=v; }
      const last=average*count-sum; if(last<1) return this.generate(); values.push(last); const total=values.reduce((a,b)=>a+b,0);
      return { prompt:`${values.join('、')} の平均を求めなさい。`, answer:average, evaluate:numericEvaluator(average), invalidAnswers:[String(total)],
        hints:['すべての値を足し、個数で割ります。'], explanation:[`合計は $${total}$`,`$${total}\\div${count}=${average}$`,`答えは ${average}`], commonMistake:'合計だけで終わらず、データの個数で割る。' };
    }
  }
];
