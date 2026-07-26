const int = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = values => values[int(0, values.length - 1)];
const signed = n => n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
const normalize = value => String(value).trim().replace(/[，,]/g, '').replace(/[−ー–]/g, '-');
const numericEvaluator = expected => input => {
  const value = Number(normalize(input));
  return Number.isFinite(value) && Math.abs(value - expected) < 1e-9;
};

const choiceEvaluator = expectedIds => input => {
  const expected = [...expectedIds].map(String).sort();
  const actual = String(input).trim().split(/[，,、;\s]+/).filter(Boolean).map(v => v.toUpperCase()).sort();
  return actual.length === expected.length && actual.every((value, index) => value === expected[index]);
};

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const fractionText = (numerator, denominator) => {
  const sign = denominator < 0 ? -1 : 1;
  const divisor = gcd(numerator, denominator);
  const n = sign * numerator / divisor;
  const d = Math.abs(denominator) / divisor;
  return d === 1 ? String(n) : `${n}/${d}`;
};
const rationalEvaluator = (numerator, denominator) => input => {
  const value = normalize(input).replace(/\s+/g, '');
  const match = value.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (match && Number(match[2]) !== 0) return Math.abs(Number(match[1]) / Number(match[2]) - numerator / denominator) < 1e-9;
  const decimal = Number(value);
  return Number.isFinite(decimal) && Math.abs(decimal - numerator / denominator) < 1e-9;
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

const compactMath = value => normalize(value)
  .toLowerCase()
  .replace(/\s+/g, '')
  .replace(/[－−–—]/g, '-')
  .replace(/×/g, '*')
  .replace(/²/g, '^2');

const exactExpressionEvaluator = (...accepted) => input => {
  const value = compactMath(input);
  return accepted.map(compactMath).includes(value);
};

const pairEvaluator = (expectedX, expectedY) => input => {
  const value = String(input).trim().toLowerCase().replace(/\s+/g, '').replace(/[()]/g, '');
  const labelled = value.match(/x=?([+-]?\d+(?:\.\d+)?)[,，、;]y=?([+-]?\d+(?:\.\d+)?)/);
  if (labelled) return Number(labelled[1]) === expectedX && Number(labelled[2]) === expectedY;
  const plain = value.match(/^([+-]?\d+(?:\.\d+)?)[,，、;]([+-]?\d+(?:\.\d+)?)$/);
  return Boolean(plain) && Number(plain[1]) === expectedX && Number(plain[2]) === expectedY;
};

const unorderedPairEvaluator = (a, b) => input => {
  const value = String(input).trim().toLowerCase().replace(/\s+/g, '').replace(/x=/g, '').replace(/[{}()]/g, '');
  const parts = value.split(/[,，、;]/).map(Number).filter(Number.isFinite);
  const expected = [a, b].sort((x,y)=>x-y);
  return parts.length === 2 && parts.sort((x,y)=>x-y).every((v,i)=>v === expected[i]);
};

const inequalityEvaluator = (variable, operator, boundary) => input => {
  const normalized = String(input).trim().toLowerCase().replace(/\s+/g, '')
    .replace(/≦|≤/g, '<=').replace(/≧|≥/g, '>=').replace(/＜/g, '<').replace(/＞/g, '>');
  return normalized === `${variable}${operator}${boundary}`;
};

const ratioEvaluator = (left, right) => input => {
  const normalized = String(input).trim().replace(/\s+/g, '').replace(/[：]/g, ':');
  return normalized === `${left}:${right}`;
};

const linearFunctionText = (a, b = 0) => {
  const xTerm = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  if (b === 0) return `y=${xTerm}`;
  return `y=${xTerm}${b > 0 ? `+${b}` : b}`;
};

const linearFunctionEvaluator = (a, b = 0) => input => {
  const value = compactMath(input).replace(/−/g, '-');
  const accepted = [linearFunctionText(a,b), linearFunctionText(a,b).replace('y=','')];
  return accepted.map(compactMath).includes(value);
};

const slopeInterceptEvaluator = (a, b) => input => {
  const value = String(input).trim().toLowerCase().replace(/\s+/g,'').replace(/[()（）]/g,'').replace(/[，、]/g,',');
  const labelled = value.match(/a=?([+-]?\d+(?:\.\d+)?),b=?([+-]?\d+(?:\.\d+)?)/);
  if (labelled) return Number(labelled[1]) === a && Number(labelled[2]) === b;
  const plain = value.match(/^([+-]?\d+(?:\.\d+)?),([+-]?\d+(?:\.\d+)?)$/);
  return Boolean(plain) && Number(plain[1]) === a && Number(plain[2]) === b;
};

const tableHtml = (xs, ys) => `<div class="math-table"><table><tr><th>x</th>${xs.map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>y</th>${ys.map(y=>`<td>${y}</td>`).join('')}</tr></table></div>`;

const coordinateSvg = ({ points = [], line = null, lines = [], curve = null, xMin = -5, xMax = 5, yMin = -5, yMax = 5, labelPoints = true } = {}) => {
  const width = 520, height = 360, pad = 42;
  const sx = x => pad + (x - xMin) * (width - pad * 2) / (xMax - xMin);
  const sy = y => height - pad - (y - yMin) * (height - pad * 2) / (yMax - yMin);
  const grid = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) grid.push(`<line class="graph-grid" x1="${sx(x)}" y1="${pad}" x2="${sx(x)}" y2="${height-pad}"/>`);
  const yStep = (yMax-yMin)>16 ? 2 : 1;
  for (let y = Math.ceil(yMin/yStep)*yStep; y <= Math.floor(yMax); y += yStep) grid.push(`<line class="graph-grid" x1="${pad}" y1="${sy(y)}" x2="${width-pad}" y2="${sy(y)}"/>`);
  const labels = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) if (x !== 0) labels.push(`<text class="graph-tick" x="${sx(x)}" y="${sy(0)+20}" text-anchor="middle">${x}</text>`);
  for (let y = Math.ceil(yMin/yStep)*yStep; y <= Math.floor(yMax); y += yStep) if (y !== 0) labels.push(`<text class="graph-tick" x="${sx(0)-12}" y="${sy(y)+4}" text-anchor="end">${y}</text>`);
  let path = '';
  const allLines = [...lines, ...(line ? [line] : [])];
  allLines.forEach((item, index) => {
    const yA=item.a*xMin+item.b, yB=item.a*xMax+item.b;
    path += `<line class="graph-line ${index ? 'graph-line-secondary' : ''}" x1="${sx(xMin)}" y1="${sy(yA)}" x2="${sx(xMax)}" y2="${sy(yB)}"/>`;
  });
  if (curve) {
    const segments=[]; let current=[];
    for(let i=0;i<=240;i++){
      const x=xMin+(xMax-xMin)*i/240;
      const invalid=curve.type==='inverse' && Math.abs(x)<.12;
      const y=invalid?NaN:(curve.type==='inverse'?curve.a/x:curve.type==='quadratic'?curve.a*x*x:curve.a*x);
      if(!invalid && Number.isFinite(y) && y>=yMin-.3 && y<=yMax+.3) current.push(`${current.length?'L':'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
      else if(current.length){ segments.push(current.join(' ')); current=[]; }
    }
    if(current.length) segments.push(current.join(' '));
    path += segments.map(d=>`<path class="graph-line" d="${d}" fill="none"/>`).join('');
  }
  const dots = points.map((p,i)=>`<g><circle class="graph-point" cx="${sx(p.x)}" cy="${sy(p.y)}" r="6"/>${labelPoints?`<text class="graph-point-label" x="${sx(p.x)+10}" y="${sy(p.y)-10}">${p.label||String.fromCharCode(65+i)}</text>`:''}</g>`).join('');
  const clipId = `plot-${Math.random().toString(36).slice(2)}`;
  return `<div class="graph-wrap"><svg class="coordinate-graph" viewBox="0 0 ${width} ${height}" role="img" aria-label="座標平面"><defs><clipPath id="${clipId}"><rect x="${pad}" y="${pad}" width="${width-pad*2}" height="${height-pad*2}" rx="12"/></clipPath></defs><rect class="graph-bg" x="${pad}" y="${pad}" width="${width-pad*2}" height="${height-pad*2}" rx="12"/>${grid.join('')}<line class="graph-axis" x1="${pad}" y1="${sy(0)}" x2="${width-pad}" y2="${sy(0)}"/><line class="graph-axis" x1="${sx(0)}" y1="${pad}" x2="${sx(0)}" y2="${height-pad}"/><text class="graph-axis-label" x="${width-pad+10}" y="${sy(0)+5}">x</text><text class="graph-axis-label" x="${sx(0)+8}" y="${pad-10}">y</text>${labels.join('')}<g clip-path="url(#${clipId})">${path}</g>${dots}</svg></div>`;
};

const coordinateEvaluator = (x, y) => input => {
  const value = String(input).trim().replace(/[()（）\s]/g,'').replace(/[，、]/g,',');
  const parts = value.split(',').map(Number);
  return parts.length === 2 && parts[0] === x && parts[1] === y;
};


const textEvaluator = (...accepted) => input => {
  const value = String(input).trim().replace(/\s+/g, '').replace(/[，、]/g, ',');
  return accepted.map(item => String(item).replace(/\s+/g, '').replace(/[，、]/g, ',')).includes(value);
};

const geometrySvg = ({ points, segments = [], rays = [], arcs = [], marks = [], parallels = [], rightAngles = [], circles = [], labels = true, viewBox = [0, 0, 520, 340] }) => {
  const [vx, vy, vw, vh] = viewBox;
  const byId = Object.fromEntries(points.map(point => [point.id, point]));
  const line = (aId, bId, className = 'geometry-line') => {
    const a = byId[aId], b = byId[bId];
    return `<line class="${className}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  };
  const segmentMarkup = segments.map(([a,b,cls]) => line(a,b,cls || 'geometry-line')).join('');
  const rayMarkup = rays.map(([a,b]) => {
    const p=byId[a], q=byId[b], dx=q.x-p.x, dy=q.y-p.y, len=Math.hypot(dx,dy)||1;
    const ex=q.x+dx/len*55, ey=q.y+dy/len*55;
    return `<line class="geometry-line" x1="${p.x}" y1="${p.y}" x2="${ex}" y2="${ey}" marker-end="url(#geo-arrow)"/>`;
  }).join('');
  const circleMarkup = circles.map(circle => `<circle class="geometry-circle" cx="${circle.cx}" cy="${circle.cy}" r="${circle.r}"/>`).join('');
  const pointMarkup = points.map(point => `<g><circle class="geometry-point" cx="${point.x}" cy="${point.y}" r="4"/>${labels ? `<text class="geometry-label" x="${point.x+(point.dx??10)}" y="${point.y+(point.dy??-10)}">${point.label || point.id}</text>` : ''}</g>`).join('');
  const markMarkup = marks.map(([aId,bId,count=1]) => {
    const a=byId[aId], b=byId[bId], mx=(a.x+b.x)/2, my=(a.y+b.y)/2, dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1, nx=-dy/len, ny=dx/len;
    return Array.from({length:count},(_,i)=>{const off=(i-(count-1)/2)*7;return `<line class="geometry-mark" x1="${mx+dx/len*off-nx*7}" y1="${my+dy/len*off-ny*7}" x2="${mx+dx/len*off+nx*7}" y2="${my+dy/len*off+ny*7}"/>`;}).join('');
  }).join('');
  const parallelMarkup = parallels.map(([aId,bId,count=1]) => {
    const a=byId[aId], b=byId[bId], mx=(a.x+b.x)/2, my=(a.y+b.y)/2, dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1, ux=dx/len, uy=dy/len, nx=-uy, ny=ux;
    return Array.from({length:count},(_,i)=>{const off=(i-(count-1)/2)*9;const cx=mx+ux*off,cy=my+uy*off;return `<path class="geometry-parallel" d="M ${cx-ux*8-nx*5} ${cy-uy*8-ny*5} L ${cx} ${cy} L ${cx-ux*8+nx*5} ${cy-uy*8+ny*5}"/>`;}).join('');
  }).join('');
  const rightMarkup = rightAngles.map(([vertexId,aId,bId]) => {
    const v=byId[vertexId], a=byId[aId], b=byId[bId];
    const norm=(p)=>{const dx=p.x-v.x,dy=p.y-v.y,l=Math.hypot(dx,dy)||1;return [dx/l,dy/l]};
    const [u1,u2]=norm(a), [w1,w2]=norm(b), size=16;
    const p1=[v.x+u1*size,v.y+u2*size], p2=[p1[0]+w1*size,p1[1]+w2*size], p3=[v.x+w1*size,v.y+w2*size];
    return `<path class="geometry-right" d="M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}"/>`;
  }).join('');
  const arcMarkup = arcs.map(({cx,cy,r,start,end,label,labelX,labelY,className='geometry-arc'}) => {
    const rad=d=>d*Math.PI/180, x1=cx+r*Math.cos(rad(start)), y1=cy+r*Math.sin(rad(start)), x2=cx+r*Math.cos(rad(end)), y2=cy+r*Math.sin(rad(end)), large=Math.abs(end-start)>180?1:0, sweep=end>start?1:0;
    return `<path class="${className}" d="M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}"/>${label?`<text class="geometry-angle-label" x="${labelX}" y="${labelY}">${label}</text>`:''}`;
  }).join('');
  return `<div class="geometry-wrap"><svg class="geometry-diagram" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="図形問題の図"><defs><marker id="geo-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="geometry-arrow"/></marker></defs><rect class="geometry-bg" x="8" y="8" width="${vw-16}" height="${vh-16}" rx="18"/>${circleMarkup}${segmentMarkup}${rayMarkup}${arcMarkup}${rightMarkup}${markMarkup}${parallelMarkup}${pointMarkup}</svg></div>`;
};


const dataListHtml = values => `<div class="data-list" aria-label="データ一覧">${values.map(value => `<span>${value}</span>`).join('')}</div>`;

const histogramSvg = ({ labels, values, title = '度数分布' }) => {
  const width=520,height=320,padL=54,padR=24,padT=42,padB=54;
  const max=Math.max(...values,1), plotW=width-padL-padR, plotH=height-padT-padB;
  const barW=plotW/values.length;
  const grid=[];
  const step=max<=6?1:Math.ceil(max/5);
  for(let y=0;y<=max;y+=step){const py=padT+plotH-(y/max)*plotH;grid.push(`<line class="data-grid" x1="${padL}" y1="${py}" x2="${width-padR}" y2="${py}"/><text class="data-tick" x="${padL-10}" y="${py+5}" text-anchor="end">${y}</text>`)}
  const bars=values.map((v,i)=>{const h=v/max*plotH,x=padL+i*barW+5,y=padT+plotH-h;return `<rect class="data-bar" x="${x}" y="${y}" width="${Math.max(8,barW-10)}" height="${h}" rx="5"/><text class="data-value" x="${x+(barW-10)/2}" y="${y-8}" text-anchor="middle">${v}</text><text class="data-label" x="${padL+i*barW+barW/2}" y="${height-padB+24}" text-anchor="middle">${labels[i]}</text>`}).join('');
  return `<div class="data-chart-wrap"><svg class="data-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}"><rect class="data-chart-bg" x="8" y="8" width="${width-16}" height="${height-16}" rx="18"/><text class="data-chart-title" x="${width/2}" y="28" text-anchor="middle">${title}</text>${grid.join('')}<line class="data-axis" x1="${padL}" y1="${padT+plotH}" x2="${width-padR}" y2="${padT+plotH}"/>${bars}</svg></div>`;
};

const boxplotSvg = ({ a, b, min=0, max=20 }) => {
  const width=520,height=250,pad=58,scale=x=>pad+(x-min)*(width-pad*2)/(max-min);
  const draw=(d,y,label)=>`<text class="data-label" x="18" y="${y+5}">${label}</text><line class="box-whisker" x1="${scale(d.min)}" y1="${y}" x2="${scale(d.max)}" y2="${y}"/><line class="box-cap" x1="${scale(d.min)}" y1="${y-14}" x2="${scale(d.min)}" y2="${y+14}"/><line class="box-cap" x1="${scale(d.max)}" y1="${y-14}" x2="${scale(d.max)}" y2="${y+14}"/><rect class="box-body" x="${scale(d.q1)}" y="${y-22}" width="${scale(d.q3)-scale(d.q1)}" height="44" rx="5"/><line class="box-median" x1="${scale(d.med)}" y1="${y-22}" x2="${scale(d.med)}" y2="${y+22}"/>`;
  const ticks=[];for(let x=min;x<=max;x+=2){ticks.push(`<line class="data-grid" x1="${scale(x)}" y1="42" x2="${scale(x)}" y2="${height-42}"/><text class="data-tick" x="${scale(x)}" y="${height-20}" text-anchor="middle">${x}</text>`)}
  return `<div class="data-chart-wrap"><svg class="data-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="2つの箱ひげ図"><rect class="data-chart-bg" x="8" y="8" width="${width-16}" height="${height-16}" rx="18"/>${ticks.join('')}${draw(a,88,'A')}${draw(b,158,'B')}</svg></div>`;
};

export const roadmapStages = [
  { id: 'bridge', order: 0, title: '第0段階　算数から中学数学への橋渡し', description: '分数・割合・比・単位など、応用問題の前で止まりやすい土台を確認します。' },
  { id: 'calculation', order: 1, title: '第1段階　計算と方程式', description: '文字式、方程式、平方根、展開・因数分解を段階的に積み上げます。' },
  { id: 'functions', order: 2, title: '第2段階　関数と数量関係', description: '表・式・グラフを行き来し、文章や図形の変化を捉えます。' },
  { id: 'geometry', order: 3, title: '第3段階　図形・確率・データ', description: '角度、証明、相似、確率、資料の読み取りまでを扱います。' }
];

const skill = (id, stage, domain, title, subtitle, prerequisites = [], status = 'planned') => ({
  id, stage, domain, title, subtitle, prerequisites, status
});

export const skills = [
  // 第0段階：算数から中学数学への橋渡し
  skill('whole-four-operations', 'bridge', '数と計算', '整数の四則計算', '計算の順序と逆算', [], 'available'),
  skill('decimal-four-operations', 'bridge', '数と計算', '小数の四則計算', '位をそろえて正確に計算する', ['whole-four-operations'], 'available'),
  skill('fraction-meaning', 'bridge', '数と計算', '分数の意味と約分・通分', '同じ大きさの分数を見抜く', ['whole-four-operations'], 'available'),
  skill('fraction-four-operations', 'bridge', '数と計算', '分数の四則計算', '通分・逆数・計算順序', ['fraction-meaning'], 'available'),
  skill('ratio-basic', 'bridge', '数量関係', '比と比の値', '比をそろえ、割合との関係を理解する', ['fraction-meaning'], 'available'),
  skill('percentage-basic', 'bridge', '数量関係', '割合・百分率', 'もとにする量・比べる量・割合', ['decimal-four-operations', 'fraction-meaning'], 'available'),
  skill('unit-conversion', 'bridge', '数量関係', '単位変換', '長さ・時間・重さ・面積の単位をそろえる', ['decimal-four-operations'], 'available'),
  skill('average-basic', 'bridge', '数量関係', '平均', '合計と個数から平均を求める', ['decimal-four-operations'], 'available'),
  skill('speed-foundation', 'bridge', '数量関係', '速さ・時間・距離の基礎', '3つの量と単位を整理する', ['decimal-four-operations', 'unit-conversion'], 'available'),

  // 第1段階：計算と方程式
  skill('negative-add', 'calculation', '正負の数', '正負の数の加減', '符号と数直線の感覚', [], 'available'),
  skill('negative-mul', 'calculation', '正負の数', '正負の数の乗除', '同符号・異符号のルール', ['negative-add'], 'available'),
  skill('negative-power', 'calculation', '正負の数', '累乗と四則混合', '−3²と(−3)²を区別する', ['negative-mul'], 'available'),
  skill('literal-expression', 'calculation', '文字式', '数量を文字式で表す', '文章の数量関係を式へ変える', ['percentage-basic'], 'available'),
  skill('substitution', 'calculation', '文字式', '代入と式の値', '文字に数を入れて計算する', ['negative-mul'], 'available'),
  skill('like-terms', 'calculation', '文字式', '文字式の整理', '同類項をまとめる', ['negative-add'], 'available'),
  skill('monomial-polynomial', 'calculation', '式の計算', '単項式・多項式', '次数、加減、単項式の乗除', ['like-terms', 'negative-mul'], 'available'),
  skill('distributive', 'calculation', '式の計算', '分配法則', 'かっこの外し方', ['negative-mul', 'like-terms'], 'available'),
  skill('linear-one-step', 'calculation', '一次方程式', '一次方程式・1段階', '両辺に同じ操作をする', ['negative-add'], 'available'),
  skill('linear-basic', 'calculation', '一次方程式', '一次方程式・基本', '移項してから係数で割る', ['linear-one-step', 'negative-mul'], 'available'),
  skill('linear-both-sides', 'calculation', '一次方程式', '文字が両辺にある方程式', '文字と数をそれぞれ集める', ['linear-basic', 'like-terms'], 'available'),
  skill('linear-parentheses', 'calculation', '一次方程式', 'かっこを含む方程式', '分配法則から始める', ['linear-basic', 'distributive'], 'available'),
  skill('linear-fraction', 'calculation', '一次方程式', '分数・小数を含む方程式', '分母や小数を払って簡単にする', ['linear-parentheses', 'fraction-four-operations'], 'available'),
  skill('linear-word', 'calculation', '一次方程式', '一次方程式の文章化', '何をxとするか決め、等しい量を結ぶ', ['linear-basic', 'literal-expression'], 'available'),
  skill('inequality-basic', 'calculation', '不等式', '不等式と数直線', '範囲を不等号で表す', ['negative-add'], 'available'),
  skill('inequality-solve', 'calculation', '不等式', '一次不等式', '負の数で割ると向きが変わる', ['inequality-basic', 'linear-basic'], 'available'),
  skill('simultaneous-basic', 'calculation', '連立方程式', '連立方程式の基本', '代入法・加減法で一方を消す', ['linear-both-sides'], 'available'),
  skill('simultaneous-word', 'calculation', '連立方程式', '連立方程式の文章題', '2つの未知数と2つの関係を作る', ['simultaneous-basic', 'linear-word'], 'available'),
  skill('square-root-meaning', 'calculation', '平方根', '平方根の意味', '根号、大小、近似値', ['negative-power'], 'available'),
  skill('square-root-calc', 'calculation', '平方根', '平方根の計算', '簡単化、四則、有理化', ['square-root-meaning', 'fraction-four-operations'], 'available'),
  skill('expansion-basic', 'calculation', '展開', '式の展開', '多項式を掛け合わせる', ['distributive', 'monomial-polynomial'], 'available'),
  skill('expansion-formula', 'calculation', '展開', '乗法公式', '平方・和と差の公式を使う', ['expansion-basic'], 'available'),
  skill('factor-common', 'calculation', '因数分解', '共通因数でくくる', '展開の逆として整理する', ['expansion-basic'], 'available'),
  skill('factor-formula', 'calculation', '因数分解', '公式による因数分解', '和と積、平方差を見抜く', ['expansion-formula', 'factor-common'], 'available'),
  skill('quadratic-basic', 'calculation', '二次方程式', '二次方程式の基本', '平方根・因数分解で解く', ['factor-formula', 'square-root-calc'], 'available'),
  skill('quadratic-formula', 'calculation', '二次方程式', '解の公式', '因数分解できない式も解く', ['quadratic-basic'], 'available'),
  skill('quadratic-word', 'calculation', '二次方程式', '二次方程式の文章題', '面積や数の関係を二次式にする', ['quadratic-basic', 'linear-word'], 'available'),

  // 現在実装済みの文章題技能
  skill('speed-basic', 'calculation', '文章題・速さ', '速さ・時間・距離', '3つの量の関係を整理する', ['negative-mul'], 'available'),
  skill('speed-chase', 'calculation', '文章題・速さ', '追いつきの文章題', '最初の差を速さの差で縮める', ['speed-basic', 'linear-basic'], 'available'),
  skill('speed-meet', 'calculation', '文章題・速さ', '出会いの文章題', '反対方向では速さを足す', ['speed-basic'], 'available'),
  skill('speed-circle', 'calculation', '文章題・速さ', '池・周回の文章題', '1周分と相対速度を見抜く', ['speed-meet'], 'available'),
  skill('quantity-price', 'calculation', '文章題・数量', '代金と個数', '個数と金額の2つの合計を整理する', ['linear-basic'], 'available'),
  skill('over-shortage', 'calculation', '文章題・数量', '過不足の文章題', '余る場合と足りない場合を同じ人数で結ぶ', ['linear-basic'], 'available'),
  skill('number-relation', 'calculation', '文章題・数量', '数の関係', '連続する数を文字で表す', ['linear-basic'], 'available'),
  skill('percentage-discount', 'calculation', '文章題・割合', '割合・割引', 'もとにする量を見分ける', ['negative-mul'], 'available'),
  skill('mixture-basic', 'calculation', '文章題・割合', '食塩水', '食塩の量を中心に整理する', ['percentage-discount'], 'available'),

  // 第2段階：関数と数量関係
  skill('coordinate-basic', 'functions', '座標', '座標の基本', '点を読み、座標平面に表す', ['negative-add'], 'available'),
  skill('proportion-basic', 'functions', '比例・反比例', '比例', '表・式・グラフを結びつける', ['coordinate-basic', 'ratio-basic'], 'available'),
  skill('inverse-proportion', 'functions', '比例・反比例', '反比例', '積が一定になる関係を理解する', ['proportion-basic', 'fraction-four-operations'], 'available'),
  skill('rate-of-change', 'functions', '一次関数', '変化の割合', 'xとyの増加量を比べる', ['coordinate-basic', 'decimal-four-operations'], 'available'),
  skill('linear-function-basic', 'functions', '一次関数', '一次関数の基本', '傾き・切片・変域', ['proportion-basic', 'rate-of-change'], 'available'),
  skill('line-equation', 'functions', '一次関数', '直線の式', '1点・2点・平行条件から求める', ['linear-function-basic', 'simultaneous-basic'], 'available'),
  skill('linear-function-word', 'functions', '一次関数', '一次関数の文章題', '料金・水槽・移動をグラフにする', ['line-equation', 'linear-word'], 'available'),
  skill('quadratic-function-basic', 'functions', '二次関数', '関数 y=ax²', '放物線、変域、変化の割合', ['coordinate-basic', 'square-root-meaning'], 'available'),
  skill('function-geometry', 'functions', '関数と図形', '関数と図形', '交点、面積、動点を扱う', ['linear-function-word', 'quadratic-function-basic'], 'available'),
  skill('patterns-sequences', 'functions', '規則性', '数列・規則性', 'n番目を式で表す', ['literal-expression', 'linear-function-basic'], 'available'),

  // 第3段階：図形・確率・データ
  skill('angle-basic', 'geometry', '角度', '基本図形と角度', '対頂角、平行線、内角・外角', ['negative-add'], 'available'),
  skill('construction-basic', 'geometry', '作図', '基本作図', '垂直二等分線・角の二等分線・垂線', ['angle-basic']),
  skill('area-volume', 'geometry', '面積・体積', '面積・体積・空間図形', '公式、展開図、表面積と体積', ['decimal-four-operations', 'unit-conversion'], 'available'),
  skill('congruence-basic', 'geometry', '合同', '合同条件', '対応する辺・角と3つの合同条件', ['angle-basic'], 'available'),
  skill('proof-foundation', 'geometry', '証明', '証明の基礎', '仮定・結論・根拠を区別する', ['congruence-basic', 'literal-expression'], 'available'),
  skill('triangle-quadrilateral', 'geometry', '図形の性質', '三角形・四角形の性質', '二等辺三角形と平行四辺形', ['proof-foundation'], 'available'),
  skill('similarity-basic', 'geometry', '相似', '相似条件と相似比', '対応、線分比、面積比', ['proof-foundation', 'ratio-basic'], 'available'),
  skill('circle-basic', 'geometry', '円', '円周角と接線', '中心角、円周角、接線の性質', ['angle-basic', 'proof-foundation'], 'available'),
  skill('pythagorean-basic', 'geometry', '三平方', '三平方の定理', '平面・空間・座標の長さ', ['square-root-calc', 'area-volume'], 'available'),
  skill('counting-basic', 'geometry', '場合の数', '場合の数', '樹形図・表で重複なく数える', ['whole-four-operations'], 'available'),
  skill('probability-basic', 'geometry', '確率', '確率の基本', '起こりうる場合と目的の場合を数える', ['counting-basic', 'fraction-four-operations'], 'available'),
  skill('data-summary', 'geometry', '資料の活用', '代表値と度数分布', '平均・中央値・最頻値・ヒストグラム', ['average-basic', 'decimal-four-operations'], 'available'),
  skill('boxplot-data', 'geometry', '資料の活用', '箱ひげ図と四分位範囲', '分布の広がりを比較する', ['data-summary'], 'available'),
  skill('sampling-basic', 'geometry', '標本調査', '標本調査', '無作為抽出と全体の推定', ['percentage-basic', 'data-summary'], 'available')
];

export const templates = [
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
  }
,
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
  }
,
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
  }


  ,{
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
  }


  ,{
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
  }

