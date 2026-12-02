# MeltDots 手作网格计算器（`meltdots-mcp`）

[English](../README.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md)

由 [MeltDots（拼豆与十字绣图纸工具）](https://meltdots.com/zh-CN) 维护的零依赖 JavaScript 工具库与本地 `stdio` MCP Server，专门提供确定性的**拼豆物理尺寸/钉板拼板计算**与**十字绣绣布/留边/线量计算**，不调用外部接口、无需 API Key。

## MeltDots 线上交互工具与色卡参考

需要免登录在线制图、色卡查询或 1:1 真实比例可打印 PDF 导出，可直接使用 [MeltDots 简体中文站](https://meltdots.com/zh-CN)：

| 功能 / 规格参考 | 覆盖范围 | MeltDots 在线工具页 |
| --- | --- | --- |
| 拼豆尺寸与钉板计算器 | 20 套拼豆规格（2.5 / 2.6 / 5 / 10 mm），网格↔空间双向换算 | [免费拼豆尺寸与钉板计算器](https://meltdots.com/zh-CN/tools/bead-size-calculator) |
| 十字绣绣布与线量计算器 | 11–22CT 格子布、28/32/36CT 隔二绣、装裱留边与线量估算 | [十字绣布料尺寸与 CT 计算器](https://meltdots.com/zh-CN/tools/cross-stitch-size-calculator) |
| 20 套拼豆色卡规格对比 | MARD、COCO、漫漫、盼盼、咪小窝、Artkal、Perler、Hama 等 | [20 套拼豆色卡与规格对比](https://meltdots.com/zh-CN/tools/bead-palette-comparison) |
| 跨品牌拼豆换色器 | 基于 CIEDE2000（ΔE00）的跨品牌近似色查找 | [免费拼豆跨品牌换色器](https://meltdots.com/zh-CN/tools/bead-color-converter) |
| MARD 2.6 mm 色卡查询 | MARD 291 色号检索与 HEX 参考 | [MARD 拼豆色卡查询](https://meltdots.com/zh-CN/tools/mard-bead-color-chart) |
| DMC 481 色绣线表 | 481 色 DMC 绣线色号、HEX 查询与近似色匹配 | [DMC 十字绣线色卡表](https://meltdots.com/zh-CN/tools/dmc-color-chart) |
| 照片转图纸（免登录） | 20 套品牌色卡、逐颗编辑、免费 PNG 与 1:1 可打印 PDF | [照片转拼豆图纸生成器](https://meltdots.com/zh-CN/photo-to-fuse-bead-pattern) · [照片转十字绣图纸](https://meltdots.com/zh-CN/photo-to-cross-stitch-pattern) |
| 免费开源图纸库 | 可直接下载的拼豆与十字绣图纸（含色号清单） | [免费拼豆图纸库](https://meltdots.com/zh-CN/patterns/beads) · [免费十字绣图纸库](https://meltdots.com/zh-CN/patterns/cross-stitch) |

## 快速接入 MCP

### Claude Code

```bash
claude mcp add meltdots-mcp -- npx -y meltdots-mcp
```

### Claude Desktop / Cursor / VS Code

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

## 内置 MCP 工具

- **`calculate_bead_size`**：输入豆子列数/行数或目标厘米/英寸，指定品牌（如 `MARD`、`COCO`、`漫漫`、`盼盼`、`咪小窝`、`Artkal C Mini`、`Perler`、`Hama`）或自定义珠径，输出精确成品尺寸、29×29 等钉板横纵块数与格子容量。
- **`calculate_cross_stitch_size`**：输入十字绣格数或可用绣布空间，选择 8 档常见 CT 预设（如 `aida-14`、`evenweave-28-over-2`）及留边与覆盖率，输出图案尺寸、含留边裁布尺寸及 8 米 6 股绣线大致支数。

## 许可协议

[MIT License](../LICENSE)
