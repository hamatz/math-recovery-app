# Content Pack Manifest

v3.9では既存教材を壊さず、コンテンツ分離へ移行するためのManifestを導入した。

各Packは次を宣言する。

- `id`
- `label`
- `version`
- `locale`
- `grades`
- `source`
- `status`

v4.0では `source` を独立ディレクトリへ移し、Pack Loaderが読み込む構成へ進化させる。