,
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
      return { prompt:`関数 $y=${a===1?'':a===-1?'-':a}x^2$ のグラフは、上と下のどちらに開きますか。<br>${coordinateSvg({curve:{type:'quadratic',a},xMin:-5,xMax:5,yMin:-15,yMax:15})}<span class="small-note">「上」または「下」</span>`, answer, evaluate:input=>String(input).trim()===answer, invalidAnswers:[answer==='上'?'下':'上'], hints:['比例定数aの符号を見ます。'], explanation:[`$a=${a}$ は${a>0?'正':'負'}の数`,`したがって${answer}に開く`,`答えは ${answer}`], commonMistake:'aの絶対値は開き方の細さ、符号は開く向きを表す。' };
    }
  },
  {
    id: 'pattern-table-01', skillId: 'patterns-sequences', title: '表からnの式を作る', difficulty: 4,
    generate() {
      const a=pick([2,3,4,5]), b=int(-3,6), ns=[1,2,3,4], vals=ns.map(n=>a*n+b), answer=`${a}n${b>=0?`+${b}`:b}`;
      return { prompt:`次の表で、番号を$n$、個数を$y$とします。$y$を$n$の式で表しなさい。<br>${tableHtml(ns,vals)}<span class="small-note">例：3n+1</span>`, answer, evaluate:exactExpressionEvaluator(answer,`y=${answer}`), invalidAnswers:[`${b}n+${a}`,`${a}n`], hints:['nが1増えるとき、yがいくつ増えるかを見ます。','n=0まで戻した値が定数項です。'], explanation:[`1増えるごとに ${a} 増えるので、nの係数は ${a}`,`$n=1$ のとき ${a}+b=${vals[0]}$ より定数項は ${b}`,`答えは ${answer}`], commonMistake:'最初の表の値をそのまま定数項にしない。増え方と開始位置を分ける。' };
    }
  }
