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

export const geometryTemplates = [
  {
    id: 'angle-vertical-01', skillId: 'angle-basic', title: '対頂角', difficulty: 1,
    generate() {
      const angle=pick([35,40,45,50,55,65,70]);
      const svg=geometrySvg({points:[{id:'A',x:95,y:65,dx:-20,dy:-12},{id:'B',x:425,y:275},{id:'C',x:425,y:65},{id:'D',x:95,y:275},{id:'O',x:260,y:170,dx:8,dy:-12}],segments:[['A','B'],['C','D']],arcs:[{cx:260,cy:170,r:44,start:212,end:328,label:`${angle}°`,labelX:238,labelY:218},{cx:260,cy:170,r:44,start:32,end:148,label:'x°',labelX:248,labelY:135}]});
      return {prompt:`2本の直線が点Oで交わっています。図の$x$を求めなさい。<br>${svg}`,answer:angle,unit:'°',evaluate:numericEvaluator(angle),invalidAnswers:[180-angle,90-angle],hints:['向かい合う角は対頂角です。','対頂角の大きさは等しくなります。'],explanation:['向かい合う2つの角は対頂角','対頂角は等しい',`$x=${angle}$`,`答えは ${angle}°`],commonMistake:'隣り合う角の和180°を使う問題ではなく、向かい合う対頂角をそのまま等しいと見る。'};
    }
  },
  {
    id: 'angle-parallel-corresponding-01', skillId: 'angle-basic', title: '平行線の同位角', difficulty: 2,
    generate() {
      const angle=pick([40,45,50,55,60,65,70]);
      const svg=geometrySvg({points:[{id:'A',label:'',x:60,y:90},{id:'B',label:'',x:460,y:90},{id:'C',label:'',x:60,y:250},{id:'D',label:'',x:460,y:250},{id:'E',label:'',x:165,y:35},{id:'F',label:'',x:350,y:310}],segments:[['A','B'],['C','D'],['E','F']],parallels:[['A','B',1],['C','D',1]],labels:false,arcs:[{cx:200,cy:90,r:35,start:0,end:56,label:`${angle}°`,labelX:225,labelY:78},{cx:297,cy:250,r:35,start:0,end:56,label:'x°',labelX:325,labelY:238}]});
      return {prompt:`2本の直線は平行です。図の$x$を求めなさい。<br>${svg}`,answer:angle,unit:'°',evaluate:numericEvaluator(angle),invalidAnswers:[180-angle],hints:['2つの角は、平行線を横切る直線の同じ位置にあります。','同位角は等しくなります。'],explanation:['平行線の同位角は等しい',`$x=${angle}$`,`答えは ${angle}°`],commonMistake:'同位角か、同側内角かを位置で確認する。同側内角なら和が180°。'};
    }
  },
  {
    id: 'angle-triangle-sum-01', skillId: 'angle-basic', title: '三角形の内角', difficulty: 2,
    generate() {
      const a=pick([35,40,45,50,55,60]), b=pick([45,50,55,60,65,70]); const answer=180-a-b;
      const svg=geometrySvg({points:[{id:'A',x:260,y:45,dx:8,dy:-8},{id:'B',x:85,y:285,dx:-20,dy:18},{id:'C',x:435,y:285,dx:8,dy:18}],segments:[['A','B'],['B','C'],['C','A']],arcs:[{cx:85,cy:285,r:38,start:306,end:360,label:`${a}°`,labelX:115,labelY:268},{cx:435,cy:285,r:38,start:180,end:234,label:`${b}°`,labelX:370,labelY:268},{cx:260,cy:45,r:38,start:54,end:126,label:'x°',labelX:250,labelY:98}]});
      return {prompt:`三角形ABCで、図の$x$を求めなさい。<br>${svg}`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[a+b,360-a-b],hints:['三角形の3つの内角の和は180°です。',`$x=${180}-${a}-${b}$ と考えます。`],explanation:[`$x+${a}+${b}=180$`,`$x=${answer}$`,`答えは ${answer}°`],commonMistake:'四角形の360°ではなく、三角形の内角の和180°を使う。'};
    }
  },
  {
    id: 'angle-exterior-01', skillId: 'angle-basic', title: '三角形の外角', difficulty: 3,
    generate() {
      const a=pick([35,40,45,50,55]), b=pick([50,55,60,65,70]), answer=a+b;
      const svg=geometrySvg({points:[{id:'A',x:255,y:45},{id:'B',x:90,y:275},{id:'C',x:390,y:275},{id:'D',x:485,y:275}],segments:[['A','B'],['B','C'],['C','A'],['C','D']],arcs:[{cx:90,cy:275,r:38,start:306,end:360,label:`${a}°`,labelX:118,labelY:258},{cx:255,cy:45,r:38,start:54,end:126,label:`${b}°`,labelX:245,labelY:98},{cx:390,cy:275,r:40,start:306,end:360,label:'x°',labelX:418,labelY:257}]});
      return {prompt:`三角形ABCの辺BCをDまで延長しました。外角$x$を求めなさい。<br>${svg}`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[180-a-b,180-answer],hints:['三角形の外角は、それと隣り合わない2つの内角の和です。'],explanation:[`外角は離れた2つの内角の和`,`$x=${a}+${b}=${answer}$`,`答えは ${answer}°`],commonMistake:'外角と隣の内角を足す方法でも解けるが、離れた2内角の和を使うと早い。'};
    }
  },
  {
    id: 'polygon-interior-sum-01', skillId: 'angle-basic', title: '多角形の内角の和', difficulty: 3,
    generate() {
      const n=pick([5,6,7,8,9,10]), answer=(n-2)*180;
      return {prompt:`${n}角形の内角の和を求めなさい。`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[n*180,(n-1)*180,360],hints:['1つの頂点から対角線を引き、三角形に分けます。',`${n}角形は${n-2}個の三角形に分けられます。`],explanation:[`三角形の個数は $${n}-2=${n-2}$`,`$(${n}-2)\\times180=${answer}$`,`答えは ${answer}°`],commonMistake:'辺の数nにそのまま180を掛けず、三角形の個数n−2を使う。'};
    }
  },
  {
    id: 'triangle-isosceles-angle-01', skillId: 'triangle-quadrilateral', title: '二等辺三角形の底角', difficulty: 2,
    generate() {
      const top=pick([40,50,60,70,80]), answer=(180-top)/2;
      const svg=geometrySvg({points:[{id:'A',x:260,y:40},{id:'B',x:95,y:285},{id:'C',x:425,y:285}],segments:[['A','B'],['B','C'],['C','A']],marks:[['A','B',1],['A','C',1]],arcs:[{cx:260,cy:40,r:40,start:56,end:124,label:`${top}°`,labelX:244,labelY:95},{cx:95,cy:285,r:38,start:306,end:360,label:'x°',labelX:125,labelY:267}]});
      return {prompt:`$AB=AC$ の二等辺三角形です。図の$x$を求めなさい。<br>${svg}`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[180-top,top/2],hints:['等しい辺に向かい合う角（底角）は等しくなります。','残りの角度を2等分します。'],explanation:[`底角の和は $180-${top}=${180-top}$`,`2つの底角は等しいので $(${180-top})\\div2=${answer}$`,`答えは ${answer}°`],commonMistake:'頂角を2で割るのではなく、180°から頂角を引いた残りを2等分する。'};
    }
  },
  {
    id: 'congruence-condition-01', skillId: 'congruence-basic', title: '三角形の合同条件', difficulty: 2,
    generate() {
      const type=pick(['SSS','SAS','ASA']);
      const correct={SSS:'A',SAS:'B',ASA:'C'}[type];
      const facts=type==='SSS'?'AB=DE、BC=EF、CA=FD':type==='SAS'?'AB=DE、AC=DF、∠A=∠D':'AB=DE、∠A=∠D、∠B=∠E';
      const labels={A:'3組の辺がそれぞれ等しい',B:'2組の辺とその間の角がそれぞれ等しい',C:'1組の辺とその両端の角がそれぞれ等しい'};
      return {prompt:`△ABCと△DEFについて、${facts} が分かっています。使える合同条件を選びなさい。`,answer:correct,evaluate:choiceEvaluator([correct]),choiceMode:'single',choices:Object.entries(labels).map(([id,label])=>({id,label})),invalidAnswers:Object.keys(labels).filter(id=>id!==correct),hints:['与えられた等しい辺と角を数えます。',type==='SAS'?'角が2辺の「間」にあるか確認します。':type==='ASA'?'等しい辺の両端にある角か確認します。':'3辺すべてが対応しています。'],explanation:[`与えられた条件は ${facts}`,`使える合同条件は ${correct}「${labels[correct]}」`,`答えは ${correct}`],commonMistake:'2辺と1角なら、角がその2辺の間にあることまで確認する。'};
    }
  },
  {
    id: 'congruence-correspondence-01', skillId: 'congruence-basic', title: '合同な三角形の対応', difficulty: 2,
    generate() {
      const answer='EF';
      return {prompt:`$\\triangle ABC\\equiv\\triangle DEF$ のとき、辺BCに対応する辺を答えなさい。`,answer,evaluate:textEvaluator('EF','FE'),invalidAnswers:['DE','DF','AB'],hints:['合同の式では、頂点を同じ順序で対応させます。','A↔D、B↔E、C↔Fです。'],explanation:['$A\\leftrightarrow D、B\\leftrightarrow E、C\\leftrightarrow F$','BCの両端B、Cに対応するのはE、F','答えは EF'],commonMistake:'図の見た目ではなく、合同記号に書かれた頂点の順序で対応を決める。'};
    }
  },
  {
    id: 'proof-assumption-conclusion-01', skillId: 'proof-foundation', title: '仮定と結論', difficulty: 2,
    generate() {
      const variant=pick([0,1]);
      const answer=variant?'AD=BC':'∠B=∠C';
      const prompt=variant?'四角形ABCDで「AB∥CD、AB=CDならば、AD=BCである」を証明します。結論を答えなさい。':'△ABCで「AB=ACならば、∠B=∠Cである」を証明します。結論を答えなさい。';
      return {prompt,answer,evaluate:textEvaluator(answer,answer.replace('∠','角')),invalidAnswers:variant?['AB∥CD','AB=CD']:['AB=AC'],hints:['「〜ならば」の前が仮定、後が結論です。'],explanation:[`証明したい「〜である」の部分が結論`,`答えは ${answer}`],commonMistake:'最初から与えられている条件（仮定）と、これから示すこと（結論）を逆にしない。'};
    }
  },
  {
    id: 'proof-reason-01', skillId: 'proof-foundation', title: '証明で使う根拠', difficulty: 3,
    generate() {
      const type=pick(['common','vertical','alternate']);
      const options=[{id:'A',label:'仮定だから'},{id:'B',label:'共通な辺だから'},{id:'C',label:'対頂角だから'},{id:'D',label:'錯角だから'}];
      const data={common:{statement:'AP=AP',answer:'B'},vertical:{statement:'∠AOB=∠COD',answer:'C'},alternate:{statement:'∠ABC=∠BCD（AB∥CD）',answer:'D'}}[type];
      const label=options.find(option=>option.id===data.answer).label;
      return {prompt:`証明の中で「${data.statement}」といえる根拠を選びなさい。`,answer:data.answer,evaluate:choiceEvaluator([data.answer]),choiceMode:'single',choices:options,invalidAnswers:options.map(o=>o.id).filter(id=>id!==data.answer),hints:[type==='common'?'同じ線分を2つの三角形が共有しています。':type==='vertical'?'2直線が交わったときに向かい合う角です。':'平行線を1本の直線が横切っています。'],explanation:[`「${data.statement}」の根拠は ${data.answer}「${label}」`,`答えは ${data.answer}`],commonMistake:'根拠の名称は似ていても、図のどの関係を使っているかを確認する。'};
    }
  },
  {
    id: 'proof-order-01', skillId: 'proof-foundation', title: '証明の順序', difficulty: 4,
    generate() {
      const answer='2,1,3,4';
      return {prompt:`次の証明文を正しい順序に並べ、番号を入力しなさい。<br><ol class="proof-lines"><li>よって、3組の辺がそれぞれ等しい。</li><li>仮定より、AB=AC、BP=CP。</li><li>したがって、△ABP≡△ACP。</li><li>合同な図形の対応する角は等しいので、∠BAP=∠CAP。</li></ol><span class="small-note">例：2,1,3,4</span>`,answer,evaluate:textEvaluator(answer),invalidAnswers:['1,2,3,4','2,3,1,4','2,1,4,3'],hints:['最初に仮定から分かることを書きます。','合同条件をまとめてから、合同を結論づけます。','合同の後に、対応する角が等しいことを使います。'],explanation:['仮定 → 合同条件 → 合同 → 合同から分かる性質の順','正しい順序は 2,1,3,4','答えは 2,1,3,4'],commonMistake:'合同を示す前に「合同な図形の性質」を使わない。根拠は結論より先に書く。'};
    }
  },
  {
    id: 'parallelogram-property-01', skillId: 'triangle-quadrilateral', title: '平行四辺形の性質', difficulty: 2,
    generate() {
      const choices=[
        {id:'A',label:'向かい合う辺はそれぞれ等しい'},
        {id:'B',label:'向かい合う角はそれぞれ等しい'},
        {id:'C',label:'対角線はそれぞれの中点で交わる'},
        {id:'D',label:'4つの辺はすべて等しい'},
        {id:'E',label:'対角線の長さは必ず等しい'},
        {id:'F',label:'4つの角はすべて直角'}
      ];
      const correct=['A','B','C'];
      return {prompt:`平行四辺形で必ず成り立つ性質を、すべて選びなさい。`,answer:correct.join(','),evaluate:choiceEvaluator(correct),choiceMode:'multiple',choices,invalidAnswers:['A','B','C','A,B','A,C','B,C','D','E','F','A,B,C,D'],hints:['平行四辺形すべてに成り立つものを選びます。長方形やひし形だけの性質は除きます。'],explanation:['A・B・Cはいずれも、すべての平行四辺形で成り立つ','Dはひし形、EとFは長方形では成り立つが、一般の平行四辺形には必ずしも成り立たない','答えは A,B,C'],commonMistake:'正しい性質が複数あります。「1つだけ選ぶ」のではなく、一般の平行四辺形すべてに成り立つものを漏れなく選ぶ。'};
    }
  },
  {
    id: 'area-rectangle-01', skillId: 'area-volume', title: '長方形の面積', difficulty: 1,
    generate() {
      const w=int(3,12), h=int(2,9), answer=w*h;
      const diagram=geometrySvg({points:[{id:'A',x:120,y:80},{id:'B',x:400,y:80},{id:'C',x:400,y:260},{id:'D',x:120,y:260}],segments:[['A','B'],['B','C'],['C','D'],['D','A']],viewBox:[0,0,520,340]});
      return {prompt:`${diagram}縦${h}cm、横${w}cmの長方形の面積を求めなさい。`,answer,unit:'cm²',evaluate:numericEvaluator(answer),invalidAnswers:[w+h,2*(w+h)],hints:['長方形の面積は、縦×横です。'],explanation:[`$${h}\\times${w}=${answer}$`,`答えは ${answer}`],commonMistake:'周の長さではなく、縦と横を掛ける。'};
    }
  },
  {
    id: 'volume-triangular-prism-01', skillId: 'area-volume', title: '三角柱の体積', difficulty: 3,
    generate() {
      const b=pick([4,6,8,10]), h=pick([3,5,7]), length=pick([4,6,8]), base=b*h/2, answer=base*length;
      return {prompt:`底面が底辺${b}cm、高さ${h}cmの三角形で、柱の高さが${length}cmの三角柱があります。体積を求めなさい。`,answer,unit:'cm³',evaluate:numericEvaluator(answer),invalidAnswers:[b*h*length,base+length],hints:['まず底面の三角形の面積を求めます。','柱の体積＝底面積×高さです。'],explanation:[`底面積は $${b}\\times${h}\\div2=${base}$`,`体積は $${base}\\times${length}=${answer}$`,`答えは ${answer}`],commonMistake:'三角形の面積で2で割ることを忘れない。'};
    }
  },
  {
    id: 'surface-cuboid-01', skillId: 'area-volume', title: '直方体の表面積', difficulty: 3,
    generate() {
      const a=int(2,7), b=int(3,8), c=int(4,9), answer=2*(a*b+b*c+c*a);
      return {prompt:`縦${a}cm、横${b}cm、高さ${c}cmの直方体の表面積を求めなさい。`,answer,unit:'cm²',evaluate:numericEvaluator(answer),invalidAnswers:[a*b*c,a*b+b*c+c*a],hints:['同じ大きさの面が2枚ずつあります。',`$2(${a}\\times${b}+${b}\\times${c}+${c}\\times${a})$ と表せます。`],explanation:[`$2(${a*b}+${b*c}+${c*a})$`,`$=${answer}$`,`答えは ${answer}`],commonMistake:'体積と混同せず、6つの面の面積を足す。'};
    }
  },
  {
    id: 'similarity-corresponding-side-01', skillId: 'similarity-basic', title: '相似な三角形の対応する辺', difficulty: 2,
    generate() {
      const base=pick([3,4,5,6]), scale=pick([2,3]), small=pick([4,5,6,7]), answer=small*scale;
      const diagram=geometrySvg({points:[{id:'A',x:70,y:250},{id:'B',x:200,y:250},{id:'C',x:120,y:100},{id:'D',x:285,y:270},{id:'E',x:470,y:270},{id:'F',x:355,y:55}],segments:[['A','B'],['B','C'],['C','A'],['D','E'],['E','F'],['F','D']],viewBox:[0,0,520,340]});
      return {prompt:`${diagram}$\\triangle ABC\\sim\\triangle DEF$ で、相似比 $AB:DE=1:${scale}$ です。$BC=${small}$cmのとき、対応する辺$EF$の長さを求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[small/scale,small+scale],hints:['相似の式に書かれた頂点の順序を対応させます。','BCに対応するのはEFです。'],explanation:[`$BC:EF=1:${scale}$`,`$EF=${small}\\times${scale}=${answer}$`,`答えは ${answer}`],commonMistake:'対応する頂点の順序を確認してから比を使う。'};
    }
  },
  {
    id: 'similarity-condition-01', skillId: 'similarity-basic', title: '三角形の相似条件', difficulty: 2,
    generate() {
      const choices=[{id:'A',label:'3組の辺の比がすべて等しい'},{id:'B',label:'2組の角がそれぞれ等しい'},{id:'C',label:'2組の辺の比と、その間の角がそれぞれ等しい'},{id:'D',label:'1組の辺の長さだけが等しい'}];
      return {prompt:'三角形の相似条件として正しいものを、すべて選びなさい。',choices,choiceMode:'multiple',answer:'A,B,C',evaluate:choiceEvaluator(['A','B','C']),invalidAnswers:['A','B','C','D','A,B'],hints:['合同条件ではなく、形が同じになる条件を考えます。'],explanation:['正しい相似条件は A・B・C','答えは A,B,C'],commonMistake:'辺の長さが1組等しいだけでは、相似とは限らない。'};
    }
  },
  {
    id: 'similarity-area-ratio-01', skillId: 'similarity-basic', title: '相似な図形の面積比', difficulty: 3,
    generate() {
      const m=pick([1,2,3]), n=pick([2,3,4,5].filter(x=>x>m)), answer=`${m*m}:${n*n}`;
      return {prompt:`相似な2つの三角形の相似比が ${m}:${n} です。面積比を最も簡単な整数比で答えなさい。`,answer,evaluate:ratioEvaluator(m*m,n*n),invalidAnswers:[`${m}:${n}`,`${m*2}:${n*2}`],hints:['面積比は相似比をそれぞれ2乗します。'],explanation:[`面積比は $${m}^2:${n}^2$`,`$=${answer}$`,`答えは ${answer}`],commonMistake:'面積比を相似比と同じにせず、2乗する。'};
    }
  },
  {
    id: 'similarity-parallel-segment-01', skillId: 'similarity-basic', title: '平行線と線分比', difficulty: 4,
    generate() {
      const ad=pick([2,3,4,5]), db=pick([2,3,4]), ae=pick([3,4,5,6]), answer=ae*(ad+db)/ad;
      if(!Number.isInteger(answer)) return this.generate();
      const diagram=geometrySvg({points:[{id:'A',x:260,y:55},{id:'B',x:70,y:285},{id:'C',x:450,y:285},{id:'D',x:165,y:170},{id:'E',x:355,y:170}],segments:[['A','B'],['A','C'],['B','C'],['D','E']],parallels:[['D','E',1],['B','C',1]],viewBox:[0,0,520,340]});
      return {prompt:`${diagram}$DE\\parallel BC$ で、$AD=${ad}$cm、$DB=${db}$cm、$AE=${ae}$cmです。$AC$の長さを求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[ae*ad/(ad+db),ae+db],hints:['平行線によって、△ADEと△ABCは相似です。',`$AD:AB=AE:AC$ を使います。`],explanation:[`$AB=${ad}+${db}=${ad+db}$`,`$${ad}:${ad+db}=${ae}:AC$`,`$AC=${answer}$`,`答えは ${answer}`],commonMistake:'ADとDBではなく、対応するADとABを比べる。'};
    }
  },
  {
    id: 'circle-inscribed-angle-01', skillId: 'circle-basic', title: '中心角と円周角', difficulty: 2,
    generate() {
      const answer=pick([25,30,35,40,45,50,55,60]), center=answer*2;
      const diagram=geometrySvg({points:[{id:'O',x:260,y:175,dx:10,dy:5},{id:'A',x:110,y:220},{id:'B',x:410,y:220},{id:'P',x:260,y:45}],segments:[['O','A'],['O','B'],['P','A'],['P','B']],circles:[{cx:260,cy:175,r:155}],viewBox:[0,0,520,350]});
      return {prompt:`${diagram}弧ABに対する中心角$\\angle AOB$が${center}°です。同じ弧ABに対する円周角$\\angle APB$を求めなさい。`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[center,180-center],hints:['同じ弧に対する円周角は、中心角の半分です。'],explanation:[`$${center}\\div2=${answer}$`,`答えは ${answer}`],commonMistake:'円周角は中心角と同じではなく、半分になる。'};
    }
  },
  {
    id: 'circle-same-arc-01', skillId: 'circle-basic', title: '同じ弧に対する円周角', difficulty: 2,
    generate() {
      const answer=pick([28,32,36,42,48,54,64]);
      return {prompt:`同じ円周上に4点A、B、P、Qがあります。$\\angle APB=${answer}°$ のとき、同じ弧ABに対する$\\angle AQB$を求めなさい。`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[180-answer,answer*2],hints:['同じ弧に対する円周角は等しくなります。'],explanation:[`$\\angle AQB=\\angle APB=${answer}°$`,`答えは ${answer}`],commonMistake:'補角にせず、同じ弧に対する円周角はそのまま等しい。'};
    }
  },
  {
    id: 'circle-tangent-radius-01', skillId: 'circle-basic', title: '接線と半径', difficulty: 2,
    generate() {
      const diagram=geometrySvg({points:[{id:'O',x:235,y:175},{id:'T',x:390,y:175},{id:'P',x:390,y:45}],segments:[['O','T'],['T','P']],circles:[{cx:235,cy:175,r:155}],rightAngles:[['T','O','P']],viewBox:[0,0,520,350]});
      const choices=[{id:'A',label:'45°'},{id:'B',label:'60°'},{id:'C',label:'90°'},{id:'D',label:'180°'}];
      return {prompt:`${diagram}点Tで円に接する直線TPと、半径OTがつくる角$\\angle OTP$は何度ですか。`,choices,answer:'C',evaluate:choiceEvaluator(['C']),invalidAnswers:['A','B','D'],hints:['接点に引いた半径は、接線に垂直です。'],explanation:['接線と接点を通る半径は垂直','よって90°','答えは C'],commonMistake:'図の見た目ではなく、接線と半径が垂直という性質を使う。'};
    }
  },
  {
    id: 'pythagorean-hypotenuse-01', skillId: 'pythagorean-basic', title: '斜辺を求める', difficulty: 2,
    generate() {
      const triple=pick([[3,4,5],[5,12,13],[6,8,10],[8,15,17]]), [a,b,c]=triple;
      const diagram=geometrySvg({points:[{id:'A',x:100,y:275},{id:'B',x:420,y:275},{id:'C',x:100,y:65}],segments:[['A','B'],['B','C'],['C','A']],rightAngles:[['A','B','C']],viewBox:[0,0,520,340]});
      return {prompt:`${diagram}直角をはさむ2辺の長さが${a}cmと${b}cmの直角三角形があります。斜辺の長さを求めなさい。`,answer:c,unit:'cm',evaluate:numericEvaluator(c),invalidAnswers:[a+b,c*c],hints:['斜辺をcとすると、$a^2+b^2=c^2$です。'],explanation:[`$c^2=${a}^2+${b}^2=${c*c}$`,`$c=${c}$`,`答えは ${c}`],commonMistake:'最後に平方根をとって、辺の長さを答える。'};
    }
  },
  {
    id: 'pythagorean-leg-01', skillId: 'pythagorean-basic', title: '直角をはさむ辺を求める', difficulty: 3,
    generate() {
      const triple=pick([[3,4,5],[5,12,13],[6,8,10],[8,15,17]]), known=triple[0], answer=triple[1], hyp=triple[2];
      return {prompt:`斜辺が${hyp}cm、他の1辺が${known}cmの直角三角形があります。残りの辺の長さを求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[hyp+known,Math.sqrt(hyp*hyp+known*known)],hints:['斜辺の2乗から、分かっている辺の2乗を引きます。'],explanation:[`$x^2=${hyp}^2-${known}^2=${answer*answer}$`,`$x=${answer}$`,`答えは ${answer}`],commonMistake:'斜辺が分かっている場合は、足し算ではなく引き算になる。'};
    }
  },
  {
    id: 'pythagorean-rectangle-diagonal-01', skillId: 'pythagorean-basic', title: '長方形の対角線', difficulty: 3,
    generate() {
      const triple=pick([[3,4,5],[5,12,13],[6,8,10],[8,15,17]]), [w,h,d]=triple;
      const diagram=geometrySvg({points:[{id:'A',x:100,y:80},{id:'B',x:420,y:80},{id:'C',x:420,y:270},{id:'D',x:100,y:270}],segments:[['A','B'],['B','C'],['C','D'],['D','A'],['A','C','geometry-highlight']],viewBox:[0,0,520,340]});
      return {prompt:`${diagram}縦${h}cm、横${w}cmの長方形の対角線ACの長さを求めなさい。`,answer:d,unit:'cm',evaluate:numericEvaluator(d),invalidAnswers:[w+h,w*h],hints:['長方形の対角線は、直角三角形の斜辺になります。'],explanation:[`$AC^2=${w}^2+${h}^2=${d*d}$`,`$AC=${d}$`,`答えは ${d}`],commonMistake:'縦と横を足すのではなく、三平方の定理を使う。'};
    }
  },
  {
    id:'similarity-shadow-building-01', skillId:'similarity-basic', title:'影から建物の高さを求める', difficulty:4, pack:'similarity-word',
    generate(){
      const scale=pick([2,3,4]), personHeight=pick([120,140,150,160]), personShadow=pick([60,70,80]), buildingShadow=personShadow*scale, answer=personHeight*scale;
      const diagram=geometrySvg({points:[{id:'A',x:70,y:275},{id:'B',x:70,y:210},{id:'C',x:190,y:275},{id:'D',x:290,y:275},{id:'E',x:290,y:75},{id:'F',x:470,y:275}],segments:[['A','B'],['A','C'],['B','C','geometry-highlight'],['D','E'],['D','F'],['E','F','geometry-highlight']],rightAngles:[['A','B','C'],['D','E','F']],viewBox:[0,0,540,340]});
      return {prompt:`${diagram}同じ時刻に、身長${personHeight}cmの人の影が${personShadow}cm、建物の影が${buildingShadow}cmでした。地面は水平で、太陽の光は平行に差しています。建物の高さを求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[buildingShadow-personShadow,buildingShadow/personShadow,personHeight+buildingShadow],hints:['人と影、建物と影でできる2つの直角三角形は相似です。','高さの比と影の長さの比は等しくなります。'],breakdown:[{question:'2つの三角形が相似になる理由として最も適切なものはどれですか。',options:['どちらも直角をもち、太陽光の角も等しいから','影の長さが等しいから','建物と人の高さが等しいから'],answer:'どちらも直角をもち、太陽光の角も等しいから',explanation:'2組の角がそれぞれ等しいため相似です。'},{question:`建物の影は、人の影の何倍ですか。`,answer:String(scale),explanation:`${buildingShadow} ÷ ${personShadow} = ${scale}`},{question:`建物の高さは、人の身長の何倍になりますか。`,answer:String(scale),explanation:'相似なので、対応する長さは同じ倍率になります。'},{question:`${personHeight} × ${scale} はいくつですか。`,answer:String(answer),explanation:`${personHeight} × ${scale} = ${answer}cm`}],explanation:[`影の比は $${buildingShadow}:${personShadow}=${scale}:1$`,`高さも同じ比なので $${personHeight}\\times${scale}=${answer}$`,`答えは ${answer}cm`],commonMistake:'影の長さを足し引きせず、相似な図形の対応する長さの比を使う。'};
    }
  },
  {
    id:'similarity-map-scale-01', skillId:'similarity-basic', title:'縮尺図から実際の距離を求める', difficulty:3, pack:'similarity-word',
    generate(){
      const denominator=pick([10000,20000,25000,50000]), mapCm=pick([2,3,4,5,6]), actualCm=mapCm*denominator, answer=actualCm/100000;
      return {prompt:`ある地図の縮尺は1:${denominator}です。地図上でA駅からB駅までの長さを測ると${mapCm}cmでした。実際の距離は何kmですか。`,answer,unit:'km',evaluate:numericEvaluator(answer),invalidAnswers:[mapCm*denominator/1000,mapCm/denominator,mapCm*denominator],hints:['縮尺1:nは、地図上1cmが実際にはn cmという意味です。','最後にcmをkmへ直します。'],breakdown:[{question:`地図上1cmは、実際には何cmですか。`,answer:String(denominator),explanation:`縮尺1:${denominator}なので、実際は${denominator}cmです。`},{question:`地図上${mapCm}cmは、実際には何cmですか。`,answer:String(actualCm),explanation:`${mapCm} × ${denominator} = ${actualCm}cm`},{question:'100000cmは何kmですか。',answer:'1',explanation:'100cm=1m、1000m=1kmなので、100000cm=1kmです。'},{question:`${actualCm}cmは何kmですか。`,answer:String(answer),explanation:`${actualCm} ÷ 100000 = ${answer}km`}],explanation:[`実際の長さは $${mapCm}\\times${denominator}=${actualCm}$cm`,`$${actualCm}\\div100000=${answer}$km`,`答えは ${answer}km`],commonMistake:'縮尺を掛けた後、cmからkmへの単位変換を忘れない。'};
    }
  },
  {
    id:'similarity-river-width-01', skillId:'similarity-basic', title:'相似を使って川幅を測る', difficulty:5, pack:'similarity-word',
    generate(){
      const small=pick([3,4,5,6]), base=pick([4,5,6,8]), factor=pick([2,3,4]), large=base*factor, answer=small*factor;
      return {prompt:`川岸の点Aの正面に、対岸の木Pがあります。岸に沿ってAからBまで${large}m進み、Bから岸に垂直な方向へ${small}m進んだ点をDとします。さらに岸に沿ってBからCまで${base}m戻ったところ、P・C・Dが一直線上に並びました。$AB:BC=${large}:${base}$ のとき、川幅APを求めなさい。`,answer,unit:'m',evaluate:numericEvaluator(answer),invalidAnswers:[small,answer/factor,large+base],hints:['平行なAPとBD、一直線上の条件から2つの三角形が相似になります。',`$AP:BD=BC:AB$ ではなく、図の対応を確認します。`],breakdown:[{question:`ABはBCの何倍ですか。`,answer:String(factor),explanation:`${large} ÷ ${base} = ${factor}`},{question:'相似な三角形で、川幅APに対応する長さはどれですか。',options:['BD','AB','BC'],answer:'BD',explanation:'どちらも岸に垂直な辺です。'},{question:`大きい三角形の倍率が${factor}倍なら、対応する高さも何倍ですか。`,answer:String(factor),explanation:'相似な図形では、対応する辺は同じ倍率です。'},{question:`BDが${small}mのとき、APを求めなさい。`,answer:String(small*factor),explanation:`${small} × ${factor} = ${small*factor}m`}],explanation:[`$AB:BC=${large}:${base}=${factor}:1$`,`対応する高さも${factor}:1`,`$AP=${small}\\times${factor}=${small*factor}$`,`答えは ${small*factor}m`],commonMistake:'対応する辺を先に確認し、横の倍率を縦の長さにも使う。'};
    }
  },
  {
    id:'circle-diameter-angle-01', skillId:'circle-basic', title:'直径に対する円周角', difficulty:3, pack:'circle-word',
    generate(){
      const diagram=geometrySvg({points:[{id:'O',x:260,y:175},{id:'A',x:95,y:175},{id:'B',x:425,y:175},{id:'P',x:260,y:38}],segments:[['A','B'],['A','P'],['P','B']],circles:[{cx:260,cy:175,r:165}],viewBox:[0,0,520,350]});
      const choices=[{id:'A',label:'45°'},{id:'B',label:'90°'},{id:'C',label:'120°'},{id:'D',label:'180°'}];
      return {prompt:`${diagram}ABは円Oの直径で、Pは円周上の点です。$\\angle APB$の大きさを選びなさい。`,choices,answer:'B',evaluate:choiceEvaluator(['B']),invalidAnswers:['A','C','D'],hints:['直径ABに対する中心角は180°です。','同じ弧に対する円周角は中心角の半分です。'],breakdown:[{question:'直径ABに対する中心角∠AOBは何度ですか。',answer:'180',explanation:'A・O・Bは一直線上にあります。'},{question:'円周角は、同じ弧に対する中心角の何分の1ですか。',options:['2分の1','2倍','同じ'],answer:'2分の1',explanation:'円周角は中心角の半分です。'},{question:'180÷2はいくつですか。',answer:'90',explanation:'180÷2=90°'}],explanation:['直径に対する中心角は180°','$180\\div2=90$','答えは B'],commonMistake:'直径を見つけたら、その直径に対する円周角は90°になる。'};
    }
  },
  {
    id:'circle-cyclic-quadrilateral-01', skillId:'circle-basic', title:'円に内接する四角形', difficulty:4, pack:'circle-word',
    generate(){
      const angle=pick([68,72,76,84,95,102,108]), answer=180-angle;
      return {prompt:`四角形ABCDは円に内接しています。$\\angle A=${angle}°$ のとき、向かい合う角$\\angle C$を求めなさい。`,answer,unit:'°',evaluate:numericEvaluator(answer),invalidAnswers:[angle,360-angle,90-angle],hints:['円に内接する四角形では、向かい合う角の和が180°です。'],breakdown:[{question:'円に内接する四角形の向かい合う角の和は何度ですか。',answer:'180',explanation:'内接四角形の性質です。'},{question:`∠Cを求める式はどれですか。`,options:[`180−${angle}`,`360−${angle}`,`${angle}÷2`],answer:`180−${angle}`,explanation:'向かい合う角の和が180°だからです。'},{question:`180−${angle}はいくつですか。`,answer:String(answer),explanation:`180−${angle}=${answer}°`}],explanation:[`$\\angle A+\\angle C=180°$`,`$\\angle C=180-${angle}=${answer}°$`,`答えは ${answer}°`],commonMistake:'四角形全体の360°ではなく、円に内接する四角形の向かい合う角は180°。'};
    }
  },
  {
    id:'circle-two-tangents-01', skillId:'circle-basic', title:'同じ点から引いた接線', difficulty:4, pack:'circle-word',
    generate(){
      const answer=pick([5,6,7,8,9,12]);
      const diagram=geometrySvg({points:[{id:'O',x:210,y:175},{id:'A',x:350,y:95},{id:'B',x:350,y:255},{id:'P',x:465,y:175}],segments:[['O','A'],['O','B'],['A','P','geometry-highlight'],['B','P','geometry-highlight']],circles:[{cx:210,cy:175,r:160}],rightAngles:[['A','O','P'],['B','O','P']],viewBox:[0,0,540,350]});
      return {prompt:`${diagram}円Oの外部の点Pから、円に接する2本の線分PA、PBを引きました。$PA=${answer}$cmのとき、PBの長さを求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[answer*2,answer/2,0],hints:['円の外部の同じ点から引いた2本の接線の長さは等しくなります。'],breakdown:[{question:'PAとPBに共通しているものはどれですか。',options:['同じ外部の点Pから円へ引いた接線','同じ半径','円の直径'],answer:'同じ外部の点Pから円へ引いた接線',explanation:'2本とも点Pから円へ引いた接線です。'},{question:'同じ外部の点から引いた接線の長さの関係はどれですか。',options:['等しい','一方が2倍','和が半径になる'],answer:'等しい',explanation:'接線の長さの定理によりPA=PBです。'},{question:`PA=${answer}cmならPBは何cmですか。`,answer:String(answer),explanation:`PB=PA=${answer}cm`}],explanation:['同じ外部の点から引いた2本の接線は等しい',`$PB=PA=${answer}$`,`答えは ${answer}cm`],commonMistake:'図の傾きや見た目ではなく、同じ点から引いた接線の性質を使う。'};
    }
  },
  {
    id:'pythagorean-ladder-01', skillId:'pythagorean-basic', title:'壁にかけたはしご', difficulty:4, pack:'pythagorean-word',
    generate(){
      const [ground,height,ladder]=pick([[3,4,5],[5,12,13],[8,15,17],[6,8,10]]);
      return {prompt:`長さ${ladder}mのはしごを垂直な壁に立てかけたところ、はしごの下端は壁から${ground}m離れていました。はしごの上端は地面から何mの高さにありますか。`,answer:height,unit:'m',evaluate:numericEvaluator(height),invalidAnswers:[ladder-ground,ladder+ground,Math.sqrt(ladder*ladder+ground*ground)],hints:['壁と地面は垂直なので、はしごを斜辺とする直角三角形です。','高さの2乗＝はしごの2乗−地面の距離の2乗です。'],breakdown:[{question:'直角三角形の斜辺にあたるものはどれですか。',options:['はしご','壁に沿った高さ','壁から下端までの距離'],answer:'はしご',explanation:'直角の向かい側にある最も長い辺がはしごです。'},{question:`高さをx mとすると、式はどれですか。`,options:[`x²+${ground}²=${ladder}²`,`x²=${ladder}²+${ground}²`,`x+${ground}=${ladder}`],answer:`x²+${ground}²=${ladder}²`,explanation:'直角をはさむ2辺の2乗の和が斜辺の2乗です。'},{question:`x²=${ladder*ladder}-${ground*ground}はいくつですか。`,answer:String(height*height),explanation:`${ladder*ladder}-${ground*ground}=${height*height}`},{question:`x²=${height*height}のとき、長さxはいくつですか。`,answer:String(height),explanation:`長さなのでx=${height}mです。`}],explanation:[`$x^2+${ground}^2=${ladder}^2$`,`$x^2=${ladder*ladder}-${ground*ground}=${height*height}$`,`$x=${height}$`,`答えは ${height}m`],commonMistake:'はしごが斜辺なので、斜辺の2乗から地面側の辺の2乗を引く。'};
    }
  },
  {
    id:'pythagorean-cuboid-diagonal-01', skillId:'pythagorean-basic', title:'直方体の対角線', difficulty:5, pack:'pythagorean-word',
    generate(){
      const [a,b,base,c,answer]=pick([[3,4,5,12,13],[6,8,10,24,26],[5,12,13,84,85]]);
      return {prompt:`縦${a}cm、横${b}cm、高さ${c}cmの直方体があります。1つの頂点から最も遠い頂点までの直線距離を求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[a+b+c,base+c,Math.sqrt(a*a+b*b+c*c*c)],hints:['まず底面の対角線を求めます。','底面の対角線と高さで、もう1つの直角三角形ができます。'],breakdown:[{question:`底面の対角線の2乗はどれですか。`,options:[`${a}²+${b}²`,`${a}+${b}`,`${a}²−${b}²`],answer:`${a}²+${b}²`,explanation:'底面は長方形なので三平方の定理を使います。'},{question:`底面の対角線は何cmですか。`,answer:String(base),explanation:`√(${a*a}+${b*b})=${base}cm`},{question:`空間対角線をdとすると、式はどれですか。`,options:[`d²=${base}²+${c}²`,`d=${base}+${c}`,`d²=${c}²−${base}²`],answer:`d²=${base}²+${c}²`,explanation:'底面対角線と高さが直角をはさむ2辺です。'},{question:`dの長さを求めなさい。`,answer:String(answer),explanation:`d=√(${base*base}+${c*c})=${answer}cm`}],explanation:[`底面対角線は $\\sqrt{${a}^2+${b}^2}=${base}$`,`空間対角線は $\\sqrt{${base}^2+${c}^2}=${answer}$`,`答えは ${answer}cm`],commonMistake:'3辺を足さず、底面と空間で三平方の定理を2回使う。'};
    }
  },
  {
    id:'pythagorean-surface-shortest-01', skillId:'pythagorean-basic', title:'展開図上の最短距離', difficulty:5, pack:'pythagorean-word',
    generate(){
      const [a,b,h,answer]=pick([[2,3,12,13],[3,5,15,17],[4,5,12,15]]), width=a+b;
      return {prompt:`縦${a}cm、横${b}cm、高さ${h}cmの直方体があります。隣り合う2つの側面を通って、ある頂点から反対側の頂点まで表面上を最短で進みます。2つの側面を開いて1枚の長方形にしたとき、その横は${a}+${b}cmになります。最短距離を求めなさい。`,answer,unit:'cm',evaluate:numericEvaluator(answer),invalidAnswers:[a+b+h,width+h,a*b*h],hints:['隣り合う2面を開くと、横(a+b)cm、縦h cmの長方形になります。','最短経路は、その長方形の対角線です。'],breakdown:[{question:`2つの側面を開いた長方形の横の長さは何cmですか。`,answer:String(width),explanation:`${a}+${b}=${width}cm`},{question:'表面上の最短経路は、展開した長方形のどの線ですか。',options:['対角線','周の半分','縦と横の和'],answer:'対角線',explanation:'平面上の2点間の最短距離は直線です。'},{question:`最短距離をdとすると、式はどれですか。`,options:[`d²=${width}²+${h}²`,`d=${width}+${h}`,`d²=${h}²−${width}²`],answer:`d²=${width}²+${h}²`,explanation:'長方形の対角線に三平方の定理を使います。'},{question:`dを求めなさい。`,answer:String(answer),explanation:`d=√(${width*width}+${h*h})=${answer}cm`}],explanation:[`展開後の横は $${a}+${b}=${width}$cm`,`$d^2=${width}^2+${h}^2=${answer*answer}$`,`$d=${answer}$`,`答えは ${answer}cm`],commonMistake:'直方体の辺をそのまま足さず、通る面を開いて平面の対角線にする。'};
    }
  },
  {
    id:'counting-outfits-01', skillId:'counting-basic', title:'組み合わせを積で数える', difficulty:1,
    generate(){
      const tops=int(2,5), bottoms=int(2,4), answer=tops*bottoms;
      return {prompt:`上着が${tops}種類、ズボンが${bottoms}種類あります。上着とズボンを1つずつ選ぶ組み合わせは何通りですか。`,answer,evaluate:numericEvaluator(answer),invalidAnswers:[tops+bottoms,answer-1],hints:['上着1種類ごとに、ズボンをすべて組み合わせられます。'],explanation:[`$${tops}\\times${bottoms}=${answer}$`,`答えは ${answer}`],commonMistake:'種類数を足すのではなく、段階ごとの選び方を掛ける。'};
    }
  },
  {
    id:'counting-coins-tree-01', skillId:'counting-basic', title:'樹形図で数える', difficulty:1,
    generate(){
      const n=pick([2,3]), answer=2**n;
      const labels=n===2?['表・表','表・裏','裏・表','裏・裏']:['表表表','表表裏','表裏表','表裏裏','裏表表','裏表裏','裏裏表','裏裏裏'];
      return {prompt:`硬貨を${n}回投げます。表・裏の出方は全部で何通りありますか。${dataListHtml(labels)}`,answer,evaluate:numericEvaluator(answer),invalidAnswers:[n*2,n+2],hints:['1回ごとに表・裏の2通りに枝分かれします。'],explanation:[`$2^{${n}}=${answer}$`,`答えは ${answer}`],commonMistake:'結果の順序を区別し、枝分かれを漏れなく数える。'};
    }
  },
  {
    id:'counting-two-dice-01', skillId:'counting-basic', title:'2つのさいころの場合の数', difficulty:2,
    generate(){
      const choices=[{id:'A',label:'12通り'},{id:'B',label:'21通り'},{id:'C',label:'36通り'},{id:'D',label:'6通り'}];
      return {prompt:'区別できる2つのさいころを同時に投げます。出方は全部で何通りありますか。',choices,answer:'C',evaluate:choiceEvaluator(['C']),invalidAnswers:['A','B','D'],hints:['1つ目の6通りそれぞれに、2つ目の6通りがあります。'],explanation:['$6\\times6=36$','答えは C'],commonMistake:'和の種類ではなく、順序を区別した出方を数える。'};
    }
  },
  {
    id:'probability-die-01', skillId:'probability-basic', title:'さいころの確率', difficulty:1,
    generate(){
      const type=pick(['even','large']); const fav=3, total=6;
      const label=type==='even'?'偶数の目が出る':'4以上の目が出る';
      return {prompt:`1個のさいころを投げるとき、${label}確率を求めなさい。<br><span class="small-note">分数で入力（例：1/2）</span>`,answer:'1/2',evaluate:rationalEvaluator(1,2),invalidAnswers:['3/5','1/3','3'],hints:['起こりうる6通りは同様に確からしいです。条件に合う目を数えます。'],explanation:[`条件に合うのは${fav}通り、全部で${total}通り`,`$\\frac{${fav}}{${total}}=\\frac12$`,'答えは 1/2'],commonMistake:'条件に合う数だけでなく、全体の場合の数で割る。'};
    }
  },
  {
    id:'probability-two-coins-01', skillId:'probability-basic', title:'硬貨2枚の確率', difficulty:2,
    generate(){
      return {prompt:`2枚の硬貨を同時に投げるとき、1枚だけ表になる確率を求めなさい。${dataListHtml(['表・表','表・裏','裏・表','裏・裏'])}`,answer:'1/2',evaluate:rationalEvaluator(1,2),invalidAnswers:['1/4','2/3','1'],hints:['「表・裏」と「裏・表」は別の出方です。'],explanation:['1枚だけ表は「表・裏」「裏・表」の2通り','全部は4通り','$\\frac24=\\frac12$','答えは 1/2'],commonMistake:'順序を区別した4通りから、条件に合う2通りを数える。'};
    }
  },
  {
    id:'probability-two-dice-sum-01', skillId:'probability-basic', title:'2つのさいころの和', difficulty:3,
    generate(){
      const target=pick([5,7,9]); const fav=target===5?4:target===7?6:4; const g=gcd(fav,36), ans=fractionText(fav,36);
      return {prompt:`区別できる2つのさいころを投げるとき、出た目の和が${target}になる確率を求めなさい。`,answer:ans,evaluate:rationalEvaluator(fav,36),invalidAnswers:[`${fav}/11`,`${fav}/12`,String(fav)],hints:['出方の全体は36通りです。和が目標になる順序つきの組を数えます。'],explanation:[`和が${target}になる出方は${fav}通り`,`$\\frac{${fav}}{36}=${ans}$`,`答えは ${ans}`],commonMistake:'和の種類は11個でも、それぞれが同じ確率ではない。全36通りを分母にする。'};
    }
  },
  {
    id:'data-median-01', skillId:'data-summary', title:'中央値', difficulty:1,
    generate(){
      const values=Array.from({length:7},()=>int(2,18)).sort((a,b)=>a-b), answer=values[3];
      return {prompt:`次のデータの中央値を求めなさい。${dataListHtml(values)}`,answer,evaluate:numericEvaluator(answer),invalidAnswers:[values.reduce((a,b)=>a+b,0)/7,values[0],values[6]],hints:['小さい順に並んでいるので、中央の4番目を見ます。'],explanation:[`7個の中央は4番目`,`中央値は ${answer}`],commonMistake:'中央値は平均ではなく、並べたときの中央の値。'};
    }
  },
  {
    id:'data-mode-01', skillId:'data-summary', title:'最頻値', difficulty:1,
    generate(){
      const mode=int(3,12), others=[mode-2,mode-1,mode+1,mode+2].filter(v=>v>0), values=[mode,mode,mode,...others].sort((a,b)=>a-b);
      return {prompt:`次のデータの最頻値を求めなさい。${dataListHtml(values)}`,answer:mode,evaluate:numericEvaluator(mode),invalidAnswers:[values[Math.floor(values.length/2)],Math.max(...values)-Math.min(...values)],hints:['最も多く現れる値を探します。'],explanation:[`${mode}が3回で最も多い`,`最頻値は ${mode}`],commonMistake:'最頻値は最大値ではなく、最も多く現れる値。'};
    }
  },
  {
    id:'data-histogram-01', skillId:'data-summary', title:'ヒストグラムを読む', difficulty:2,
    generate(){
      const values=[int(1,4),int(2,6),int(3,7),int(1,5)], labels=['0–9','10–19','20–29','30–39']; const index=int(0,3), answer=values[index];
      return {prompt:`${histogramSvg({labels,values,title:'得点の度数分布'})}${labels[index]}点の階級に入る人数を答えなさい。`,answer,unit:'人',evaluate:numericEvaluator(answer),invalidAnswers:[index+1,values.reduce((a,b)=>a+b,0)],hints:['横軸で階級を見つけ、その棒の高さを読みます。'],explanation:[`${labels[index]}点の棒の高さは${answer}` ,`答えは ${answer}`],commonMistake:'全体人数ではなく、指定された階級の棒だけを読む。'};
    }
  },
  {
    id:'boxplot-iqr-01', skillId:'boxplot-data', title:'四分位範囲', difficulty:2,
    generate(){
      const q1=int(3,7), iqr=int(4,8), q3=q1+iqr;
      return {prompt:`あるデータの第1四分位数は${q1}、第3四分位数は${q3}です。四分位範囲を求めなさい。`,answer:iqr,evaluate:numericEvaluator(iqr),invalidAnswers:[q1+q3,q3],hints:['四分位範囲＝第3四分位数−第1四分位数です。'],explanation:[`$${q3}-${q1}=${iqr}$`,`答えは ${iqr}`],commonMistake:'足し算ではなく、箱の右端から左端を引く。'};
    }
  },
  {
    id:'boxplot-compare-01', skillId:'boxplot-data', title:'箱ひげ図を比較する', difficulty:2,
    generate(){
      const a={min:1,q1:4,med:7,q3:10,max:15}, b={min:2,q1:6,med:9,q3:12,max:16};
      const choices=[{id:'A',label:'中央値はAの方が大きい'},{id:'B',label:'中央値はBの方が大きい'},{id:'C',label:'四分位範囲はAの方が大きい'},{id:'D',label:'最大値はAの方が大きい'}];
      return {prompt:`${boxplotSvg({a,b})}図から必ず読み取れる正しい記述を1つ選びなさい。`,choices,answer:'B',evaluate:choiceEvaluator(['B']),invalidAnswers:['A','C','D'],hints:['箱の中の太い線が中央値です。'],explanation:['Aの中央値は7、Bの中央値は9','よってBの方が大きい','答えは B'],commonMistake:'箱の端ではなく、箱の中の中央値の線を比較する。'};
    }
  },
  {
    id:'boxplot-spread-01', skillId:'boxplot-data', title:'分布の広がり', difficulty:3,
    generate(){
      const choices=[{id:'A',label:'四分位範囲が大きいほど中央50%の散らばりが大きい'},{id:'B',label:'中央値が大きいほど必ず散らばりも大きい'},{id:'C',label:'箱の長さは平均値を表す'},{id:'D',label:'ひげの長さは人数を表す'}];
      return {prompt:'箱ひげ図について正しい説明を1つ選びなさい。',choices,answer:'A',evaluate:choiceEvaluator(['A']),invalidAnswers:['B','C','D'],hints:['箱の長さは第1四分位数から第3四分位数までです。'],explanation:['箱の長さは四分位範囲で、中央50%の散らばりを表す','答えは A'],commonMistake:'中央値の大小と散らばりの大小は別の情報。'};
    }
  },
  {
    id:'sampling-estimate-01', skillId:'sampling-basic', title:'標本から全体を推定する', difficulty:2,
    generate(){
      const sample=pick([50,100,200]), rate=pick([20,30,40,60]), population=pick([500,1000,1500]), count=sample*rate/100, answer=population*rate/100;
      return {prompt:`${population}人の集団から無作為に${sample}人を選んで調べたところ、${count}人がある意見に賛成しました。全体では約何人が賛成すると推定できますか。`,answer,unit:'人',evaluate:numericEvaluator(answer),invalidAnswers:[count,population-count],hints:['まず標本での賛成割合を求め、全体人数に掛けます。'],explanation:[`標本での割合は $${count}\\div${sample}=${rate/100}$`,`$${population}\\times${rate/100}=${answer}$`,`答えは ${answer}`],commonMistake:'標本の人数をそのまま答えず、同じ割合を全体に当てはめる。'};
    }
  },
  {
    id:'sampling-random-01', skillId:'sampling-basic', title:'無作為抽出', difficulty:1,
    generate(){
      const choices=[{id:'A',label:'学校全体の傾向を知るため、全生徒からくじで100人を選ぶ'},{id:'B',label:'学校全体の傾向を知るため、数学部員だけに聞く'},{id:'C',label:'駅の利用者全体を知るため、朝7時の利用者だけに聞く'},{id:'D',label:'市民全体を知るため、自分の家族だけに聞く'}];
      return {prompt:'母集団を偏りなく調べる標本の選び方として、最も適切なものを選びなさい。',choices,answer:'A',evaluate:choiceEvaluator(['A']),invalidAnswers:['B','C','D'],hints:['母集団の一部だけに偏らず、誰もが選ばれる可能性がある方法を探します。'],explanation:['全生徒からくじで選ぶ方法は、特定の集団に偏りにくい','答えは A'],commonMistake:'集めやすい人だけを選ぶと、母集団を代表しないことがある。'};
    }
  },
  {
    id:'sampling-survey-01', skillId:'sampling-basic', title:'全数調査と標本調査', difficulty:2,
    generate(){
      const choices=[{id:'A',label:'食品工場で製品を壊して強度を調べる'},{id:'B',label:'クラス30人の出欠を確認する'},{id:'C',label:'学級委員を決める投票を数える'},{id:'D',label:'少人数のチーム全員の身長を測る'}];
      return {prompt:'標本調査が特に適している例を1つ選びなさい。',choices,answer:'A',evaluate:choiceEvaluator(['A']),invalidAnswers:['B','C','D'],hints:['全てを調べると、時間・費用が大きいか、対象を壊してしまうものを考えます。'],explanation:['破壊検査は全製品を調べられないため、一部を標本として調べる','答えは A'],commonMistake:'人数が少なく全員を容易に調べられる場合は、全数調査が適する。'};
    }
  },
  {
    id:'proof-needed-conditions-01', skillId:'proof-foundation', title:'合同に必要な条件を選ぶ', difficulty:4, pack:'proof-word',
    generate(){
      const choices=[
        {id:'A',label:'仮定より AB=AC'},
        {id:'B',label:'仮定より BP=CP'},
        {id:'C',label:'APは共通'},
        {id:'D',label:'∠BAP=∠CAP'},
        {id:'E',label:'△ABPと△ACPの面積は等しい'}
      ];
      return {prompt:'△ABCでAB=AC、点PはBCの中点です。△ABPと△ACPの合同を示すために、直接使う条件をすべて選びなさい。',choices,choiceMode:'multiple',answer:'A,B,C',evaluate:choiceEvaluator(['A','B','C']),invalidAnswers:['A,B','A,C','B,C','A,B,C,D','D,E'],hints:['3組の辺がそれぞれ等しいことを示せる条件を探します。','「PはBCの中点」からBP=CPが分かります。'],breakdown:[{question:'ABとACが等しい根拠は何ですか。',options:['仮定','対頂角','共通'],answer:'仮定',explanation:'問題文にAB=ACと与えられています。'},{question:'BPとCPが等しい根拠は何ですか。',options:['PがBCの中点','平行線','合同後の性質'],answer:'PがBCの中点',explanation:'中点は線分を等しい2つに分けます。'},{question:'2つの三角形が共有する辺はどれですか。',answer:'AP',explanation:'APは両方の三角形に含まれます。'}],explanation:['AB=AC、BP=CP、AP=APの3組の辺を使う','よって必要な条件はA・B・C','答えは A,B,C'],commonMistake:'合同を示した後に分かる角の等しさを、合同条件として先に使わない。'};
    }
  },
  {
    id:'proof-find-gap-01', skillId:'proof-foundation', title:'証明の不足を見つける', difficulty:5, pack:'proof-word',
    generate(){
      const choices=[
        {id:'A',label:'AP=APが書かれていない'},
        {id:'B',label:'AB=ACの根拠が書かれていない'},
        {id:'C',label:'合同条件の名称が間違っている'},
        {id:'D',label:'結論を先に書いている'}
      ];
      return {prompt:'次の証明には不足があります。<div class="proof-quote">△ABPと△ACPにおいて、仮定よりAB=AC、PはBCの中点なのでBP=CP。よって3組の辺がそれぞれ等しいので、△ABP≡△ACP。</div>不足している記述を1つ選びなさい。',choices,answer:'A',evaluate:choiceEvaluator(['A']),invalidAnswers:['B','C','D'],hints:['「3組の辺」と書くために、今示されている辺の組を数えます。'],breakdown:[{question:'現在書かれている等しい辺は何組ですか。',answer:'2',explanation:'AB=ACとBP=CPの2組です。'},{question:'2つの三角形に共通する辺はどれですか。',answer:'AP',explanation:'APは同じ線分なのでAP=APです。'},{question:'不足している記述はどれですか。',options:['AP=AP','∠BAP=∠CAP','AB∥CP'],answer:'AP=AP',explanation:'3組目の辺の等しさが必要です。'}],explanation:['3組の辺を使うにはAP=APも必要','不足しているのはA','答えは A'],commonMistake:'証明の結論が正しそうでも、合同条件に必要な情報がすべて書かれているか確認する。'};
    }
  },
  {
    id:'proof-parallelogram-condition-01', skillId:'proof-foundation', title:'平行四辺形になる条件', difficulty:4, pack:'proof-word',
    generate(){
      const choices=[
        {id:'A',label:'2組の向かい合う辺がそれぞれ平行'},
        {id:'B',label:'2組の向かい合う辺がそれぞれ等しい'},
        {id:'C',label:'対角線がそれぞれの中点で交わる'},
        {id:'D',label:'1組の向かい合う角だけが等しい'},
        {id:'E',label:'対角線の長さだけが等しい'}
      ];
      return {prompt:'四角形が平行四辺形であると判断できる条件を、すべて選びなさい。',choices,choiceMode:'multiple',answer:'A,B,C',evaluate:choiceEvaluator(['A','B','C']),invalidAnswers:['A','B','C','A,B','A,C','A,B,C,D','D,E'],hints:['平行四辺形になるための代表的な判定条件を確認します。','長方形だけに成り立つ性質と混同しないようにします。'],breakdown:[{question:'向かい合う2組の辺が平行なら、何と判断できますか。',answer:'平行四辺形',explanation:'これは定義そのものです。'},{question:'対角線が互いを二等分する四角形は何ですか。',answer:'平行四辺形',explanation:'平行四辺形になるための条件の1つです。'}],explanation:['A・B・Cはいずれも平行四辺形になるための条件','DとEだけでは決められない','答えは A,B,C'],commonMistake:'平行四辺形の性質と、平行四辺形になるための条件を区別しつつ、複数の正しい条件をすべて選ぶ。'};
    }
  },
  {
    id:'probability-without-replacement-01', skillId:'probability-basic', title:'戻さずにくじを引く', difficulty:4, pack:'probability-word',
    generate(){
      const red=3, blue=2;
      return {prompt:'袋に赤い玉3個、青い玉2個があります。玉を1個取り出して戻さず、続けてもう1個取り出します。2個とも赤である確率を求めなさい。<br><span class="small-note">分数で入力</span>',answer:'3/10',evaluate:rationalEvaluator(3,10),invalidAnswers:['9/25','3/5','1/2'],hints:['1回目に赤を引く確率と、その後に赤を引く確率を掛けます。','1個戻さないので、2回目は全体も赤玉も1個ずつ減ります。'],breakdown:[{question:'1回目に赤を引く確率は何ですか。',answer:'3/5',explanation:'全部5個のうち赤は3個です。'},{question:'1回目が赤だった後、残りは全部で何個ですか。',answer:'4',explanation:'1個取り出して戻さないので4個です。'},{question:'残った赤玉は何個ですか。',answer:'2',explanation:'赤を1個取り出したので2個です。'},{question:'2回とも赤の確率は何ですか。',answer:'3/10',explanation:'3/5×2/4=6/20=3/10です。'}],explanation:['$\\frac35\\times\\frac24=\\frac6{20}=\\frac3{10}$','答えは 3/10'],commonMistake:'戻さない場合、2回目も3/5のままにはならない。'};
    }
  },
  {
    id:'probability-at-least-one-01', skillId:'probability-basic', title:'少なくとも1回を余事象で求める', difficulty:4, pack:'probability-word',
    generate(){
      const n=pick([2,3]);
      const denom=2**n, answer=`${denom-1}/${denom}`;
      return {prompt:`硬貨を${n}回投げるとき、少なくとも1回は表が出る確率を求めなさい。<br><span class="small-note">分数で入力</span>`,answer,evaluate:rationalEvaluator(denom-1,denom),invalidAnswers:[`1/${denom}`,`${n}/${denom}`,'1/2'],hints:['「少なくとも1回表」の反対は「すべて裏」です。','1から、すべて裏になる確率を引きます。'],breakdown:[{question:'「少なくとも1回表」の反対の出来事は何ですか。',options:['すべて裏','すべて表','表と裏が同数'],answer:'すべて裏',explanation:'1回も表が出ない場合です。'},{question:`${n}回すべて裏になる確率は何ですか。`,answer:`1/${denom}`,explanation:`(1/2)^${n}=1/${denom}です。`},{question:'求める確率は、1から何を引きますか。',answer:`1/${denom}`,explanation:'余事象の確率を引きます。'}],explanation:[`$1-\\frac1{${denom}}=\\frac{${denom-1}}{${denom}}$`,`答えは ${answer}`],commonMistake:'条件に合う場合を複雑に足す前に、反対の出来事が1種類で数えやすくないか確認する。'};
    }
  },
  {
    id:'probability-card-number-01', skillId:'counting-basic', title:'カードで2桁の整数を作る', difficulty:4, pack:'probability-word',
    generate(){
      const choices=[{id:'A',label:'12'},{id:'B',label:'21'},{id:'C',label:'23'},{id:'D',label:'32'},{id:'E',label:'13'},{id:'F',label:'31'}];
      return {prompt:'1、2、3と書かれた3枚のカードから2枚を選び、順に並べて2桁の整数を作ります。作ることのできる整数を、すべて選びなさい。',choices,choiceMode:'multiple',answer:'A,B,C,D,E,F',evaluate:choiceEvaluator(['A','B','C','D','E','F']),invalidAnswers:['A,C,E','A,B,C','A,B,C,D,E','A,B,C,D,E,F,G'],hints:['十の位を決めた後、残り2枚から一の位を選びます。','12と21は異なる整数です。'],breakdown:[{question:'十の位が1のとき、何通り作れますか。',answer:'2',explanation:'12と13です。'},{question:'十の位は何種類選べますか。',answer:'3',explanation:'1、2、3の3種類です。'},{question:'全部で何通りですか。',answer:'6',explanation:'3×2=6通りです。'}],explanation:['作れる整数は12、13、21、23、31、32の6個','選択肢ではA・B・C・D・E・F','答えは A,B,C,D,E,F'],commonMistake:'カードを選ぶ組だけでなく、並べる順序も区別する。'};
    }
  },
  {
    id:'data-boxplot-claims-01', skillId:'boxplot-data', title:'箱ひげ図から正しい主張を選ぶ', difficulty:4, pack:'data-word',
    generate(){
      const a={min:1,q1:4,med:7,q3:10,max:16}, b={min:3,q1:5,med:9,q3:11,max:14};
      const choices=[{id:'A',label:'Bの中央値はAより大きい'},{id:'B',label:'Aの範囲はBより大きい'},{id:'C',label:'AとBの四分位範囲は等しい'},{id:'D',label:'Bのすべての値はAのすべての値より大きい'},{id:'E',label:'Aの平均値は7である'}];
      return {prompt:`${boxplotSvg({a,b,min:0,max:18})}図から必ず正しいといえるものを、すべて選びなさい。`,choices,choiceMode:'multiple',answer:'A,B,C',evaluate:choiceEvaluator(['A','B','C']),invalidAnswers:['A','A,B','A,B,C,D','D,E'],hints:['中央値、範囲、四分位範囲をそれぞれ別に読み取ります。','箱ひげ図だけでは平均値や個々の値の大小までは分かりません。'],breakdown:[{question:'AとBの中央値はそれぞれいくつですか。',answer:'7,9',explanation:'箱の中の線を読みます。'},{question:'AとBの範囲はそれぞれいくつですか。',answer:'15,11',explanation:'最大値−最小値です。'},{question:'AとBの四分位範囲はそれぞれいくつですか。',answer:'6,6',explanation:'第3四分位数−第1四分位数です。'}],explanation:['Aは中央値、Bは範囲、Cは四分位範囲について正しい','DとEは箱ひげ図だけでは判断できない','答えは A,B,C'],commonMistake:'箱ひげ図から読み取れない平均値や、全データの個別比較を断定しない。'};
    }
  },
  {
    id:'data-misleading-axis-01', skillId:'data-summary', title:'グラフの見せ方を見抜く', difficulty:4, pack:'data-word',
    generate(){
      const choices=[{id:'A',label:'縦軸が0から始まっていないため、差が実際より大きく見える'},{id:'B',label:'棒グラフでは数値を比較できない'},{id:'C',label:'縦軸の目盛りが細かいほど必ず誤りである'},{id:'D',label:'棒の色が違うため比較できない'}];
      return {prompt:'商品Aの満足度は80点、商品Bは84点でした。広告では縦軸を79点から85点までにした棒グラフを使い、Bの棒がAより非常に高く見えるようにしています。このグラフを見る際の注意として最も適切なものを選びなさい。',choices,answer:'A',evaluate:choiceEvaluator(['A']),invalidAnswers:['B','C','D'],hints:['数値の差は4点です。グラフの縦軸がどこから始まるかに注目します。'],breakdown:[{question:'AとBの得点差は何点ですか。',answer:'4',explanation:'84−80=4点です。'},{question:'縦軸が79から始まると、棒の見た目の差はどうなりますか。',options:['大きく見える','小さく見える','変わらない'],answer:'大きく見える',explanation:'0からの全体の高さではなく、狭い範囲だけを拡大するためです。'}],explanation:['縦軸を途中から始めると、小さな差が大きく見えることがある','最も適切なのはA','答えは A'],commonMistake:'グラフの形だけで判断せず、軸の始点・目盛り・実際の数値を確認する。'};
    }
  },
  {
    id:'sampling-bias-claim-01', skillId:'sampling-basic', title:'偏った調査からの結論を見抜く', difficulty:4, pack:'data-word',
    generate(){
      const choices=[{id:'A',label:'利用者だけを調べているため、市民全体を代表していない可能性がある'},{id:'B',label:'100人以上なら必ず市民全体を代表する'},{id:'C',label:'割合が70%を超えているので結論は必ず正しい'},{id:'D',label:'アンケートでは標本調査を使ってはいけない'}];
      return {prompt:'市内の新しいスポーツ施設について、施設の入口で利用者200人に聞いたところ、180人が「満足」と答えました。担当者は「市民の90%がこの施設に満足している」と結論づけました。この結論の問題点として最も適切なものを選びなさい。',choices,answer:'A',evaluate:choiceEvaluator(['A']),invalidAnswers:['B','C','D'],hints:['誰に聞いたかを確認します。','施設を利用していない市民が標本に含まれていません。'],breakdown:[{question:'アンケートに答えたのはどのような人ですか。',answer:'施設の利用者',explanation:'施設の入口で調査しています。'},{question:'調べたい母集団は誰ですか。',answer:'市民全体',explanation:'結論は市民全体について述べています。'},{question:'標本は母集団を偏りなく代表していますか。',options:['代表していない可能性がある','必ず代表している'],answer:'代表していない可能性がある',explanation:'利用者だけに偏っています。'}],explanation:['施設利用者だけの回答を市民全体へ広げるのは偏りがある','問題点はA','答えは A'],commonMistake:'標本の人数だけでなく、母集団からどのように選ばれたかを確認する。'};
    }
  }
];
