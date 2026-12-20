import { SourceMapBasic } from "@/demos/source-map/basic";
import { SourceMapClassic } from "@/demos/source-map/classic";
import type { ComponentDoc } from "./registry.types";

export const SOURCE_MAP_DOC: ComponentDoc = {
  slug: "source-map",
  name: "Source Map",
  category: "ai",
  registryName: "source-map",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "文档原文与结构化抽取字段的双向溯源映射视图，点击任意字段或原文高亮片段可联动聚焦并展示来源证据。",
  usage: `import { SourceMap } from "@/components/ui/source-map";

export function Demo() {
  return (
    <SourceMap
      docs={[
        {
          id: "d1",
          title: "采购合同",
          text: "合同总额人民币 248,000 元。",
          fields: [{ id: "f1", label: "合同总额", type: "金额", value: "¥248,000", quote: "人民币 248,000 元" }],
        },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 字段与原文高亮联动",
      description: "点击右侧字段卡片即可在左侧文档原文中高亮对应引文并追踪来源标记。",
      file: "source-map/basic.tsx",
      Demo: SourceMapBasic,
    },
    {
      slug: "classic",
      name: "Classic · 复盘纪要溯源面板",
      description: "采用 Classic 外托盘样式展示故障纪要关键要素与原文映射。",
      file: "source-map/classic.tsx",
      Demo: SourceMapClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "docs",
      type: "readonly SourceDoc[]",
      defaultValue: "必填",
      description: "源文档与抽取字段列表，每项包含正文 text 与 fields。",
    },
    {
      name: "model",
      type: "SourceMapModel",
      defaultValue: "undefined",
      description: "抽取引擎名称与副标题信息。",
    },
    {
      name: "selected / onSelect",
      type: "string | null / (field, doc) => void",
      defaultValue: "undefined",
      description: "受控选中字段 ID 及选中回调。",
    },
    {
      name: "autoPlay / onFill",
      type: "boolean / (count, doc) => void",
      defaultValue: "false / undefined",
      description: "是否自动逐字段演示填充以及填充完成回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 外托盘样式。",
    },
  ],
  accessibility: [
    "字段列表项与原文引文按钮均支持键盘焦点导航与 aria-pressed 状态指示。",
    "高亮配色采用高对比度语义变量，在浅色与深色模式下保持清晰可读。",
  ],
};
