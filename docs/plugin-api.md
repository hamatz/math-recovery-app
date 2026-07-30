# Plugin API v1

## Input Widget

必須項目:

- `id`
- `label`
- `profiles[]`
- `apply({ key, current, token, spec })`
- `display(value, displayMathInput)`

任意項目:

- `isComplete(value)`

WidgetはDOM全体を所有せず、入力値の編集規則を担当する。共通キーボードが表示、フォーカス、確定、アクセシビリティを担当する。

## Compatibility

プラットフォームのバージョンとPlugin APIのバージョンは分離する。互換性を壊す変更では `apiVersion` を更新する。
