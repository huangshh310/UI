/**
 * EffortGlyph 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const EFFORT_GLYPH_DOC: ComponentDoc = {
  slug: "effort-glyph",
  name: "EffortGlyph",
  description:
    "推理强度档位的信号条微件：递增高度的细竖条按整像素步进填充到当前档，fast 模式切换为闪电图标，ultra 叠加浅色重影。",
  category: "ai",
  registryName: "effort-glyph",
  usage: `import { EffortGlyph } from "@/components/ui/effort-glyph";

export function Demo() {
  return <EffortGlyph level="high" />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "effort-glyph-basic",
      name: "档位标尺",
      description: "off 全部未点亮、low/medium/high 逐级点亮、ultra 等具名超标档全部点亮。",
      file: "effort-glyph/basic.tsx",
    },
    {
      slug: "effort-glyph-interactive",
      name: "交互切换",
      description: "模拟输入栏推理档位选择：切换档位填充竖条，fast 开关换成闪电图标。",
      file: "effort-glyph/interactive.tsx",
    },
    {
      slug: "effort-glyph-sizes",
      name: "尺寸与着色",
      description: "xs/sm/md 尺寸阶梯、muted/signal 着色语义与 5 档标尺下的整像素步进。",
      file: "effort-glyph/sizes.tsx",
    },
  ],
  api: [
    {
      name: "level",
      type: '"off" | "none" | "low" | "medium" | "high" | "xhigh" | "ultra" | "max" | string',
      defaultValue: "—",
      description:
        "当前推理强度档位：off/none 全部未点亮，普通档点亮递增条数，ultra/max 与未识别具名档全部点亮。",
    },
    {
      name: "count",
      type: "number",
      defaultValue: "4",
      description: "竖条总数，夹取到 2–7；超过 7 条无法在整像素步进下保持 1x 屏锐利。",
    },
    {
      name: "fast",
      type: "boolean",
      defaultValue: "false",
      description: "快速模式：闪电图标替代竖条，level=ultra 时闪电背后叠加浅色重影。",
    },
    {
      name: "size",
      type: '"xs" | "sm" | "md"',
      defaultValue: '"sm"',
      description: "尺寸阶梯：SVG 高度 12/14/18px，条高始终按整像素步进。",
    },
    {
      name: "tone",
      type: '"inherit" | "muted" | "signal"',
      defaultValue: '"inherit"',
      description: "着色语义：跟随当前文字色、弱化辅助色或信号色。",
    },
    {
      name: "labels",
      type: "Partial<EffortGlyphLabels>",
      defaultValue: "{ level: (level) => `推理强度 ${level}` }",
      description: "覆盖默认文案：可访问名称模板，用于整体本地化。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.level(level)",
      description: "单个实例的可访问名称；具名档（ultracode 等）建议传入可读名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "追加到根节点的类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "追加到根节点的内联样式。",
    },
  ],
  accessibility: [
    "渲染语义 role=img 并以 aria-label 暴露当前档位名，竖条与闪电本身不依赖颜色之外仍可凭填充高度区分档位。",
    "纯展示微件：不进入 tab 序列，交互语义由承载它的档位选择控件提供。",
    "竖条高度按整像素步进、条宽 2px、间距 4px，1x 屏渲染锐利不依赖抗锯齿。",
  ],
};
