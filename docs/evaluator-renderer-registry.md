# Evaluator / Renderer Registry

## 目的

問題生成、採点、表示を画面コードから分離し、将来の数式・図形・証明・グラフ入力をプラグインとして追加できるようにする。

## Evaluator

`canHandle(problem)` と `evaluate(problem, input)` を実装する。既存171テンプレートは互換レイヤー `legacy-function` を通る。今後は問題データに `evaluatorId` を宣言し、段階的に専用Evaluatorへ移行する。

## Renderer

`canHandle(problem)` と `render(problem)` を実装する。現行問題は問題文内HTML/SVGを扱う `inline-html` Rendererを利用する。将来は座標平面、図形、表、証明ブロックを独立Rendererへ移行する。

## Runtime

Problem Runtimeは生成時に `inputWidgetId`、`evaluatorId`、`rendererId` を確定する。UIは具体的な実装名ではなくRegistry APIを使用する。
