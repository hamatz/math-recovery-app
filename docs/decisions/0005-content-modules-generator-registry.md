# ADR 0005: Content modules and Generator Registry

## Status
Accepted

## Context
問題データ、生成処理、アプリケーションが単一の `data/problems.js` に直接依存していた。新しい教材パックやGenerator追加時に、利用画面と既存問題を同時に変更する必要があった。

## Decision
- アプリは `content/index.js` のcatalogだけを参照する。
- Content Packを独立moduleとして登録する。
- 全テンプレートへ `contentPackId` と `generatorId` を付与する。
- Problem RuntimeはGenerator Registry経由で問題を生成する。
- 既存実装は `legacy-template` adapterで維持する。

## Consequences
既存171テンプレートを壊さず、宣言型Generatorと外部Content Packへ段階移行できる。旧問題定義ファイルは当面コアパック内部の実装詳細として残る。
