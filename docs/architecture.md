# Math Learning Platform Architecture

## 目的

このプロジェクトは、特定学年の問題集ではなく、ブラウザで数学教材を安全に実行する基盤として育てる。
当面の最優先事項は「正答を理解していても、入力手段がなく回答できない問題」をゼロにすること。

## レイヤー

1. Learning App — 画面、学習フロー、履歴
2. Learning Services — 復習、習熟度、AI相談・フィードバック
3. Math Platform — Input Widgets、Evaluator、Parser、Renderer、Generator
4. Content Packs — 問題、スキル、単元構成

## Input Widget

入力はキーボードの種類ではなく、回答構造を扱うWidgetとして定義する。
Widgetは共通キーボードから値編集規則を分離し、次の責務を持つ。

- キー操作から次の値を生成する
- 学習者向け表示を作る
- 構造が完成しているか判定する

最初の専用Widgetは `coordinate`。x座標とy座標を別成分として扱うため、両方を独立して負数にできる。

## Input Reachability Gate

全問題テンプレートをランダム生成し、推論された入力Profileのキーだけで正答文字列を構成可能か検査する。
新しい問題や入力方式は、この検査を通らなければ配布しない。


## Plugin Foundation v3.8

- `js/platform/plugin-registry.js`: 共通登録・検証・重複防止
- `js/platform/manifest.js`: Platform版とPlugin API版の宣言
- `js/input-widgets/registry.js`: profileからWidgetを解決
- `#/developer`: 登録状況と未被覆profileの確認

入力キーボードは個別Widget名を知らず、profileだけを渡す。今後Evaluator、Renderer、Generatorも同じ登録方式へ段階的に移行する。


## v3.9 Problem Runtime

すべての問題生成を `generateProblem()` に統一し、Problem Contract、Input Spec、Input Widgetを一か所で解決する。Content Pack Manifestはv4.0での物理分割に向けた互換層として扱う。

## v4.0 module boundaries

```text
Application
  -> Content Catalog
       -> Content Pack modules
  -> Problem Runtime
       -> Input Widget Registry
       -> Generator Registry
       -> Evaluator Registry
       -> Renderer Registry
```

アプリケーションは `data/problems.js` を直接importしない。v4.1以降、教材本体は `content/packs/junior-high-core/` にあり、`data/problems.js` は旧import向けの互換ファサードに限定する。外部公開面は `content/index.js` とする。

## v4.1 junior-high-core physical layout

```text
js/content/packs/junior-high-core/
├── index.js
├── roadmap.js
├── skills.js
├── selectors.js
├── validation.js
├── shared/
│   └── math.js
└── templates/
    ├── index.js
    ├── bridge.js
    ├── calculation.js
    ├── functions.js
    └── geometry.js
```

テンプレートは学習段階ごとに分割する。共通ロジックを個別テンプレートへ複製せず、`shared/` へ置く。`js/data/problems.js` へ新規定義を追加しない。
