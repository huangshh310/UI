/**
 * DiffStat 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DIFF_STAT_DOC: ComponentDoc = {
  slug: "diff-stat",
  name: "DiffStat",
  description:
    "行内增删统计微件与悬浮 diff 预览：紧凑的 +N/-N 等宽数字对可放任何行尾，双零整体隐藏、单零只显一侧；悬停或聚焦约 300ms 后弹出预览卡，双列行号、增删底色与色条、行数预算折叠——刻意不做语法高亮，扫读定位才是预览的职责。数据（增删数与 hunks）由使用者提供，读屏旁白、省略摘要与数字格式可经 labels / formatValue 覆盖。",
  category: "ai",
  registryName: "diff-stat",
  usage: `import { DiffStatPreview } from "@/components/ui/diff-stat";

export function Demo() {
  return (
    <DiffStatPreview
      added={12}
      removed={3}
      fileName="src/lib/cart.ts"
      labels={{ summary: (added, removed) => \`\${added} added, \${removed} removed\` }}
      onOpenChange={(open) => open && trackPreview("src/lib/cart.ts")}
      hunks={[{
        oldStart: 10,
        newStart: 10,
        lines: [
          { type: "remove", text: "return total + tax;" },
          { type: "add", text: "return round(total + tax);" },
        ],
      }]}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "diff-stat-basic",
      name: "文件列表悬浮预览",
      description: "行尾统计数字悬停或聚焦弹出 diff 预览卡，指针可移入浮层滚动阅读。",
      file: "diff-stat/basic.tsx",
    },
    {
      slug: "diff-stat-states",
      name: "零值规则与行数预算",
      description: "双零隐藏、单零显一侧、千分位分组、md 档位，以及预览卡的省略摘要折叠。",
      file: "diff-stat/states.tsx",
    },
  ],
  api: [
    {
      name: "added",
      type: "number",
      defaultValue: "—",
      description:
        "增删统计的新增行数；为零的一侧隐藏，两侧都为零时整体不渲染（DiffStat / DiffStatPreview）。",
    },
    {
      name: "removed",
      type: "number",
      defaultValue: "—",
      description: "增删统计的删除行数（DiffStat / DiffStatPreview）。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"sm"',
      description: "统计数字尺寸档位：sm 适配列表行尾，md 适配卡片头部。",
    },
    {
      name: "hunks",
      type: "DiffHunk[]",
      defaultValue: "—",
      description:
        "变更块列表：oldStart/newStart 为起点，行号按行类型推导（DiffPreviewCard / DiffStatPreview）。",
    },
    {
      name: "fileName",
      type: "string",
      defaultValue: "—",
      description: "预览卡头部的文件名。",
    },
    {
      name: "maxLines",
      type: "number",
      defaultValue: "14",
      description: "预览卡正文行数预算，超出的行折叠为一行省略摘要。",
    },
    {
      name: "delay",
      type: "number",
      defaultValue: "300",
      description: "悬停打开意图延迟（毫秒，DiffStatPreview）。",
    },
    {
      name: "closeDelay",
      type: "number",
      defaultValue: "300",
      description: "指针移出后的关闭宽限（毫秒），保证指针可移入浮层阅读。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的预览打开状态（DiffStatPreview）。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始打开状态（DiffStatPreview）。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "千分位分组",
      description: "覆盖增删数字格式化，可用于本地化。",
    },
    {
      name: "labels",
      type: "Partial<DiffStatLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖读屏旁白 summary、省略摘要 more 与空提示 empty。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "预览开合状态变化时触发（DiffStatPreview）。",
    },
  ],
  accessibility: [
    "统计数字对的可视符号 aria-hidden，屏幕阅读器听到的是完整旁白「新增 N 行，删除 N 行」，可经 labels.summary 本地化。",
    "预览浮层悬停与键盘聚焦都可打开；移出后留有宽限，指针与焦点都能进入浮层内部。",
    "预览正文超高时滚动区域可键盘聚焦（tabIndex=0 + 焦点环），键盘用户可滚动查看完整 diff。",
    "增删语义同时由颜色与 +/- 符号双重传达，不单独依赖色相；行底色在浅深主题下保持前景对比度。",
    "浮层进出场遵循 prefers-reduced-motion 直接切换（motion-reduce:transition-none）。",
  ],
};
