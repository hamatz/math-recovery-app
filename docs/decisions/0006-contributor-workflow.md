# ADR 0006: Contributor Workflowをリポジトリ内に持つ

## Status

Accepted

## Context

v4.0でInput Widget、Generator、Evaluator、Renderer、Content Packの拡張点が整った。一方、変更箇所の選び方、必須テスト、互換性判断が暗黙のままだと、コントリビュータがアプリ層へ条件分岐を追加したり、入力不能や誤採点を再発させる可能性がある。

## Decision

- ルートに `CONTRIBUTING.md` を置く
- 実装手順を `docs/contributor-handbook.md` に分離する
- `npm test` で主要検査をまとめて実行できるようにする
- Issue FormとPull Request Templateを同梱する
- Contract、Plugin API、保存形式を変える変更にはADRを要求する
- 学習者の行き止まり防止とInput Reachabilityを貢献時の必須観点にする

## Consequences

初参加者が変更の入口と検証方法を理解しやすくなる。ドキュメントとテストコマンドの保守が必要になるが、長期的な互換性とレビュー品質を優先する。
