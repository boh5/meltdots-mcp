# MeltDots クラフトサイズ計算ツール（`meltdots-mcp`）

[English](../README.md) · [简体中文](README.zh-CN.md) · **日本語** · [한국어](README.ko.md) · [Deutsch](README.de.md)

[MeltDots](https://meltdots.com/ja) が提供する依存関係ゼロの JavaScript ライブラリ兼ローカル `stdio` MCP サーバーです。**アイロンビーズの仕上がりサイズ・プレート枚数計算**と、**クロスステッチの布サイズ・余白・刺繍糸本数の概算**をオフラインで正確に実行します。

## MeltDots のオンラインツール（ログイン不要・無料）

図案作成や色見本検索、1:1 実寸印刷 PDF 出力は [MeltDots 日本語版](https://meltdots.com/ja) でそのまま利用できます：

| ツール / リファレンス | 対応内容 | MeltDots オンラインページ |
| --- | --- | --- |
| アイロンビーズサイズ＆プレート計算 | 2.5 / 2.6 / 5 / 10 mm 全 20 パレット、マス数↔実寸変換 | [アイロンビーズサイズ・プレート計算ツール](https://meltdots.com/ja/tools/bead-size-calculator) |
| クロスステッチ布サイズ計算 | アイーダ 11–22 ct・リネン 28/32/36 ct（2目刺し）・余白＆糸本数 | [クロスステッチ布サイズ・カウント計算ツール](https://meltdots.com/ja/tools/cross-stitch-size-calculator) |
| 20 種類のビーズパレット規格比較 | パーラー・ハマ・アートカル・MARD の直径と 29×29 プレート寸法 | [アイロンビーズ 20 パレット規格比較](https://meltdots.com/ja/tools/bead-palette-comparison) |
| ブランド間ビーズ色変換・DMC 色見本 | CIEDE2000 近似色検索、481 色 DMC 刺繍糸カラーチャート | [ビーズ色変換ツール](https://meltdots.com/ja/tools/bead-color-converter) · [DMC 刺繍糸色見本](https://meltdots.com/ja/tools/dmc-color-chart) |
| 写真から図案作成（ログイン不要） | ブラウザ内で即変換、編集・PNG・実寸 PDF 出力対応 | [写真からアイロンビーズ図案を作成](https://meltdots.com/ja/photo-to-fuse-bead-pattern) · [写真からクロスステッチ図案を作成](https://meltdots.com/ja/photo-to-cross-stitch-pattern) |
| 無料図案ギャラリー | 色番号・ビーズ数付きでそのまま使える公開図案 | [アイロンビーズ無料図案集](https://meltdots.com/ja/patterns/beads) |

## MCP サーバー設定

```bash
claude mcp add meltdots-mcp -- npx -y meltdots-mcp
```

```json
{
  "mcpServers": {
    "meltdots-mcp": {
      "command": "npx",
      "args": ["-y", "meltdots-mcp"]
    }
  }
}
```

## 提供ツール

- **`calculate_bead_size`**：ビーズ数または希望サイズ（cm / in）とブランド名（`Perler`, `Perler Mini`, `Hama`, `Artkal C Mini`, `MARD` など）から仕上がり寸法と必要プレート枚数を算出します。
- **`calculate_cross_stitch_size`**：ステッチ数または布サイズと布カウント（`aida-14`, `evenweave-28-over-2` など）から刺繍部分サイズ・余白込みの裁断サイズ・8m 刺繍糸の概算本数を算出します。

## ライセンス

[MIT License](../LICENSE)
