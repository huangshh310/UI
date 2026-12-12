/**
 * DiffStat 的文档数据：示例清单、API 表格、可访问性说明。
 */
import DiffStatBasicDemo from "@/demos/diff-stat/basic";
import DiffStatStatesDemo from "@/demos/diff-stat/states";
import type { ComponentDoc } from "./registry.types";

export const DIFF_STAT_DOC: ComponentDoc = {
  slug: "diff-stat",
  name: "DiffStat",
  description:
    "行内增删统计微件与悬浮 diff 预览：紧凑的 +N/-N 等宽数字对可放任何行尾，双零整体隐藏、单零只显一侧；悬停或聚焦约 300ms 后弹出预览卡，双列行号、增删底色与色条、行数预算折叠——刻意不做语法高亮，扫读定位才是预览的职责。",
  category: "ai",
  registryName: "diff-stat",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "class-variance-authority"],
  usage: `import { DiffStatPreview } from "@/components/ui/diff-stat";

export function Demo() {
  return (
    <DiffStatPreview
      added={12}
      removed={3}
      fileName="src/lib/cart.ts"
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
      Demo: DiffStatBasicDemo,
    },
    {
      slug: "diff-stat-states",
      name: "零值规则与行数预算",
      description: "双零隐藏、单零显一侧、千分位分组、md 档位，以及预览卡的省略摘要折叠。",
      file: "diff-stat/states.tsx",
      Demo: DiffStatStatesDemo,
    },
  ],
  api: [
    {
      name: "DiffStat.added / removed",
      type: "number",
      defaultValue: "—",
      description: "增删行数；为零的一侧隐藏，两侧都为零时整体不渲染。",
    },
    {
      name: "DiffStat.size",
      type: '"sm" | "md"',
      defaultValue: '"sm"',
      description: "尺寸档位：sm 适配列表行尾，md 适配卡片头部。",
    },
    {
      name: "DiffPreviewCard.hunks",
      type: "DiffHunk[]",
      defaultValue: "—",
      description: "变更块列表：oldStart/newStart 为起点，行号按行类型推导（删除行只有旧行号）。",
    },
    {
      name: "DiffPreviewCard.maxLines",
      type: "number",
      defaultValue: "14",
      description: "正文行数预算，超出的行折叠为一行省略摘要。",
    },
    {
      name: "DiffStatPreview.delay / closeDelay",
      type: "number",
      defaultValue: "300 / 300",
      description: "悬停打开意图延迟与移出关闭宽限（毫秒）；宽限保证指针可移入浮层阅读。",
    },
    {
      name: "DiffStatPreview.open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "—",
      description: "受控与非受控开合三件套，与仓库其他浮层组件一致。",
    },
  ],
  accessibility: [
    "统计数字对的可视符号 aria-hidden，屏幕阅读器听到的是完整中文旁白「新增 N 行，删除 N 行」。",
    "预览浮层悬停与键盘聚焦都可打开；移出后留有宽限，指针与焦点都能进入浮层内部。",
    "预览正文超高时滚动区域可键盘聚焦（tabIndex=0 + 焦点环），键盘用户可滚动查看完整 diff。",
    "增删语义同时由颜色与 +/- 符号双重传达，不单独依赖色相；行底色在浅深主题下保持前景对比度。",
    "浮层进出场遵循 prefers-reduced-motion 直接切换（motion-reduce:transition-none）。",
  ],
};
