import { equivalentNumber, equivalentExpression, equivalentEquation, equivalentFunction, equivalentCoordinate, equivalentUnorderedPair, equivalentInequality, equivalentGeometryAnswer } from '../../../../math-answer-engine.js';

export const int = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = values => values[int(0, values.length - 1)];
export const signed = n => n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
export const normalize = value => String(value).trim().replace(/[，,]/g, '').replace(/[−ー–]/g, '-');
export const numericEvaluator = expected => input => equivalentNumber(input, expected);

export const choiceEvaluator = expectedIds => input => {
  const expected = [...expectedIds].map(String).sort();
  const actual = String(input).trim().split(/[，,、;\s]+/).filter(Boolean).map(v => v.toUpperCase()).sort();
  return actual.length === expected.length && actual.every((value, index) => value === expected[index]);
};

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const fractionText = (numerator, denominator) => {
  const sign = denominator < 0 ? -1 : 1;
  const divisor = gcd(numerator, denominator);
  const n = sign * numerator / divisor;
  const d = Math.abs(denominator) / divisor;
  return d === 1 ? String(n) : `${n}/${d}`;
};
export const rationalEvaluator = (numerator, denominator) => input => equivalentNumber(input, numerator / denominator);

export const coefficientExpression = coefficient => {
  if (coefficient === 0) return '0';
  if (coefficient === 1) return 'x';
  if (coefficient === -1) return '-x';
  return `${coefficient}x`;
};

export const linearExpressionEvaluator = expectedCoefficient => input => equivalentExpression(input, coefficientExpression(expectedCoefficient), { variables: ['x'] });

export const compactMath = value => normalize(value)
  .toLowerCase()
  .replace(/\s+/g, '')
  .replace(/[－−–—]/g, '-')
  .replace(/×/g, '*')
  .replace(/²/g, '^2');

export const exactExpressionEvaluator = (...accepted) => input => accepted.some(expected => String(expected).includes('=') || String(input).includes('=') ? equivalentFunction(input, expected) : equivalentExpression(input, expected));

export const pairEvaluator = (expectedX, expectedY) => input => equivalentCoordinate(input, expectedX, expectedY);
export const unorderedPairEvaluator = (a, b) => input => equivalentUnorderedPair(input, a, b);
export const inequalityEvaluator = (variable, operator, boundary) => input => equivalentInequality(input, variable, operator, boundary);
export const ratioEvaluator = (left, right) => input => normalizeSymbolsForRatio(input) === `${left}:${right}`;
export const normalizeSymbolsForRatio = value => String(value).trim().replace(/\s+/g, '').replace(/[：]/g, ':');

export const linearFunctionText = (a, b = 0) => {
  const xTerm = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  if (b === 0) return `y=${xTerm}`;
  return `y=${xTerm}${b > 0 ? `+${b}` : b}`;
};

export const linearFunctionEvaluator = (a, b = 0) => input => equivalentFunction(input, linearFunctionText(a, b));

export const slopeInterceptEvaluator = (a, b) => input => {
  const value = String(input).trim().toLowerCase().replace(/\s+/g,'').replace(/[()（）]/g,'').replace(/[，、]/g,',');
  const labelled = value.match(/a=?([+-]?\d+(?:\.\d+)?),b=?([+-]?\d+(?:\.\d+)?)/);
  if (labelled) return equivalentNumber(labelled[1], a) && equivalentNumber(labelled[2], b);
  const plain = value.match(/^([^,]+),([^,]+)$/);
  return Boolean(plain) && equivalentNumber(plain[1], a) && equivalentNumber(plain[2], b);
};

export const tableHtml = (xs, ys) => `<div class="math-table"><table><tr><th>x</th>${xs.map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>y</th>${ys.map(y=>`<td>${y}</td>`).join('')}</tr></table></div>`;

