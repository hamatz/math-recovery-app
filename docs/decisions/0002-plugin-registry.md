# ADR 0002: 共通プラグインレジストリを導入する

## Status
Accepted

## Context
入力方式の追加ごとに `math-keyboard.js` へ条件分岐を追加すると、Coordinate、Geometry、Proof、Matrix へ拡張するほど中核コードが肥大化する。

## Decision
- Widgetを汎用 `PluginRegistry` 上へ登録する。
- プロファイルからWidgetを解決し、キーボード側はWidget名をハードコードしない。
- 重複ID、重複プロファイル、必須メソッド不足は起動時に失敗させる。
- Plugin APIには独立したバージョン番号を持たせる。

## Consequences
新しいWidgetは登録だけで利用できる。今後Evaluator、Renderer、Generatorにも同じRegistryを利用できる。
