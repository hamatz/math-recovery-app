# Contributor Handbook

この文書は、Math Stepsへ実際に変更を加えるときの作業手順をまとめたものです。基本方針はルートの `CONTRIBUTING.md` を参照してください。

## 1. 変更前の確認

1. Developer Mode（`#/developer`）を開く
2. 対象ProblemをProblem Previewで生成する
3. 解決された `generatorId`、`inputWidgetId`、`evaluatorId`、`rendererId` を確認する
4. 変更すべき責務を決める

問題固有の不具合を、共通Widgetへ場当たり的に追加しないことが重要です。

## 2. 問題修正のチェックリスト

- 問題文に曖昧さがない
- `answer` が常に生成される
- `evaluate(answer)` がtrueになる
- `invalidAnswers` がfalseになる
- `inputSpec` から正答を入力できる
- hintsが答えを早すぎる段階で直接示さない
- explanationの最終式が正答と一致する
- 最小値、最大値、0、負数、同値など境界条件を確認した

## 3. Input Reachabilityの考え方

Input Reachability Gateは、推論されたProfileとキー集合から正答を構成できるかを検査します。ただし、自動検査だけでは操作の分かりやすさまでは保証できません。

次も手動で確認します。

- 負号をどの成分へ付けるか分かるか
- カーソルやフォーカス位置が見えるか
- 閉じ括弧などを利用者が余計に入力しなくてよいか
- バックスペースが期待した単位で戻るか
- OKを押せない理由が分かるか

## 4. Plugin追加の最小例

### Input Widget

```javascript
export const sampleWidget = {
  id: 'sample',
  label: 'Sample Input',
  profiles: ['sample-profile'],

  apply({ current, token }) {
    return `${current}${token}`;
  },

  display(value) {
    return value || '答えを入力';
  },

  isComplete(value) {
    return value.length > 0;
  },
};
```

Registryへの登録と、Profile被覆テストも追加します。

### Evaluator

```javascript
export const sampleEvaluator = {
  id: 'sample',

  canHandle(problem) {
    return problem.evaluatorId === 'sample';
  },

  evaluate({ answer, expected }) {
    return {
      correct: String(answer).trim() === String(expected).trim(),
    };
  },
};
```

戻り値の形式は既存Evaluatorに合わせ、画面固有の副作用を含めません。

## 5. Content Pack追加手順

1. `js/content/packs/<pack-id>.js` を作成
2. manifestと配列をexport
3. `js/content/catalog.js` へ登録
4. ID重複検査を実行
5. Developer ModeでPackとテンプレート数を確認
6. Input ReachabilityとProblem Runtimeを実行

Pack間で同じ問題をコピーしないでください。別の出題構成が必要な場合は、既存問題を選択するcurated-runtime方式を優先します。

## 6. テストの使い分け

| テスト | 主な目的 |
|---|---|
| `test-v4-foundation.mjs` | Pack、Template、Registryの全体接続 |
| `test-plugin-foundation.mjs` | Plugin定義とProfile被覆 |
| `test-runtime-registries.mjs` | Generator/Evaluator/Renderer解決 |
| `test-problem-runtime.mjs` | Problem Contract準拠 |
| `test-input-reachability.mjs` | 正答を入力可能か |
| `test-coordinate-widget.mjs` | 座標Widgetの編集規則 |
| `test-geometry-input.mjs` | 図形表記と同値判定 |
| `validate-problems.mjs` | 大量乱数生成、正答、誤答、解説整合 |

## 7. リリース前確認

- `npm test` が成功する
- JavaScript構文エラーがない
- iPhone SE相当幅で主要画面を確認した
- 既存localStorageから起動できる
- バックアップと復元が動く
- Developer Modeに未被覆Profileや契約違反がない
- README、関連docs、バージョン表記を更新した
- ZIPを展開した状態でHTTPサーバーから起動できる

## 8. レビュー観点

レビューでは「コードが動くか」だけでなく、次を確認します。

- 学習者にとって操作が自然か
- 誤答を正解にしていないか
- AIの判断を過信していないか
- 既存の抽象化を壊していないか
- 新しい条件分岐が本当にアプリ層に必要か
- テストが実装詳細ではなく期待動作を表しているか
