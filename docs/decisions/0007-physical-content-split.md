# ADR 0007: junior-high-core の物理分割

## Status
Accepted

## Context

v4.0でContent Packの公開境界は導入されたが、教材本体は約2,000行の `js/data/problems.js` に残っていた。複数人での修正、単元別レビュー、共通描画部品の改善で競合しやすく、Content Packという設計と実ファイル構成が一致していなかった。

## Decision

教材本体を `js/content/packs/junior-high-core/` に移す。

- `roadmap.js`: 学習段階
- `skills.js`: Skill Graph
- `shared/math.js`: 乱数、採点補助、SVG・表現補助
- `templates/bridge.js`: 第0段階
- `templates/calculation.js`: 第1段階
- `templates/functions.js`: 第2段階
- `templates/geometry.js`: 第3段階
- `validation.js`: 問題バンク検証
- `selectors.js`: 検索API
- `index.js`: Pack内公開面

`js/data/problems.js` は既存利用者を壊さないための再export専用ファサードとする。問題ID、Skill ID、生成ロジック、配列順序、採点挙動は変更しない。

## Consequences

問題追加・レビューの変更範囲が段階別ファイルへ限定される。旧importは動作するが、新規コードはContent APIを使用する。完全な宣言型移行は別ADRで段階的に行う。
