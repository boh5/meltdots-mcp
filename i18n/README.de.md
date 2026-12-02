# MeltDots Bügelperlen- & Kreuzstich-Rechner (`meltdots-mcp`)

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Deutsch**

Abhängigkeitsfreie JavaScript-Bibliothek und lokaler `stdio`-MCP-Server von [MeltDots](https://meltdots.com/de) für präzise Offline-Berechnungen von **Bügelperlen-Größen & Stiftplatten (Hama, Perler, Artkal, MARD)** sowie **Kreuzstich-Stoffzuschnitten & Garnmengen**.

## Kostenlose Online-Tools auf MeltDots (ohne Anmeldung)

Für Bild-zu-Vorlage-Konvertierung, Farbtabellen und 1:1-druckbare PDFs nutze die interaktiven Web-Tools auf [MeltDots Deutsch](https://meltdots.com/de):

| Tool / Referenz | Umfang | Interaktives Tool auf MeltDots |
| --- | --- | --- |
| Bügelperlen-Größen- & Stiftplatten-Rechner | 20 Serien (2,5 / 2,6 / 5 / 10 mm), Raster ↔ Maß | [Bügelperlen-Größen- und Stiftplatten-Rechner](https://meltdots.com/de/tools/bead-size-calculator) |
| Kreuzstich-Stoff- & Aida-Rechner | Aida 11–22 ct, 28/32/36 ct über 2 Fäden, Zugabe & Garn | [Kreuzstich-Stoffgrößen- & Aida-Rechner](https://meltdots.com/de/tools/cross-stitch-size-calculator) |
| Hama & Marken-Farbtabellen | Hama Midi/Mini/Maxi, 20 Serien im Vergleich & Farbumrechner | [Hama Bügelperlen-Farbtabelle](https://meltdots.com/de/tools/hama-bead-color-chart) · [Bügelperlen-Farbumrechner](https://meltdots.com/de/tools/bead-color-converter) |
| DMC Stickgarn-Farbtabelle | 481 aktive DMC-Farben mit HEX-Werten & Farbvergleich | [DMC Stickgarn-Farbtabelle](https://meltdots.com/de/tools/dmc-color-chart) |
| Foto in Vorlage umwandeln | Direkte Browser-Umwandlung, Editor, PNG & 1:1-PDF | [Foto in Bügelperlen-Vorlage](https://meltdots.com/de/photo-to-fuse-bead-pattern) · [Foto in Kreuzstich-Vorlage](https://meltdots.com/de/photo-to-cross-stitch-pattern) |
| Kostenlose Vorlagen-Bibliothek | Druckbare Bügelperlen-Vorlagen mit Farblegende | [Kostenlose Bügelperlen-Vorlagen](https://meltdots.com/de/patterns/beads) |

## MCP-Server einrichten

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

## Enthaltene MCP-Tools

- **`calculate_bead_size`**: Berechnet fertige Maße (mm / cm / in) sowie benötigte Stiftplatten (z. B. 29×29) für `Hama`, `Hama Mini`, `Hama Maxi`, `Perler`, `Artkal`, `MARD` usw. in beide Richtungen (Raster ↔ Platz).
- **`calculate_cross_stitch_size`**: Berechnet Motivgröße, Stoffzuschnitt inkl. Randzugabe auf allen vier Seiten sowie geschätzte 8-m-Stickgarn-Stränge für Aida- und Evenweave/Leinen-Presets.

## Lizenz

[MIT License](../LICENSE)
