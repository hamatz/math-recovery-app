# ADR 0004: EvaluatorとRendererをRegistry化する

## Status
Accepted

## Decision
既存問題の互換性を維持しながら、採点と表示を共通Registry経由へ移行する。最初はlegacy-functionとinline-htmlを標準Pluginとして登録する。

## Consequences
新しい回答形式や表示形式を中核UIの条件分岐なしで追加できる。既存テンプレートの物理移行は段階的に行える。
