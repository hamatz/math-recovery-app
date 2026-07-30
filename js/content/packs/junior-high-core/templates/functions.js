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

export const functionsTemplates = [
  {
    id: 'coordinate-read-01', skillId: 'coordinate-basic', title: '点の座標を読む', difficulty: 1,
    generate() {
      const x=pick([-4,-3,-2,-1,1,2,3,4]), y=pick([-4,-3,-2,-1,1,2,3,4]);
      return { prompt:`次の点Aの座標を答えなさい。<br>${coordinateSvg({points:[{x,y,label:'A'}]})}<span class="small-note">例：2,-3</span>`, answer:`${x},${y}`, evaluate:coordinateEvaluator(x,y), invalidAnswers:[`${y},${x}`,`${-x},${y}`], hints:['横方向の値がx座標、縦方向の値がy座標です。'], explanation:[`Aからx軸へ読むと $x=${x}$`,`Aからy軸へ読むと $y=${y}$`,`答えは ${x},${y}`], commonMistake:'x座標とy座標の順序を逆にしない。' };
    }
  },
  {
    id: 'coordinate-quadrant-01', skillId: 'coordinate-basic', title: '象限を答える', difficulty: 1,
    generate() {
      const quadrant=int(1,4); const signs={1:[1,1],2:[-1,1],3:[-1,-1],4:[1,-1]}[quadrant]; const x=signs[0]*int(1,4), y=signs[1]*int(1,4);
      return { prompt:`点Aは第何象限にありますか。<br>${coordinateSvg({points:[{x,y,label:'A'}]})}`, answer:quadrant, evaluate:numericEvaluator(quadrant), invalidAnswers:[String(5-quadrant)], hints:['右上から反時計回りに第1、第2、第3、第4象限です。'], explanation:[`点Aは $(${x},${y})$`,`xとyの符号から第${quadrant}象限`,`答えは ${quadrant}`], commonMistake:'象限は右上を第1として、反時計回りに数える。' };
    }
  },
  {
    id: 'coordinate-symmetry-01', skillId: 'coordinate-basic', title: '軸対称な点', difficulty: 2,
    generate() {
      const x=pick([-4,-3,-2,-1,1,2,3,4]), y=pick([-4,-3,-2,-1,1,2,3,4]), axis=pick(['x','y']); const ax=axis==='y'?-x:x, ay=axis==='x'?-y:y;
      return { prompt:`点A $(${x},${y})$ と${axis}軸について対称な点の座標を答えなさい。<br>${coordinateSvg({points:[{x,y,label:'A'}]})}`, answer:`${ax},${ay}`, evaluate:coordinateEvaluator(ax,ay), invalidAnswers:[`${-x},${-y}`,`${ay},${ax}`], hints:[`${axis}軸対称では、${axis==='x'?'y':'x'}座標の符号だけを変えます。`], explanation:[`${axis}軸について対称なので ${axis==='x'?'x座標はそのまま、y座標の符号を反転':'y座標はそのまま、x座標の符号を反転'}`,`答えは ${ax},${ay}`], commonMistake:'両方の符号を変えると原点対称になる。' };
    }
  },
  {
    id: 'proportion-value-01', skillId: 'proportion-basic', title: '比例の式から値を求める', difficulty: 2,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), x=pick([-4,-3,-2,2,3,4]), y=a*x;
      return { prompt:`$y=${a===1?'':a===-1?'-':a}x$ で、$x=${x}$ のときの $y$ を求めなさい。<br>${coordinateSvg({curve:{type:'proportion',a},points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:-12,yMax:12})}`, answer:y, evaluate:numericEvaluator(y), invalidAnswers:[String(a+x),String(x/a)], hints:['xの値を式に代入します。'], explanation:[`$y=${a}\\times(${x})$`,`$y=${y}$`,`答えは ${y}`], commonMistake:'比例ではaとxを掛ける。符号にも注意する。' };
    }
  },
  {
    id: 'proportion-constant-01', skillId: 'proportion-basic', title: '比例定数を求める', difficulty: 2,
    generate() {
      const a=pick([-4,-3,-2,2,3,4]), x=pick([-3,-2,-1,1,2,3]), y=a*x;
      return { prompt:`$y$ は $x$ に比例し、$x=${x}$ のとき $y=${y}$ です。比例定数 $a$ を求めなさい。<br>${coordinateSvg({curve:{type:'proportion',a},points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:-12,yMax:12})}`, answer:a, evaluate:numericEvaluator(a), invalidAnswers:[String(x/y),String(x+y)], hints:['比例の式は $y=ax$。両辺をxで割ります。'], explanation:[`$a=\\frac{y}{x}=\\frac{${y}}{${x}}$`,`$a=${a}$`,`答えは ${a}`], commonMistake:'比例定数はx÷yではなく、y÷x。' };
    }
  },
  {
    id: 'proportion-table-01', skillId: 'proportion-basic', title: '表から比例の式を作る', difficulty: 3,
    generate() {
      const a=pick([-3,-2,2,3]), xs=[-2,-1,1,2], ys=xs.map(x=>a*x); const answer=`y=${a===1?'':a===-1?'-':a}x`;
      return { prompt:`次の表の関係を式で表しなさい。<div class="math-table"><table><tr><th>x</th>${xs.map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>y</th>${ys.map(y=>`<td>${y}</td>`).join('')}</tr></table></div><span class="small-note">例：y=2x</span>`, answer, evaluate:exactExpressionEvaluator(answer, answer.replace('y=','')), invalidAnswers:[`y=${-a}x`,`y=x+${a}`], hints:['どの組でも y÷x が同じか確認します。'], explanation:[`$\\frac{y}{x}=${a}$`,`比例定数は ${a}`,`答えは ${answer}`], commonMistake:'xとyの差ではなく、y÷xが一定になる。' };
    }
  },
  {
    id: 'inverse-value-01', skillId: 'inverse-proportion', title: '反比例の値を求める', difficulty: 3,
    generate() {
      const a=pick([6,8,12,18,24]), divisors=[1,2,3,4,6].filter(d=>a%d===0); const x=pick(divisors)*pick([-1,1]); const y=a/x;
      return { prompt:`$y=\\frac{${a}}{x}$ で、$x=${x}$ のときの $y$ を求めなさい。<br>${coordinateSvg({curve:{type:'inverse',a},points:[{x,y,label:'P'}],xMin:-7,xMax:7,yMin:-12,yMax:12})}`, answer:y, evaluate:numericEvaluator(y), invalidAnswers:[String(a*x),String(x/a)], hints:['aをxで割ります。'], explanation:[`$y=${a}\\div(${x})$`,`$y=${y}$`,`答えは ${y}`], commonMistake:'反比例は掛け算ではなく、a÷x。' };
    }
  },
  {
    id: 'inverse-constant-01', skillId: 'inverse-proportion', title: '反比例の比例定数', difficulty: 3,
    generate() {
      const x=pick([-6,-4,-3,-2,2,3,4,6]), y=pick([-5,-4,-3,-2,2,3,4,5]), a=x*y;
      return { prompt:`$y$ は $x$ に反比例し、点 $(${x},${y})$ を通ります。比例定数 $a$ を求めなさい。<br>${coordinateSvg({curve:{type:'inverse',a},points:[{x,y,label:'P'}],xMin:-7,xMax:7,yMin:-14,yMax:14})}`, answer:a, evaluate:numericEvaluator(a), invalidAnswers:[String(y/x),String(x+y)], hints:['反比例では $xy=a$ です。'], explanation:[`$a=xy=(${x})\\times(${y})$`,`$a=${a}$`,`答えは ${a}`], commonMistake:'反比例の比例定数はy÷xではなく、x×y。' };
    }
  },
  {
    id: 'rate-table-01', skillId: 'rate-of-change', title: '表から変化の割合を求める', difficulty: 2,
    generate() {
      const a=pick([-4,-3,-2,2,3,4]), b=int(-5,5), x1=int(-3,0), dx=int(1,4), x2=x1+dx;
      const y1=a*x1+b, y2=a*x2+b;
      return { prompt:`次の表で、$x$ が ${x1} から ${x2} まで増加するときの変化の割合を求めなさい。${tableHtml([x1,x2],[y1,y2])}`, answer:a, evaluate:numericEvaluator(a), invalidAnswers:[String(dx/(y2-y1)),String(y2-y1)],
        hints:['変化の割合は「yの増加量 ÷ xの増加量」です。',`xの増加量は $${x2}-${x1}=${dx}$ です。`], explanation:[`yの増加量は $${y2}-${y1}=${y2-y1}$`,`$\\frac{${y2-y1}}{${dx}}=${a}$`,`答えは ${a}`], commonMistake:'座標そのものではなく、増加量どうしを割る。' };
    }
  },
  {
    id: 'rate-points-01', skillId: 'rate-of-change', title: '2点から変化の割合を求める', difficulty: 3,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=int(-4,4), x1=int(-4,-1), x2=int(1,4), y1=a*x1+b, y2=a*x2+b;
      return { prompt:`直線上の2点 A$(${x1},${y1})$、B$(${x2},${y2})$ について、変化の割合を求めなさい。<br>${coordinateSvg({line:{a,b},points:[{x:x1,y:y1,label:'A'},{x:x2,y:y2,label:'B'}],xMin:-5,xMax:5,yMin:-12,yMax:12})}`, answer:a, evaluate:numericEvaluator(a), invalidAnswers:[String((x2-x1)/(y2-y1)),String(y2/y1)],
        hints:['右へどれだけ進み、上下にどれだけ変化したかを見ます。'], explanation:[`xの増加量は $${x2-x1}$`,`yの増加量は $${y2-y1}$`,`$\\frac{${y2-y1}}{${x2-x1}}=${a}$`,`答えは ${a}`], commonMistake:'y÷xではなく、yの増加量÷xの増加量。' };
    }
  },
  {
    id: 'linear-identify-01', skillId: 'linear-function-basic', title: '傾きと切片を読み取る', difficulty: 2,
    generate() {
      const a=pick([-4,-3,-2,-1,1,2,3,4]), b=pick([-5,-4,-3,-2,-1,1,2,3,4,5]);
      const answer=`a=${a}, b=${b}`;
      return { prompt:`一次関数 $${linearFunctionText(a,b)}$ の傾き $a$ と切片 $b$ を答えなさい。<br><span class="small-note">例：a=2, b=-3</span>`, answer, evaluate:slopeInterceptEvaluator(a,b), invalidAnswers:[`a=${b}, b=${a}`,`a=${-a}, b=${b}`],
        hints:['$y=ax+b$ のxの係数が傾き、定数項が切片です。'], explanation:[`xの係数より $a=${a}$`,`定数項より $b=${b}$`,`答えは ${answer}`], commonMistake:'傾きと切片を逆にしない。' };
    }
  },
  {
    id: 'linear-value-01', skillId: 'linear-function-basic', title: '一次関数の値を求める', difficulty: 2,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=int(-5,5), x=pick([-4,-3,-2,2,3,4]), y=a*x+b;
      return { prompt:`一次関数 $${linearFunctionText(a,b)}$ で、$x=${x}$ のときの $y$ を求めなさい。<br>${coordinateSvg({line:{a,b},points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:-12,yMax:12})}`, answer:y, evaluate:numericEvaluator(y), invalidAnswers:[String(a+x+b),String(a*x-b)],
        hints:['xに与えられた数を代入します。'], explanation:[`$y=${a}\\times(${x})${b>=0?`+${b}`:b}$`,`$y=${y}$`,`答えは ${y}`], commonMistake:'掛け算と切片の足し引きを分けて計算する。' };
    }
  },
  {
    id: 'linear-graph-read-01', skillId: 'linear-function-basic', title: 'グラフから式を読む', difficulty: 3,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=pick([-4,-3,-2,-1,1,2,3,4]), answer=linearFunctionText(a,b);
      const p1={x:0,y:b,label:'B'}, p2={x:1,y:a+b,label:'P'};
      return { prompt:`次の直線の式を求めなさい。<br>${coordinateSvg({line:{a,b},points:[p1,p2],xMin:-5,xMax:5,yMin:-10,yMax:10})}<span class="small-note">y=2x-3 のように入力</span>`, answer, evaluate:linearFunctionEvaluator(a,b), invalidAnswers:[linearFunctionText(b,a),linearFunctionText(-a,b)],
        hints:['y軸との交点から切片を読みます。','xが1増えたときのyの変化から傾きを読みます。'], explanation:[`y軸との交点は $(0,${b})$ なので切片は ${b}`,`$(0,${b})$ から $(1,${a+b})$ へ、xが1増えるとyは${a}変化する`,`答えは ${answer}`], commonMistake:'切片はx軸との交点ではなく、y軸との交点のy座標。' };
    }
  },
  {
    id: 'line-point-slope-01', skillId: 'line-equation', title: '1点と傾きから直線の式', difficulty: 3,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), x=int(-3,3), b=int(-5,5), y=a*x+b, answer=linearFunctionText(a,b);
      return { prompt:`傾きが ${a} で、点 $(${x},${y})$ を通る直線の式を求めなさい。`, answer, evaluate:linearFunctionEvaluator(a,b), invalidAnswers:[linearFunctionText(a,y),linearFunctionText(-a,b)],
        hints:[`$y=${a}x+b$ に点の座標を代入します。`], explanation:[`$${y}=${a}\\times(${x})+b$`,`$b=${b}$`,`答えは ${answer}`], commonMistake:'点のy座標をそのまま切片にしない。' };
    }
  },
  {
    id: 'line-two-points-01', skillId: 'line-equation', title: '2点を通る直線の式', difficulty: 4,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=int(-4,4), x1=int(-3,-1), x2=int(1,3), y1=a*x1+b, y2=a*x2+b, answer=linearFunctionText(a,b);
      return { prompt:`2点 A$(${x1},${y1})$、B$(${x2},${y2})$ を通る直線の式を求めなさい。<br>${coordinateSvg({line:{a,b},points:[{x:x1,y:y1,label:'A'},{x:x2,y:y2,label:'B'}],xMin:-5,xMax:5,yMin:-12,yMax:12})}`, answer, evaluate:linearFunctionEvaluator(a,b), invalidAnswers:[linearFunctionText((x2-x1)/(y2-y1),b),linearFunctionText(a,-b)],
        hints:['最初に2点から傾きを求めます。','次にどちらか一方の点を $y=ax+b$ へ代入します。'], explanation:[`傾きは $\\frac{${y2}-${y1}}{${x2}-${x1}}=${a}$`,`$${y1}=${a}\\times(${x1})+b$ より $b=${b}$`,`答えは ${answer}`], commonMistake:'傾きの分子と分母を逆にしない。' };
    }
  },
  {
    id: 'line-parallel-01', skillId: 'line-equation', title: '平行な直線の式', difficulty: 4,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), refB=int(-5,5), b=refB===0?2:refB+pick([-3,-2,2,3]), x=int(-3,3), y=a*x+b, answer=linearFunctionText(a,b);
      return { prompt:`直線 $${linearFunctionText(a,refB)}$ に平行で、点 $(${x},${y})$ を通る直線の式を求めなさい。<br>${coordinateSvg({lines:[{a,b:refB},{a,b}],points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:-12,yMax:12})}`, answer, evaluate:linearFunctionEvaluator(a,b), invalidAnswers:[linearFunctionText(-a,b),linearFunctionText(a,refB)],
        hints:['平行な2直線の傾きは同じです。'], explanation:[`傾きは ${a}`,`$${y}=${a}\\times(${x})+b$ より $b=${b}$`,`答えは ${answer}`], commonMistake:'平行なら同じなのは切片ではなく傾き。' };
    }
  },
  {
    id: 'linear-word-fee-01', skillId: 'linear-function-word', title: '基本料金と従量料金', difficulty: 4, pack:'function-word',
    generate() {
      const base=pick([300,400,500,600]), unit=pick([80,100,120,150]), x=int(3,9), y=base+unit*x, answer=linearFunctionText(unit,base);
      return { prompt:`あるサービスは、基本料金が${base}円で、利用1回につき${unit}円かかります。利用回数を$x$回、料金を$y$円として、$y$を$x$の式で表しなさい。`, answer, evaluate:linearFunctionEvaluator(unit,base), invalidAnswers:[linearFunctionText(base,unit),linearFunctionText(unit,0)],
        hints:['何回利用しても必ずかかる金額が切片です。','1回増えるごとの金額が傾きです。'], breakdown:[{question:'利用回数が0回でもかかる料金はどれですか。',options:[`${base}円`,`${unit}円`,`0円`],answer:`${base}円`,explanation:'基本料金は利用回数に関係なくかかります。'},{question:'利用が1回増えると、料金はいくら増えますか。',options:[`${unit}円`,`${base}円`,`${base+unit}円`],answer:`${unit}円`,explanation:'1回あたりの料金が傾きです。'}], explanation:[`利用${x}回なら $${unit}\\times${x}+${base}=${y}$`,`一般に $y=${unit}x+${base}$`,`答えは ${answer}`], commonMistake:'基本料金と1回あたり料金を逆にしない。' };
    }
  },
  {
    id: 'linear-word-water-01', skillId: 'linear-function-word', title: '水槽の水量の変化', difficulty: 4, pack:'function-word',
    generate() {
      const start=pick([20,30,40,50]), rate=pick([4,5,6,8]), x=int(2,7), y=start+rate*x, answer=linearFunctionText(rate,start);
      return { prompt:`水槽に最初${start}Lの水が入っています。毎分${rate}Lずつ水を加えます。$x$分後の水量を$y$Lとして、$y$を$x$の式で表しなさい。`, answer, evaluate:linearFunctionEvaluator(rate,start), invalidAnswers:[linearFunctionText(start,rate),linearFunctionText(rate,0)],
        hints:['最初の水量が切片、1分ごとの増加量が傾きです。'], breakdown:[{question:'時間が0分のときの水量は何Lですか。',answer:String(start),explanation:'最初から入っている水量が切片です。'},{question:'1分ごとの増加量は何Lですか。',answer:String(rate),explanation:'毎分加える量が傾きです。'},{question:'水量を表す式はどれですか。',options:[`y=${rate}x+${start}`,`y=${start}x+${rate}`,`y=${rate}x`],answer:`y=${rate}x+${start}`,explanation:'増えた量に最初の水量を足します。'}], explanation:[`$x$分で増える水量は $${rate}x$ L`,`最初の${start}Lを加えて $y=${rate}x+${start}$`,`答えは ${answer}`], commonMistake:'最初から入っている量を忘れない。' };
    }
  },
  {
    id: 'linear-word-meeting-01', skillId: 'linear-function-word', title: '2人の移動と交点', difficulty: 5, pack:'function-word',
    generate() {
      const a1=pick([40,50,60]), b1=0, a2=-pick([30,40,50]), meetT=pick([4,5,6,8]), b2=(a1-a2)*meetT, meetY=a1*meetT;
      return { prompt:`Aさんは地点Oから毎分${a1}mで進みます。BさんはOから${b2}m離れた地点からOに向かって毎分${-a2}mで進みます。出発後何分で出会いますか。<br>${coordinateSvg({lines:[{a:a1,b:b1},{a:a2,b:b2}],points:[{x:meetT,y:meetY,label:'交点'}],xMin:0,xMax:10,yMin:0,yMax:Math.max(b2,meetY)+100})}`, answer:meetT, unit:'分', evaluate:numericEvaluator(meetT), invalidAnswers:[String(meetY),String(b2/(a1-a2+10))],
        hints:['出会うとき、2人の位置を表すyの値が等しくなります。',`Aは $y=${a1}x$、Bは $y=${a2}x+${b2}$ です。`], breakdown:[{question:'グラフの交点が表すものはどれですか。',options:['同じ時刻に同じ場所にいる','速さが同じになる','出発地点が同じになる'],answer:'同じ時刻に同じ場所にいる',explanation:'横軸の時刻と縦軸の位置が両方一致します。'}], explanation:[`$${a1}x=${a2}x+${b2}$`,`$${a1-a2}x=${b2}$`,`$x=${meetT}$`,`答えは ${meetT}`], commonMistake:'交点のx座標が時刻、y座標が出会う位置。' };
    }
  },
  {
    id: 'quadratic-function-value-01', skillId: 'quadratic-function-basic', title: '二次関数の値を求める', difficulty: 2,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), x=pick([-4,-3,-2,-1,1,2,3,4]), y=a*x*x;
      return { prompt:`関数 $y=${a===1?'':a===-1?'-':a}x^2$ で、$x=${x}$ のときの $y$ を求めなさい。<br>${coordinateSvg({curve:{type:'quadratic',a},points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:Math.min(-12,a<0?a*25-2:-2),yMax:Math.max(12,a>0?a*25+2:2)})}`, answer:y, evaluate:numericEvaluator(y), invalidAnswers:[String(a*x),String((a*x)**2)],
        hints:['xを2乗してから、aを掛けます。'], explanation:[`$y=${a}\\times(${x})^2$`,`$y=${a}\\times${x*x}=${y}$`,`答えは ${y}`], commonMistake:'axを2乗するのではなく、xだけを2乗してaを掛ける。' };
    }
  },
  {
    id: 'quadratic-function-constant-01', skillId: 'quadratic-function-basic', title: '点から比例定数を求める', difficulty: 3,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), x=pick([-3,-2,-1,1,2,3]), y=a*x*x;
      return { prompt:`関数 $y=ax^2$ のグラフが点 $(${x},${y})$ を通ります。$a$ を求めなさい。<br>${coordinateSvg({curve:{type:'quadratic',a},points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:Math.min(-12,a<0?a*25-2:-2),yMax:Math.max(12,a>0?a*25+2:2)})}`, answer:a, evaluate:numericEvaluator(a), invalidAnswers:[String(y/x),String(x*x/y)],
        hints:['$y=ax^2$ に点の座標を代入します。'], explanation:[`$${y}=a\\times(${x})^2$`,`$${y}=${x*x}a$`,`$a=${a}$`,`答えは ${a}`], commonMistake:'aはy÷xではなく、y÷x²。' };
    }
  },
  {
    id: 'quadratic-function-range-01', skillId: 'quadratic-function-basic', title: '二次関数の変域', difficulty: 4,
    generate() {
      const a=pick([1,2,3,-1,-2,-3]), left=pick([-4,-3,-2]), right=pick([2,3,4]);
      const vals=[a*left*left,0,a*right*right]; const min=Math.min(...vals), max=Math.max(...vals); const answer=`${min}<=y<=${max}`;
      return { prompt:`関数 $y=${a===1?'':a===-1?'-':a}x^2$ で、$${left}\\le x\\le ${right}$ のときの $y$ の変域を答えなさい。<br><span class="small-note">例：0&lt;=y&lt;=8</span><br>${coordinateSvg({curve:{type:'quadratic',a},xMin:-5,xMax:5,yMin:Math.min(-12,min-2),yMax:Math.max(12,max+2)})}`, answer, evaluate:input=>compactMath(input).replace(/≤/g,'<=').replace(/y/g,'y')===compactMath(answer), invalidAnswers:[`${Math.min(a*left*left,a*right*right)}<=y<=${Math.max(a*left*left,a*right*right)}`,`${left}<=y<=${right}`],
        hints:['区間に0が含まれるため、頂点x=0も確認します。','左右の端と頂点でyの値を比べます。'], explanation:[`$x=${left},0,${right}$ でのyは、それぞれ ${a*left*left},0,${a*right*right}`,`最小値は ${min}、最大値は ${max}`,`答えは ${answer}`], commonMistake:'xの端だけでなく、区間内の頂点x=0も確認する。' };
    }
  },
  {
    id: 'quadratic-function-rate-01', skillId: 'quadratic-function-basic', title: '二次関数の変化の割合', difficulty: 4,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), x1=int(-4,1), x2=x1+int(1,4), y1=a*x1*x1, y2=a*x2*x2, rate=a*(x1+x2);
      return { prompt:`関数 $y=${a===1?'':a===-1?'-':a}x^2$ で、$x$ が ${x1} から ${x2} まで増加するときの変化の割合を求めなさい。`, answer:rate, evaluate:numericEvaluator(rate), invalidAnswers:[String(a*(x2-x1)),String((y2-y1)/(x2+x1||1))],
        hints:['一次関数と同じく、yの増加量÷xの増加量です。',`$x=${x1}$ と $x=${x2}$ のyをそれぞれ求めます。`], explanation:[`$x=${x1}$ のとき $y=${y1}$、$x=${x2}$ のとき $y=${y2}$`,`$\\frac{${y2}-${y1}}{${x2}-${x1}}=${rate}$`,`答えは ${rate}`], commonMistake:'二次関数でも変化の割合の定義は同じ。aだけを答えない。' };
    }
  },
  {
    id: 'function-intersection-01', skillId: 'function-geometry', title: '放物線と直線の交点', difficulty: 5,
    generate() {
      const r1=pick([-3,-2,-1]), r2=pick([1,2,3]), a=1, m=r1+r2, b=-r1*r2; const y1=r1*r1, y2=r2*r2; const answer=`${r1},${r2}`;
      return { prompt:`放物線 $y=x^2$ と直線 $y=${m===1?'':m===-1?'-':m}x${b>=0?`+${b}`:b}$ の交点のx座標をすべて求めなさい。<br>${coordinateSvg({curve:{type:'quadratic',a:1},line:{a:m,b},points:[{x:r1,y:y1,label:'A'},{x:r2,y:y2,label:'B'}],xMin:-5,xMax:5,yMin:-4,yMax:14})}<span class="small-note">例：-2,3</span>`, answer, evaluate:unorderedPairEvaluator(r1,r2), invalidAnswers:[`${y1},${y2}`,`${r1}`],
        hints:['交点では2つの式のyが等しくなります。','$x^2=mx+b$ として二次方程式を解きます。'], explanation:[`$x^2=${m}x${b>=0?`+${b}`:b}$`,`$x^2-${m}x${-b>=0?`+${-b}`:-b}=0$`,`$(x-${r1})(x-${r2})=0$`,`答えは ${answer}`], commonMistake:'交点のy座標ではなく、問われているx座標を答える。' };
    }
  },
  {
    id: 'coordinate-triangle-area-01', skillId: 'function-geometry', title: '座標上の三角形の面積', difficulty: 4,
    generate() {
      const base=pick([2,3,4,5,6]), height=pick([2,3,4,5,6]), x0=int(-3,1), y0=int(-3,1), area=base*height/2;
      const points=[{x:x0,y:y0,label:'A'},{x:x0+base,y:y0,label:'B'},{x:x0,y:y0+height,label:'C'}];
      return { prompt:`座標平面上の3点 A$(${x0},${y0})$、B$(${x0+base},${y0})$、C$(${x0},${y0+height})$ を頂点とする三角形ABCの面積を求めなさい。<br>${coordinateSvg({points,xMin:-5,xMax:8,yMin:-5,yMax:8})}`, answer:area, evaluate:numericEvaluator(area), invalidAnswers:[String(base*height),String(base+height)],
        hints:['ABは水平、ACは垂直なので直角三角形です。','底辺×高さ÷2を使います。'], explanation:[`底辺ABは ${base}、高さACは ${height}`,`$${base}\\times${height}\\\div2=${area}$`,`答えは ${area}`], commonMistake:'長方形の面積のままにせず、三角形なので2で割る。' };
    }
  },
  {
    id: 'quadratic-word-square-01', skillId: 'function-geometry', title: '正方形の面積の変化', difficulty: 4, pack:'quadratic-word',
    generate() {
      const start=pick([1,2,3]), t=pick([2,3,4,5]), side=start+t, area=side*side; const answer=`y=(x+${start})^2`;
      return { prompt:`一辺が最初${start}cmの正方形があります。一辺を毎回1cmずつ長くするとします。長くした量を$x$cm、面積を$y$cm²として、$y$を$x$の式で表しなさい。`, answer, evaluate:exactExpressionEvaluator(answer,`(x+${start})^2`,`y=x^2+${2*start}x+${start*start}`), invalidAnswers:[`y=x^2+${start}`,`y=${start}x^2`],
        hints:['変化後の一辺の長さを最初に表します。','一辺はx+最初の長さ、面積はその2乗です。'], breakdown:[{question:'x cm長くした後の一辺はどれですか。',options:[`x+${start} cm`,`x cm`,`${start}x cm`],answer:`x+${start} cm`,explanation:'最初の長さに、増やした長さxを足します。'}], explanation:[`一辺は $x+${start}$ cm`,`面積は $y=(x+${start})^2$`,`例えばx=${t}なら面積は ${area}cm²`,`答えは ${answer}`], commonMistake:'面積は辺の長さを2倍するのではなく、2乗する。' };
    }
  },
  {
    id: 'pattern-arithmetic-01', skillId: 'patterns-sequences', title: '一定ずつ増える数列', difficulty: 3,
    generate() {
      const first=int(-5,8), d=pick([2,3,4,5]), n=pick([8,10,12,15]), value=first+(n-1)*d;
      const terms=Array.from({length:5},(_,i)=>first+i*d);
      return { prompt:`数列 ${terms.join(', ')}, … の第${n}項を求めなさい。`, answer:value, evaluate:numericEvaluator(value), invalidAnswers:[String(first+n*d),String(first+(n-2)*d)],
        hints:['第1項から第n項まで、増える回数はn-1回です。'], explanation:[`初項は ${first}、公差は ${d}`,`第${n}項は $${first}+(${n}-1)\\times${d}$`,`答えは ${value}`], commonMistake:'公差をn回ではなく、n-1回足す。' };
    }
  },
  {
    id: 'pattern-figures-01', skillId: 'patterns-sequences', title: '図形の並びを式にする', difficulty: 4,
    generate() {
      const add=pick([2,3,4]), first=pick([3,4,5]), n=pick([10,12,15]), value=first+(n-1)*add; const answer=`${add}n${first-add>=0?`+${first-add}`:first-add}`;
      return { prompt:`ある図形を1個並べたとき棒を${first}本使い、図形を1個増やすごとに棒が${add}本ずつ増えます。図形を$n$個並べるときの棒の本数を、$n$の式で表しなさい。<br><span class="small-note">例：3n+1</span>`, answer, evaluate:exactExpressionEvaluator(answer,answer.replace(/^1n/,'n')), invalidAnswers:[`${first}n+${add}`,`${add}n+${first}`],
        hints:['最初の1個に必要な本数と、追加分を分けます。','増える回数はn-1回です。'], explanation:[`棒の本数は $${first}+(${n===n?'n':''}-1)\\times${add}$`,`整理すると $${add}n${first-add>=0?`+${first-add}`:first-add}$`,`答えは ${answer}`], commonMistake:'最初の本数と1個ごとの増加本数を逆にしない。' };
    }
  },
  {
    id: 'coordinate-difference-01', skillId: 'coordinate-basic', title: '2点の横と縦の差', difficulty: 2,
    generate() {
      const x1=int(-5,1), y1=int(-5,1), dx=int(2,7), dy=int(2,7), x2=x1+dx, y2=y1+dy; const answer=`${dx},${dy}`;
      return { prompt:`2点 A$(${x1},${y1})$、B$(${x2},${y2})$ について、横方向の差、縦方向の差をこの順に答えなさい。<br>${coordinateSvg({points:[{x:x1,y:y1,label:'A'},{x:x2,y:y2,label:'B'}],xMin:-6,xMax:8,yMin:-6,yMax:8})}<span class="small-note">例：3,5</span>`, answer, evaluate:pairEvaluator(dx,dy), invalidAnswers:[`${dy},${dx}`,`${x2},${y2}`], hints:['横方向はx座標の差、縦方向はy座標の差です。'], explanation:[`横方向は $${x2}-(${x1})=${dx}$`,`縦方向は $${y2}-(${y1})=${dy}$`,`答えは ${answer}`], commonMistake:'点の座標そのものではなく、対応する座標どうしの差を求める。' };
    }
  },
  {
    id: 'proportion-graph-read-01', skillId: 'proportion-basic', title: '比例のグラフから式を読む', difficulty: 3,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), x=pick([-3,-2,-1,1,2,3]), y=a*x, answer=linearFunctionText(a,0);
      return { prompt:`次の比例のグラフの式を答えなさい。<br>${coordinateSvg({line:{a,b:0},points:[{x,y,label:'P'}],xMin:-5,xMax:5,yMin:-10,yMax:10})}`, answer, evaluate:linearFunctionEvaluator(a,0), invalidAnswers:[linearFunctionText(1/a,0),linearFunctionText(a,y)], hints:['比例のグラフは原点を通ります。','原点以外の点で y÷x を計算します。'], explanation:[`点Pより $a=${y}\\div(${x})=${a}$`,`比例なので切片は0`,`答えは ${answer}`], commonMistake:'傾きはx÷yではなくy÷x。比例の式に定数項は付かない。' };
    }
  },
  {
    id: 'inverse-table-01', skillId: 'inverse-proportion', title: '表から反比例の式を作る', difficulty: 3,
    generate() {
      const a=pick([12,18,24,30,-12,-18,-24]), xs=pick([[1,2,3,6],[1,2,4,8],[-1,-2,-3,-6]]), ys=xs.map(x=>a/x), answer=`y=${a}/x`;
      return { prompt:`次の表で、$y$ は $x$ に反比例します。式を答えなさい。<br>${tableHtml(xs,ys)}<span class="small-note">例：y=12/x</span>`, answer, evaluate:exactExpressionEvaluator(answer,`y=\\frac{${a}}{x}`,`${a}/x`), invalidAnswers:[`y=${ys[0]/xs[0]}x`,`y=${a}x`], hints:['反比例ではxとyの積が一定です。'], explanation:[`$x\\times y=${xs[0]}\\times(${ys[0]})=${a}$`,`したがって $y=\\frac{${a}}{x}$`,`答えは ${answer}`], commonMistake:'反比例定数はy÷xではなく、x×y。' };
    }
  },
  {
    id: 'rate-graph-01', skillId: 'rate-of-change', title: 'グラフから変化の割合を求める', difficulty: 3,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=int(-3,3), x1=pick([-3,-2,-1]), x2=pick([1,2,3]), y1=a*x1+b, y2=a*x2+b;
      return { prompt:`直線上の2点 A$(${x1},${y1})$、B$(${x2},${y2})$ から、変化の割合を求めなさい。<br>${coordinateSvg({line:{a,b},points:[{x:x1,y:y1,label:'A'},{x:x2,y:y2,label:'B'}],xMin:-5,xMax:5,yMin:-10,yMax:10})}`, answer:a, evaluate:numericEvaluator(a), invalidAnswers:[String((x2-x1)/(y2-y1)),String(y2-y1)], hints:['yの増加量をxの増加量で割ります。'], explanation:[`yの増加量は $${y2}-(${y1})=${y2-y1}$`,`xの増加量は $${x2}-(${x1})=${x2-x1}$`,`$(${y2-y1})\\div(${x2-x1})=${a}$`,`答えは ${a}`], commonMistake:'上下の変化を左右の変化で割る。分子と分母を逆にしない。' };
    }
  },
  {
    id: 'linear-table-equation-01', skillId: 'linear-function-basic', title: '表から一次関数の式を求める', difficulty: 4,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=int(-5,5), xs=[-1,0,1,2], ys=xs.map(x=>a*x+b), answer=linearFunctionText(a,b);
      return { prompt:`次の表から一次関数の式を求めなさい。<br>${tableHtml(xs,ys)}`, answer, evaluate:linearFunctionEvaluator(a,b), invalidAnswers:[linearFunctionText(b,a),linearFunctionText(a,0)], hints:['xが1増えたときのyの増加量が傾きです。','x=0のときのyが切片です。'], explanation:[`傾きは ${a}`,`$x=0$ のとき $y=${b}$ なので切片は ${b}`,`答えは ${answer}`], commonMistake:'表のx=0の列を探すと切片を直接読める。' };
    }
  },
  {
    id: 'linear-range-01', skillId: 'linear-function-basic', title: '一次関数の変域', difficulty: 4,
    generate() {
      const a=pick([-3,-2,-1,1,2,3]), b=int(-4,4), left=int(-4,-1), right=int(1,4), y1=a*left+b, y2=a*right+b, min=Math.min(y1,y2), max=Math.max(y1,y2), answer=`${min}<=y<=${max}`;
      return { prompt:`一次関数 $${linearFunctionText(a,b)}$ で、$${left}\le x\le ${right}$ のときの $y$ の変域を答えなさい。<br><span class="small-note">例：-2&lt;=y&lt;=7</span>`, answer, evaluate:input=>compactMath(input).replace(/≤/g,'<=')===compactMath(answer), invalidAnswers:[`${y1}<=y<=${y2}`,`${left}<=y<=${right}`], hints:['区間の両端でyを求めます。','傾きが負なら、xが増えるほどyは減ります。'], explanation:[`$x=${left}$ のとき $y=${y1}$、$x=${right}$ のとき $y=${y2}$`,`小さい方は ${min}、大きい方は ${max}`,`答えは ${answer}`], commonMistake:'傾きが負の場合も、小さい値から順に変域を書く。' };
    }
  },
  {
    id: 'line-intersection-01', skillId: 'line-equation', title: '2直線の交点', difficulty: 5,
    generate() {
      const x=int(-3,4), y=int(-4,6), a1=pick([-3,-2,-1,1,2,3]), a2=pick([-3,-2,-1,1,2,3].filter(v=>v!==a1)), b1=y-a1*x, b2=y-a2*x, answer=`${x},${y}`;
      return { prompt:`2直線 $${linearFunctionText(a1,b1)}$ と $${linearFunctionText(a2,b2)}$ の交点を答えなさい。<br>${coordinateSvg({lines:[{a:a1,b:b1},{a:a2,b:b2}],points:[{x,y,label:'P'}],xMin:-6,xMax:6,yMin:-10,yMax:10})}<span class="small-note">例：2,3</span>`, answer, evaluate:coordinateEvaluator(x,y), invalidAnswers:[`${y},${x}`,`${x}`], hints:['交点では、2つの式のyの値が等しくなります。','2式を連立方程式として解きます。'], explanation:[`$${linearFunctionText(a1,b1).slice(2)}=${linearFunctionText(a2,b2).slice(2)}$ とおく`,`解くと $x=${x}$`,`代入して $y=${y}$`,`答えは ${answer}`], commonMistake:'x座標だけで終わらず、式へ代入してy座標も求める。' };
    }
  },
  {
    id: 'quadratic-graph-feature-01', skillId: 'quadratic-function-basic', title: '放物線の開く向き', difficulty: 2,
    generate() {
      const a=pick([-4,-3,-2,-1,1,2,3,4]), answer=a>0?'上':'下';
      return { prompt:`関数 $y=${a===1?'':a===-1?'-':a}x^2$ のグラフは、上と下のどちらに開きますか。<br>${coordinateSvg({curve:{type:'quadratic',a},xMin:-5,xMax:5,yMin:-15,yMax:15})}`, answer, choices:[{id:'上',label:'上に開く'},{id:'下',label:'下に開く'}], evaluate:input=>String(input).trim()===answer, invalidAnswers:[answer==='上'?'下':'上'], hints:['比例定数aの符号を見ます。'], explanation:[`$a=${a}$ は${a>0?'正':'負'}の数`,`したがって${answer}に開く`,`答えは ${answer}`], commonMistake:'aの絶対値は開き方の細さ、符号は開く向きを表す。' };
    }
  },
  {
    id: 'pattern-table-01', skillId: 'patterns-sequences', title: '表からnの式を作る', difficulty: 4,
    generate() {
      const a=pick([2,3,4,5]), b=pick([-3,-2,-1,1,2,3,4,5,6]), ns=[1,2,3,4], vals=ns.map(n=>a*n+b), answer=`${a}n${b>=0?`+${b}`:b}`;
      return { prompt:`次の表で、番号を$n$、個数を$y$とします。$y$を$n$の式で表しなさい。<br>${tableHtml(ns,vals)}<span class="small-note">例：3n+1</span>`, answer, evaluate:exactExpressionEvaluator(answer,`y=${answer}`), invalidAnswers:[`${b}n+${a}`,`${a}n`], hints:['nが1増えるとき、yがいくつ増えるかを見ます。','n=0まで戻した値が定数項です。'], explanation:[`1増えるごとに ${a} 増えるので、nの係数は ${a}`,`$n=1$ のとき ${a}+b=${vals[0]}$ より定数項は ${b}`,`答えは ${answer}`], commonMistake:'最初の表の値をそのまま定数項にしない。増え方と開始位置を分ける。' };
    }
  },
  {
    id: 'proportion-recipe-01', skillId: 'proportion-basic', title: '人数に合わせて材料を増やす', difficulty: 3, pack: 'relation-word',
    generate() {
      const base=pick([2,3,4]), target=base*pick([2,3,4]), amount=pick([50,80,100,120]), answer=amount*target/base;
      return {prompt:`${base}人分の料理に材料を${amount}g使います。同じ割合で${target}人分作るには、材料は何g必要ですか。`,answer,unit:'g',evaluate:numericEvaluator(answer),invalidAnswers:[amount+target-base,amount*base/target],
        hints:['人数が何倍になったかを考えます。',`$${target}\\div${base}$ 倍です。`],
        breakdown:[
          {question:'人数は何倍になりましたか。',answer:String(target/base),explanation:`${target}÷${base}=${target/base}倍です。`},
          {question:'材料を求める式はどれですか。',options:[`${amount}×${target/base}`,`${amount}÷${target/base}`,`${amount}+${target-base}`],answer:`${amount}×${target/base}`,explanation:'人数と同じ倍率で材料も増えます。'}
        ],
        explanation:[`人数は $${target}\\div${base}=${target/base}$ 倍`,`材料は $${amount}\\times${target/base}=${answer}$g`,`答えは ${answer}`],commonMistake:'人数の増えた「差」ではなく、何倍かを材料へ掛ける。'};
    }
  },
  {
    id: 'inverse-workers-01', skillId: 'inverse-proportion', title: '人数と作業日数の反比例', difficulty: 4, pack: 'relation-word',
    generate() {
      const workers=pick([2,3,4,5,6]), days=pick([6,8,10,12,15]), target=pick([2,3,4,5,6]);
      if(target===workers || workers*days%target) return this.generate();
      const answer=workers*days/target;
      return {prompt:`同じ速さで作業すると、${workers}人で${days}日かかる仕事があります。${target}人で行うと何日かかりますか。`,answer,unit:'日',evaluate:numericEvaluator(answer),invalidAnswers:[days*target/workers,days+(workers-target)],
        hints:['仕事の総量は「人数×日数」で一定と考えます。',`$${workers}\\times${days}=${workers*days}$ 人日です。`],
        breakdown:[
          {question:'仕事全体を表す人数×日数はいくつですか。',answer:String(workers*days),explanation:`${workers}×${days}=${workers*days}です。`},
          {question:'求める日数をx日とした式はどれですか。',options:[`${target}x=${workers*days}`,`${workers}x=${target*days}`,`x=${days}+${target}`],answer:`${target}x=${workers*days}`,explanation:'人数×日数が一定です。'}
        ],
        explanation:[`仕事量は $${workers}\\times${days}=${workers*days}$ 人日`,`$${target}\\times x=${workers*days}$`,`$x=${answer}$`,`答えは ${answer}`],commonMistake:'人数が増えるほど日数は減るため、比例ではなく反比例として考える。'};
    }
  },
  {
    id: 'inverse-gear-01', skillId: 'inverse-proportion', title: '歯車の回転数', difficulty: 4, pack: 'relation-word',
    generate() {
      const teeth1=pick([12,16,18,20,24]), rotations1=pick([10,12,15,18,20]), teeth2=pick([24,30,36,40,48]);
      if(teeth1*rotations1%teeth2) return this.generate();
      const answer=teeth1*rotations1/teeth2;
      return {prompt:`かみ合う2つの歯車があります。歯数${teeth1}の歯車が${rotations1}回転するとき、歯数${teeth2}の歯車は何回転しますか。`,answer,unit:'回転',evaluate:numericEvaluator(answer),invalidAnswers:[rotations1*teeth2/teeth1,rotations1+(teeth2-teeth1)],
        hints:['かみ合う歯の総数は両方で同じです。','歯数×回転数が一定になります。'],
        breakdown:[
          {question:'1つ目の歯車が送る歯の総数はいくつですか。',answer:String(teeth1*rotations1),explanation:`${teeth1}×${rotations1}=${teeth1*rotations1}です。`},
          {question:'2つ目の回転数をxとした式はどれですか。',options:[`${teeth2}x=${teeth1*rotations1}`,`${teeth1}x=${teeth2*rotations1}`,`x=${teeth2}-${teeth1}`],answer:`${teeth2}x=${teeth1*rotations1}`,explanation:'歯数×回転数を等しくします。'}
        ],
        explanation:[`$${teeth1}\\times${rotations1}=${teeth1*rotations1}$`,`$${teeth2}\\times x=${teeth1*rotations1}$`,`$x=${answer}$`,`答えは ${answer}`],commonMistake:'歯数の多い歯車ほど回転数は少なくなる。'};
    }
  },
  {
    id: 'linear-word-candle-01', skillId: 'linear-function-word', title: 'ろうそくの長さの変化', difficulty: 4, pack: 'function-word',
    generate() {
      const initial=pick([24,30,36,40]), decrease=pick([2,3,4]), time=int(2,6), answer=initial-decrease*time;
      if(answer<=0) return this.generate();
      return {prompt:`長さ${initial}cmのろうそくが、1分ごとに${decrease}cmずつ短くなります。火をつけてから${time}分後の長さは何cmですか。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[initial+decrease*time,decrease*time],
        hints:['最初の長さは切片です。','1分ごとに短くなるので、変化の割合は負です。',`長さを $y$、時間を $x$ とすると $y=-${decrease}x+${initial}$ です。`],
        breakdown:[
          {question:'変化の割合はどれですか。',options:[String(-decrease),String(decrease),String(initial)],answer:String(-decrease),explanation:'短くなるので負の値です。'},
          {question:'長さを表す式はどれですか。',options:[`y=-${decrease}x+${initial}`,`y=${decrease}x+${initial}`,`y=${initial}x-${decrease}`],answer:`y=-${decrease}x+${initial}`,explanation:'初めの長さから毎分の減少分を引きます。'}
        ],
        explanation:[`$y=-${decrease}x+${initial}$`,`$x=${time}$ を代入`,`$y=-${decrease}\\times${time}+${initial}=${answer}$`,`答えは ${answer}`],commonMistake:'減少する量の傾きはマイナスにする。'};
    }
  },
  {
    id: 'linear-word-temperature-01', skillId: 'linear-function-word', title: '温度の変化を式にする', difficulty: 4, pack: 'function-word',
    generate() {
      const initial=pick([18,20,22,24]), rate=pick([2,3,4]), time=int(3,8), answer=initial+rate*time;
      return {prompt:`ある液体の温度は最初${initial}℃で、加熱すると1分ごとに${rate}℃ずつ上がります。${time}分後の温度は何℃ですか。`,answer,unit:'℃',evaluate:numericEvaluator(answer),invalidAnswers:[rate*time,initial-rate*time],
        hints:['最初の温度は、時間が0のときの値です。','1分ごとの増加量が傾きです。'],
        breakdown:[
          {question:'時間をx分、温度をy℃とした式はどれですか。',options:[`y=${rate}x+${initial}`,`y=${initial}x+${rate}`,`y=${rate}x-${initial}`],answer:`y=${rate}x+${initial}`,explanation:'傾きが毎分の上昇、切片が最初の温度です。'},
          {question:`${time}分後を求めるにはxへ何を代入しますか。`,answer:String(time),explanation:`x=${time}を代入します。`}
        ],
        explanation:[`$y=${rate}x+${initial}$`,`$x=${time}$ を代入`,`$y=${rate}\\times${time}+${initial}=${answer}$`,`答えは ${answer}`],commonMistake:'毎分の増加分だけでなく、最初の温度も加える。'};
    }
  },
  {
    id: 'quadratic-word-slope-01', skillId: 'function-geometry', title: '斜面を進む距離と時間の2乗', difficulty: 5, pack: 'quadratic-word',
    generate() {
      const a=pick([2,3,4,5]), time=int(2,5), answer=a*time*time;
      return {prompt:`球が斜面を転がり始めてからx秒間に進む距離をycmとすると、$y=${a}x^2$ の関係があります。${time}秒後までに進む距離は何cmですか。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[a*time,a+time*time],
        hints:['xには経過時間を代入します。','$x^2$ はxを2回掛ける意味です。'],
        breakdown:[
          {question:`$x=${time}$ のとき、$x^2$ はいくつですか。`,answer:String(time*time),explanation:`${time}×${time}=${time*time}です。`},
          {question:'距離を求める式はどれですか。',options:[`${a}×${time}^2`,`${a}×${time}`,`${a}+${time}^2`],answer:`${a}×${time}^2`,explanation:'y=ax²へ時間を代入します。'}
        ],
        explanation:[`$y=${a}x^2$`,`$x=${time}$ を代入`,`$y=${a}\\times${time}^2=${answer}$`,`答えは ${answer}`],commonMistake:'時間をa倍するだけでなく、時間を2乗してからaを掛ける。'};
    }
  },
  {
    id: 'quadratic-word-braking-01', skillId: 'function-geometry', title: '制動距離と速さの2乗', difficulty: 5, pack: 'quadratic-word',
    generate() {
      const a=pick([1,2,3]), speed=pick([2,3,4,5,6]), answer=a*speed*speed;
      return {prompt:`ある模型の車では、速さを$x$m/s、ブレーキをかけてから止まるまでの距離を$y$mとすると、$y=${a}x^2$ の関係があります。速さが${speed}m/sのとき、止まるまでの距離は何mですか。`,answer,unit:'m',evaluate:numericEvaluator(answer),invalidAnswers:[a*speed,a+speed*speed],
        hints:['速さをxへ代入します。','xは2乗してからaを掛けます。'],
        breakdown:[{question:`速さが${speed}m/sのとき、xへ代入する数はいくつですか。`,answer:String(speed),explanation:`x=${speed}です。`},{question:'距離を求める式はどれですか。',options:[`${a}×${speed}^2`,`${a}×${speed}`,`${a}+${speed}^2`],answer:`${a}×${speed}^2`,explanation:'y=ax²へ速さを代入します。'}],
        explanation:[`$y=${a}x^2$`,`$x=${speed}$ を代入`,`$y=${a}\\times${speed}^2=${answer}$`,`答えは ${answer}`],commonMistake:'速さが2倍になると距離は2倍ではなく4倍になる。'};
    }
  }
];
