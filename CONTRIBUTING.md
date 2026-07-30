# Math Steps への貢献ガイド

Math Steps は、ブラウザだけで動く数学学習プラットフォームです。問題数を増やすことだけでなく、**学習者が回答不能にならないこと、正しく採点されること、あとから安全に拡張できること**を重視しています。

小さな修正、問題文の改善、テスト追加、Input WidgetやEvaluatorの提案まで歓迎します。

## 最初に読むもの

変更内容に応じて、次の文書を確認してください。

- 全体構成: `docs/architecture.md`
- Problem Contract: `docs/problem-contract.md`
- Plugin API: `docs/plugin-api.md`
- Content Pack Contract: `docs/content-pack-contract.md`
- 設計判断の履歴: `docs/decisions/`
- 実作業の手順: `docs/contributor-handbook.md`

## 貢献の基本原則

1. **学習者を行き止まりにしない**
   - 正答を入力できるキーまたは専用Widgetが必ず存在すること。
   - 問題文だけで必要な情報が読み取れること。
   - 不正解時に、次に考える手掛かりがあること。

2. **正答と採点を分離して考える**
   - 表記ゆれや数学的同値性を考慮すること。
   - 文字列一致だけで済ませないこと。
   - 典型誤答を `invalidAnswers` などで明示し、誤って正解にしないこと。

3. **既存のRegistryとContractを使う**
   - 画面側へ個別の `if` を増やす前に、Widget、Generator、Evaluator、Rendererのどこへ置くべきか検討すること。
   - 新しい拡張点は共通インターフェースを通すこと。

4. **互換性を壊さない**
   - localStorageの既存データを失わせないこと。
   - Problem ContractやPlugin APIを破壊する変更は、先にADRを追加すること。
   - GitHub Pagesで動く静的構成を維持すること。

5. **テストで再現する**
   - バグ修正には、可能な限り再発防止テストを追加すること。
   - 特に入力不能、誤採点、ランダム生成の破綻は自動テストへ追加すること。

## 開発環境

必要なもの:

- Python 3（ローカルHTTPサーバー用）
- Node.js 18以上（テスト用）

セットアップ:

```bash
git clone <repository-url>
cd <repository-directory>
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000` を開きます。ES moduleを利用しているため、`index.html` を直接開かずHTTPサーバー経由で確認してください。

## 変更種別ごとの入口

### 問題・解説を修正する

教材本体は `js/content/packs/junior-high-core/` に分割されています。問題テンプレートは段階別の `templates/bridge.js`、`calculation.js`、`functions.js`、`geometry.js` に追加してください。`js/data/problems.js` は互換ファサードのため、新しい問題を直接書かないでください。利用側は `js/content/index.js` をimportします。

確認事項:

- `id` と `skillId` が一意である
- 正答を表示中の入力Widgetで構成できる
- 正答がEvaluatorで正解になる
- 典型誤答が正解にならない
- 解説の最終結果と正答が一致する
- 乱数の端の値でも問題文が成立する

### Input Widgetを追加する

配置先:

```text
js/input-widgets/
```

必須契約は `docs/plugin-api.md` を参照してください。追加後はRegistryへ登録し、担当するInput Profileが重複していないことを確認します。

Widgetは入力値の編集規則を担当し、問題生成や採点を担当しません。

### Evaluatorを追加する

配置先:

```text
js/evaluators/
```

Evaluatorは、利用者の回答と期待値を受け取り、判定結果を返します。表示や入力操作を持たせないでください。

数学的同値性、順序交換の可否、単位や表記ゆれを明示的に設計してください。

### Rendererを追加する

配置先:

```text
js/renderers/
```

Rendererは問題の見せ方を担当します。採点ロジックや学習履歴の更新を含めないでください。

### Generatorを追加する

配置先:

```text
js/generators/
```

Generatorは同じ入力条件から一貫したProblem Contractを返す必要があります。将来のseed対応を妨げないよう、グローバル状態への依存を避けてください。

### Content Packを追加する

配置先:

```text
js/content/packs/
```

次をexportします。

- `manifest`
- `packRoadmapStages`
- `packSkills`
- `packTemplates`

詳細は `docs/content-pack-contract.md` を参照してください。

## 必須テスト

変更後は、最低限次を実行してください。

```bash
npm test
```

個別に実行する場合:

```bash
node scripts/test-v4-foundation.mjs
node scripts/test-plugin-foundation.mjs
node scripts/test-runtime-registries.mjs
node scripts/test-problem-runtime.mjs
node scripts/test-input-reachability.mjs
node scripts/test-coordinate-widget.mjs
node scripts/test-geometry-input.mjs
node scripts/validate-problems.mjs
```

入力方式を変更した場合は、実機またはモバイルエミュレーションでも確認してください。特にiPhone Safariでは、OS標準の数値キーボードにマイナス記号が出ないことがあります。

## Pull Requestの作り方

1. 変更の目的を1つに絞る
2. バグの場合は再現手順を書く
3. 変更前と変更後の挙動を書く
4. 実行したテストを書く
5. UI変更はスマートフォン表示の画像を添える
6. ContractやPlugin APIを変更した場合はADRを追加する

大きなリファクタリングと大量の教材追加は、同じPRへ混ぜないでください。

## コミットの目安

形式は厳格ではありませんが、先頭に目的が分かる語を付けると追いやすくなります。

```text
fix: 座標Widgetで負のy座標を入力できるようにする
feat: proof-builder Widgetを追加する
test: 比の典型誤答ケースを追加する
docs: Content Pack作成手順を補足する
refactor: Evaluator解決をRegistry経由へ統一する
```

## ADRが必要な変更

次の変更は `docs/decisions/` にADRを追加してください。

- Problem Contractの変更
- Plugin APIの変更
- localStorage形式の変更
- Content Pack境界の変更
- 新しいRegistry種別の導入
- GitHub Pagesでは動かない依存の導入
- 学習履歴や習熟度計算の意味を変える変更

既存ADRは上書きせず、新しい番号で判断の変更を記録します。

## アクセシビリティと表現

- 色だけで正誤や状態を伝えない
- タップ領域を小さくしすぎない
- 数式記号と日本語の読みやすさを両立する
- 学習者を責める表現を使わない
- AIの推測を事実として表示しない
- ヒント利用を「失敗」と扱わない

## セキュリティと個人情報

- APIキーや個人情報をリポジトリへ含めない
- 学習履歴は原則として端末内に保存する
- 外部送信を追加する場合は、送信内容と送信先を利用者へ明示する
- 脆弱性の報告方法は `SECURITY.md` を参照する

## 迷ったとき

まずDeveloper Modeで対象PluginとProblem Previewを確認し、変更がどの責務に属するか整理してください。小さな再現テストを先に追加すると、安全に修正できます。
