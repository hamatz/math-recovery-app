# Content Pack Contract

Content Packは `js/content/packs/` 配下の独立ES moduleである。

各moduleは次をexportする。

- `manifest`
- `packRoadmapStages`
- `packSkills`
- `packTemplates`

テンプレートにはcatalog構築時点で次を確定する。

- `contentPackId`
- `generatorId`

`js/content/catalog.js` はID重複を起動時に検出し、アプリケーションには `js/content/index.js` のみを公開する。

高校入試演習はコア問題を複製せず、選択ポリシーによって大問を構成する `curated-runtime` パックとして定義する。
