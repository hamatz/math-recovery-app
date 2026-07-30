# Problem Contract v1

すべての問題は `generateProblem(template)` を経由して生成する。

## Template

- `id`: 一意なID
- `skillId`: Skill Graph上の技能ID
- `generate()`: 問題インスタンス生成関数

## Generated Problem

- `prompt`: 問題文
- `answer`: 基準解答
- `evaluate(input)`: 採点関数
- `hints`: ヒント配列
- `explanation`: 解説配列

Runtimeは生成後に以下を付与する。

- `contractVersion`
- `templateId`
- `skillId`
- `inputSpec`
- `inputWidgetId`

これにより、学習画面・診断・入試セットが同じ問題生成経路を利用し、入力仕様の解決漏れを防ぐ。
