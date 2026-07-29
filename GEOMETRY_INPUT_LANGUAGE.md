# Geometry Input Language (v3.6)

## Purpose

図形問題で必要になる頂点名、辺、角、三角形、合同・相似、平行・垂直を、スマートフォンの専用数学キーボードから入力できるようにする。

## Input profiles

- `geometry-segment`: 辺・線分
- `geometry-angle`: 角
- `geometry-triangle`: 三角形、合同、相似
- `geometry-relation`: 辺・角・図形間の関係
- `geometry-measurement`: 長さ、比、面積、体積を含む回答

問題データは必要に応じて次を宣言できる。

```js
{
  answer: 'DE',
  answerType: 'segment',
  inputProfile: 'geometry-segment',
  geometryLabels: ['A', 'B', 'C', 'D', 'E']
}
```

既存問題については、正答と問題文からプロファイルおよび頂点ラベルを自動推定する。

## Grading semantics

- 線分: `DE` と `ED` は同じ線分
- 角: `∠ABC` と `∠CBA` は同じ角
- 三角形名: 頂点順序を保持
- 合同・相似: 対応順序を保持し、式全体の左右交換だけ許容
- 平行・垂直: 辺の向きと式の左右交換を許容
- 等式: 辺・角について左右交換を許容

AIの推測や文字列の近さではなく、図形記号ごとの明示的な規則で判定する。

## Validation

`scripts/test-geometry-input.mjs` で、入力正規化、キー推定、線分・角・合同・平行・垂直の同値判定を検査する。