,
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
  }
,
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
  }

,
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

,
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
  }

  ,{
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
  }

  ,{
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
  }
,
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

export const getSkill = id => skills.find(skill => skill.id === id);
export const getTemplatesForSkill = id => templates.filter(template => template.skillId === id);


// 教材追加時に、正答判定と解説用の答えが矛盾していないかを検査する。
// ブラウザの開発者コンソールと scripts/validate-problems.mjs の両方から利用できる。
export function validateProblemBank(iterations = 300) {
  const errors = [];
  const skillIds = new Set(skills.map(skill => skill.id));
  if (skillIds.size !== skills.length) errors.push('技能IDが重複しています');
  for (const skillItem of skills) {
    for (const prerequisite of skillItem.prerequisites) {
      if (!skillIds.has(prerequisite)) errors.push(`${skillItem.id}: 存在しない前提技能 ${prerequisite}`);
      if (prerequisite === skillItem.id) errors.push(`${skillItem.id}: 自分自身を前提技能にしています`);
    }
  }
  const functionSkills = skills.filter(skillItem => skillItem.stage === 'functions' && skillItem.status === 'available');
  for (const skillItem of functionSkills) {
    const count = templates.filter(template => template.skillId === skillItem.id).length;
    if (count < 2) errors.push(`${skillItem.id}: 第2段階の教材が${count}件しかありません`);
  }
  const geometrySkills = skills.filter(skillItem => skillItem.stage === 'geometry' && skillItem.status === 'available');
  for (const skillItem of geometrySkills) {
    const count = templates.filter(template => template.skillId === skillItem.id).length;
    if (count < 2) errors.push(`${skillItem.id}: 第3段階前半の教材が${count}件しかありません`);
  }
  const wordTemplates = templates.filter(template => template.pack);
  for (const template of wordTemplates) {
    const sample = template.generate();
    if (!Array.isArray(sample.breakdown) || sample.breakdown.length === 0) errors.push(`${template.id}: 文章題に小さくほどく手順がありません`);
    if (!sample.commonMistake) errors.push(`${template.id}: 文章題に典型誤答の説明がありません`);
  }
  const packIds = [...new Set(wordTemplates.map(template => template.pack))];
  for (const packId of packIds) {
    const count = wordTemplates.filter(template => template.pack === packId).length;
    if (count < 3) errors.push(`${packId}: 文章題セットが${count}件しかありません`);
  }
  const templateIds = new Set(templates.map(template => template.id));
  if (templateIds.size !== templates.length) errors.push('問題テンプレートIDが重複しています');
  for (const template of templates) {
    if (!skillIds.has(template.skillId)) errors.push(`${template.id}: 存在しない技能 ${template.skillId}`);
  }
  for (const template of templates) {
    for (let i = 0; i < iterations; i += 1) {
      const problem = template.generate();
      const expectedInput = String(problem.answer);
      if (!problem.evaluate(expectedInput)) {
        errors.push(`${template.id}: 表示上の答え「${expectedInput}」が正解判定されません`);
        break;
      }
      for (const invalidAnswer of problem.invalidAnswers || []) {
        if (String(invalidAnswer).replace(/\s+/g, '') === expectedInput.replace(/\s+/g, '')) continue;
        if (problem.evaluate(String(invalidAnswer))) {
          errors.push(`${template.id}: 典型誤答「${invalidAnswer}」を正解判定しています`);
          break;
        }
      }
      if (errors.at(-1)?.startsWith(`${template.id}: 典型誤答`)) break;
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
      const malformedMath = displayStrings.find(value => /(?:^|[^A-Za-z])imes(?:[^A-Za-z]|$)|(?:^|[^\\A-Za-z])div(?:[^A-Za-z]|$)|\t+imes/.test(value.replace(/<[^>]*>/g, '')));
      if (malformedMath) {
        errors.push(`${template.id}: 数式コマンドが崩れています「${malformedMath}」`);
        break;
      }
    }
  }
  return errors;
}
