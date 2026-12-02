# MeltDots 비즈·십자수 크기 계산기 (`meltdots-mcp`)

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · **한국어** · [Deutsch](README.de.md)

[MeltDots](https://meltdots.com/ko)가 제공하는 무의존성 JavaScript 라이브러리 및 로컬 `stdio` MCP 서버입니다. **펄러비즈(컬러비즈) 완성 크기·판 개수 계산**과 **십자수 아이다/린넨 원단 크기·여유분·실 타래 계산**을 오프라인에서 정확하게 처리합니다.

## MeltDots 온라인 무료 도구 (로그인 불필요)

도안 변환, 색상표 검색, 1:1 실물 크기 인쇄용 PDF 내보내기는 [MeltDots 한국어 사이트](https://meltdots.com/ko)에서 바로 이용할 수 있습니다:

| 도구 / 규격 참고 | 지원 범위 | MeltDots 웹 도구 |
| --- | --- | --- |
| 비즈 크기 & 판 개수 계산기 | 2.5 / 2.6 / 5 / 10 mm 20개 팔레트, 칸 수↔실측 변환 | [무료 비즈 크기 및 판 개수 계산기](https://meltdots.com/ko/tools/bead-size-calculator) |
| 십자수 원단 크기 & 카운트 계산기 | 아이다 11–22 ct, 28/32/36 ct 2올 원단, 여유분 및 실 추정 | [십자수 원단 크기 및 아이다 계산기](https://meltdots.com/ko/tools/cross-stitch-size-calculator) |
| 20개 비즈 브랜드 규격 비교 | Perler, Hama, Artkal, MARD 직경 및 29×29 판 크기 | [20개 비즈 팔레트 규격 비교](https://meltdots.com/ko/tools/bead-palette-comparison) |
| 브랜드 간 색상 변환 & DMC 색상표 | CIEDE2000 유사 색상 변환, 481색 DMC 십자수 실 색상표 | [비즈 색상 변환기](https://meltdots.com/ko/tools/bead-color-converter) · [DMC 십자수 실 색상표](https://meltdots.com/ko/tools/dmc-color-chart) |
| 사진으로 도안 만들기 (무료) | 브라우저 직접 변환, 편집, PNG 및 1:1 PDF 무료 저장 | [사진을 비즈 도안으로 변환](https://meltdots.com/ko/photo-to-fuse-bead-pattern) · [사진을 십자수 도안으로 변환](https://meltdots.com/ko/photo-to-cross-stitch-pattern) |
| 무료 도안 갤러리 | 색상 코드와 수량이 포함된 공개 비즈 도안 모음 | [무료 비즈 도안 모음](https://meltdots.com/ko/patterns/beads) |

## MCP 서버 설정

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

## 제공 MCP 도구

- **`calculate_bead_size`**：도안 가로·세로 칸 수 또는 원하는 공간(cm / in)과 브랜드(`Perler`, `Hama`, `Artkal C Mini`, `MARD` 등)로 완성 크기와 필요한 29×29 판 개수를 계산합니다.
- **`calculate_cross_stitch_size`**：스티치 수 또는 원단 크기와 원단 프리셋(`aida-14`, `evenweave-28-over-2` 등)으로 도안 크기, 사방 여유분 포함 재단 크기, 8m 6가닥 십자수 실 추정 타래 수를 계산합니다.

## 라이선스

[MIT License](../LICENSE)
