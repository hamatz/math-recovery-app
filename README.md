# Math Steps

高校受験を控えた中学生が、中学1年の基礎から数学をやり直すための静的Webアプリです。GitHub Pagesだけで動作します。

## 現在の機能

- 初回に本命校の入試日を設定
- 入試までの残り日数と学習フェーズを表示
- 残り日数に応じた標準学習時間・推奨問題数
- 「まず3問」から始め、3問単位で続ける学習セッション
- 過去の遅れを借金にせず、毎日その日から再計画
- 数値を毎回変える問題生成
- 回答入力と自動判定
- 段階的なヒントと一行ずつの解説
- ヒント・解説の利用を考慮した定着度
- 前提技能に基づく学習マップ
- localStorageによる学習履歴保存
- JSON形式のバックアップ・復元

初期教材は「正負の数」「文字式」「分配法則」「一次方程式」です。

## ローカルで確認する

```bash
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000` を開いてください。

## GitHub Pagesで公開する

1. このフォルダの中身をGitHubリポジトリへpushします。
2. GitHubの `Settings` → `Pages` を開きます。
3. `Build and deployment` のSourceを `Deploy from a branch` にします。
4. `main` ブランチと `/ (root)` を選択して保存します。

## ファイル構成

```text
index.html
css/app.css
js/app.js
js/engine.js
js/storage.js
js/data/problems.js
```

教材追加は主に `js/data/problems.js` で行います。

## 教材整合性チェック

問題テンプレートを追加・変更した後は、次を実行してください。

```bash
node scripts/validate-problems.mjs
```

各テンプレートを大量生成し、表示上の正答が実際に正解判定されることと、解説の最終結果に正答が含まれることを確認します。
