# Math Input Framework v3.2

## 目的

ブラウザ標準の数値キーボードに依存せず、問題ごとに必要な数字・文字・記号だけを表示する。

## 入力プロファイル

- `integer`
- `decimal`
- `fraction`
- `coordinate`
- `ratio`
- `linear-expression`
- `quadratic-expression`
- `function`
- `inequality`
- `expression`

問題は必要に応じて次の属性を宣言できる。

```js
{
  answer: 'a^2+2ab+b^2',
  inputProfile: 'quadratic-expression',
  allowedVariables: ['a', 'b'],
  extraKeys: []
}
```

宣言がない既存問題は、正答形式から安全側に自動分類される。

## 2乗キー

`x²` 固定キーではなく汎用の `²` キーを使用する。内部値は `^2`、画面上のプレビューは `²` として表示する。

- `x` → `²` = `x²`
- `a` → `²` = `a²`
- `)` → `²` = `(x+1)²`

## ファイル

- `js/math-input-profiles.js`: プロファイル、推論、キー配列展開
- `js/math-input-parser.js`: 記号統一、プロファイル別入力正規化
- `js/math-keyboard.js`: キーボード描画・操作
- `js/app.js`: 問題から入力仕様をDOM属性へ渡す
