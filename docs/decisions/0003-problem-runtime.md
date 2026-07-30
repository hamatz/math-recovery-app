# ADR 0003: Problem Runtimeを単一生成経路にする

## Decision

問題テンプレートの `generate()` を画面から直接呼ばず、`generateProblem()` を経由する。

## Reason

入力Widget、問題契約、将来のRenderer・Evaluator・AI Profileを一か所で解決し、画面ごとの実装差をなくすため。

## Consequence

既存問題はそのまま動く。将来の宣言的Problem Modelへ段階移行できる。
