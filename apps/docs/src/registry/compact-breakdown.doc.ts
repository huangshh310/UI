/**
 * CompactBreakdown 的文档数据。
 */
import CompactBreakdownBasicDemo from "@/demos/compact-breakdown/basic";
import CompactBreakdownClassicDemo from "@/demos/compact-breakdown/classic";
import CompactBreakdownCustomDemo from "@/demos/compact-breakdown/custom-colors";
import type { ComponentDoc } from "./registry.types";

export const COMPACT_BREAKDOWN_DOC: ComponentDoc = {
  slug: "compact-breakdown",
  name: "Compact Breakdown",
  description:
    "紧凑构成拆解卡片：在单张小卡片内展示总计、环比徽标、保序伸缩的横向堆叠条与按数值降序排名的明细列表，支持多周期平滑滚动重排与双向悬停/键盘聚焦联动。",
  category: "charts",
  registryName: "compact-breakdown",
  dependencies: ["lucide-react", "motion"],
  usage: `import { CompactBreakdown } from "@/components/ui/compact-breakdown";

export function Demo() {
  return (
    <CompactBreakdown
      title="渠道收入分布"
      totalLabel="总收入"
      delta={8.1}
      items={[
        { id: "organic", label: "自然搜索", value: 18400 },
        { id: "direct", label: "直接访问", value: 13800 },
        { id: "social", label: "社交媒体", value: 12900 },
      ]}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "clean-periods",
      name: "Clean · 周期切换、滚动数字与双向联动",
      description:
        "点击 7天 / 30天 / 90天 观察总计平滑滚动、堆叠条保序伸缩与明细行按新排名滑移换位；悬停或聚焦任意分项即可就地预览其数值与占比。",
      file: "compact-breakdown/basic.tsx",
      Demo: CompactBreakdownBasicDemo,
    },
    {
      slug: "classic-surface",
      name: "Classic · 外层灰托盘、凹槽滑块与胶囊徽标",
      description:
        'surface="classic" 采用外层浅灰托盘包裹白底内卡、凹槽式周期滑块、8px 堆叠条与胶囊环比徽标，并将底部汇总置于外托盘上。',
      file: "compact-breakdown/classic.tsx",
      Demo: CompactBreakdownClassicDemo,
      directory: false,
    },
    {
      slug: "custom-colors",
      name: "无周期开关、自定义色板与页脚插槽",
      description: "省略 periods 隐藏周期切换器，通过 item.color 指定语义色并自定义底部配额信息。",
      file: "compact-breakdown/custom-colors.tsx",
      Demo: CompactBreakdownCustomDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "readonly CompactBreakdownItem[]",
      defaultValue: "必填",
      description:
        "分项数组（{ id?, label, value, color? }）；堆叠条保留原始顺序，列表按 value 降序排名。",
    },
    {
      name: "periods / period / defaultPeriod / onPeriodChange",
      type: "CompactBreakdownPeriod[] / string / string / (id) => void",
      defaultValue: "—",
      description: "周期切换选项、受控/非受控当前周期及切换回调；省略 periods 时不渲染切换器。",
    },
    {
      name: "title / totalLabel / delta / format",
      type: "string / string / number / (value: number) => string",
      defaultValue: '"占比分布" / "总计" / — / 千分位整数',
      description: "标题、总计说明文案、环比百分比徽标与统一数值格式化函数。",
    },
    {
      name: "footer / surface",
      type: 'ReactNode | null / "clean" | "classic"',
      defaultValue: '"最大占比：<首项>" / "clean"',
      description: "底部汇总行内容（传 null 隐藏）以及 Clean / Classic 双表面风格。",
    },
  ],
  accessibility: [
    '周期切换器使用原生 <fieldset> + <legend class="sr-only"> 与 aria-pressed，支持左右方向键及 Home/End 键切换。',
    '滚动大数字标记 aria-hidden="true"，通过隐藏摘要节点向读屏器一次性播报精确总计、环比与当前聚焦分项占比。',
    "所有明细行均为可键盘聚焦按钮，聚焦时触发与鼠标悬停一致的双向高亮联动，并完整遵循 prefers-reduced-motion。",
  ],
};