export const coordinateSvg = ({ points = [], line = null, lines = [], curve = null, xMin = -5, xMax = 5, yMin = -5, yMax = 5, labelPoints = true } = {}) => {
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

export const coordinateEvaluator = (x, y) => input => equivalentCoordinate(input, x, y);


export const textEvaluator = (...accepted) => input => {
  const value = String(input).trim().replace(/\s+/g, '').replace(/[，、]/g, ',');
  return accepted.some(item => {
    const expected = String(item).replace(/\s+/g, '').replace(/[，、]/g, ',');
    return value === expected || equivalentGeometryAnswer(value, expected);
  });
};

export const geometrySvg = ({ points, segments = [], rays = [], arcs = [], marks = [], parallels = [], rightAngles = [], circles = [], labels = true, viewBox = [0, 0, 520, 340] }) => {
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


export const dataListHtml = values => `<div class="data-list" aria-label="データ一覧">${values.map(value => `<span>${value}</span>`).join('')}</div>`;

export const histogramSvg = ({ labels, values, title = '度数分布' }) => {
  const width=520,height=320,padL=54,padR=24,padT=42,padB=54;
  const max=Math.max(...values,1), plotW=width-padL-padR, plotH=height-padT-padB;
  const barW=plotW/values.length;
  const grid=[];
  const step=max<=6?1:Math.ceil(max/5);
  for(let y=0;y<=max;y+=step){const py=padT+plotH-(y/max)*plotH;grid.push(`<line class="data-grid" x1="${padL}" y1="${py}" x2="${width-padR}" y2="${py}"/><text class="data-tick" x="${padL-10}" y="${py+5}" text-anchor="end">${y}</text>`)}
  const bars=values.map((v,i)=>{const h=v/max*plotH,x=padL+i*barW+5,y=padT+plotH-h;return `<rect class="data-bar" x="${x}" y="${y}" width="${Math.max(8,barW-10)}" height="${h}" rx="5"/><text class="data-value" x="${x+(barW-10)/2}" y="${y-8}" text-anchor="middle">${v}</text><text class="data-label" x="${padL+i*barW+barW/2}" y="${height-padB+24}" text-anchor="middle">${labels[i]}</text>`}).join('');
  return `<div class="data-chart-wrap"><svg class="data-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}"><rect class="data-chart-bg" x="8" y="8" width="${width-16}" height="${height-16}" rx="18"/><text class="data-chart-title" x="${width/2}" y="28" text-anchor="middle">${title}</text>${grid.join('')}<line class="data-axis" x1="${padL}" y1="${padT+plotH}" x2="${width-padR}" y2="${padT+plotH}"/>${bars}</svg></div>`;
};

export const boxplotSvg = ({ a, b, min=0, max=20 }) => {
  const width=520,height=250,pad=58,scale=x=>pad+(x-min)*(width-pad*2)/(max-min);
  const draw=(d,y,label)=>`<text class="data-label" x="18" y="${y+5}">${label}</text><line class="box-whisker" x1="${scale(d.min)}" y1="${y}" x2="${scale(d.max)}" y2="${y}"/><line class="box-cap" x1="${scale(d.min)}" y1="${y-14}" x2="${scale(d.min)}" y2="${y+14}"/><line class="box-cap" x1="${scale(d.max)}" y1="${y-14}" x2="${scale(d.max)}" y2="${y+14}"/><rect class="box-body" x="${scale(d.q1)}" y="${y-22}" width="${scale(d.q3)-scale(d.q1)}" height="44" rx="5"/><line class="box-median" x1="${scale(d.med)}" y1="${y-22}" x2="${scale(d.med)}" y2="${y+22}"/>`;
  const ticks=[];for(let x=min;x<=max;x+=2){ticks.push(`<line class="data-grid" x1="${scale(x)}" y1="42" x2="${scale(x)}" y2="${height-42}"/><text class="data-tick" x="${scale(x)}" y="${height-20}" text-anchor="middle">${x}</text>`)}
  return `<div class="data-chart-wrap"><svg class="data-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="2つの箱ひげ図"><rect class="data-chart-bg" x="8" y="8" width="${width-16}" height="${height-16}" rx="18"/>${ticks.join('')}${draw(a,88,'A')}${draw(b,158,'B')}</svg></div>`;
};

