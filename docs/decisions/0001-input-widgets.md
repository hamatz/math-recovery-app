# ADR 0001: Math KeyboardをInput Widget基盤へ移行する

- Status: Accepted
- Date: 2026-07-29

## Context

単一の正負切替キーでは `(-3,-4)` の第2成分を負にできなかった。記号を足し続ける方法では、証明・行列・ベクトルなどで同じ問題が再発する。

## Decision

回答の構造ごとに値編集規則を持つInput Widget Registryを導入する。共通キーボードは表示とイベント配送を担当し、Coordinate Widgetは座標の成分編集を担当する。

## Consequences

- 座標の各成分を独立して編集できる
- 将来のFraction、Proof Builder、Matrix等を同じRegistryへ追加できる
- 全問題にInput Reachability Gateを適用できる
