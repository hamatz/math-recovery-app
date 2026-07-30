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

