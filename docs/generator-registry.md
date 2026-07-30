# Generator Registry

v4.0では、問題生成を `template.generate()` の直接呼び出しからGenerator Registryへ移した。

## Contract

Generator pluginは次を実装する。

```js
{
  id,
  canHandle(template),
  generate(template, context)
}
```

Problem Runtimeはテンプレートの `generatorId` を優先し、未指定時は `canHandle` で解決する。
現在の171テンプレートは互換アダプター `legacy-template` を利用する。

新しい宣言型Generatorは既存テンプレートを変更せず追加できる。将来は乱数シード、難易度、ロケールを `context` で受け取る。
