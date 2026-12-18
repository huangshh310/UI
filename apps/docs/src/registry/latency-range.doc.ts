/**
 * LatencyRange 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { LatencyRangeBasic } from "@/demos/latency-range/basic";
import { LatencyRangeCustomFormat } from "@/demos/latency-range/custom-format";
import type { ComponentDoc } from "./registry.types";

export const LATENCY_RANGE_DOC: ComponentDoc = {
  slug: "latency-range",
  name: "Latency Range",
  description:
    "按时段查看智能体的响应延迟。每根柱从中位数 p50 延伸到 p95，超过目标线的部分由粉色过渡到橙色，蓝色标出最新时段。",
  category: "ai",
  registryName: "latency-range",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { LatencyRange, type LatencyPoint } from "@/components/ui/latency-range";

const points: LatencyPoint[] = [
  { label: "12", p50: 725, p95: 1920, runs: 530 },
  { label: "13", p50: 960, p95: 2630, runs: 715 },
  { label: "14", p50: 810, p95: 2100, runs: 604 },
];

export function Demo() {
  return <LatencyRange title="客服智能体延迟" points={points} target={2500} />;
}`,
  createdAt: "2026-12-17",
  specimens: [
    {
      slug: "basic",
      name: "逐小时查看响应延迟",
      description:
        "目标为 2.5 秒。指向 15 时的断柱可查看未截断的 p95，点击「打开」可比较所有时段的响应延迟与运行次数。",
      file: "latency-range/basic.tsx",
      Demo: LatencyRangeBasic,
    },
    {
      slug: "custom-format",
      name: "自定义时间格式与滚动更新",
      description:
        "用 formatMs 统一显示毫秒。点击「下一小时」更新最近 12 小时的读数，观察柱子和目标线随量程移动。",
      file: "latency-range/custom-format.tsx",
      Demo: LatencyRangeCustomFormat,
      directory: false,
    },
  ],
  api: [
    {
      name: "points",
      type: "readonly LatencyPoint[]",
      defaultValue: "必填",
      description:
        "按时间从旧到新排列，建议 12 至 24 个时段。每项含唯一的 label、毫秒数 p50 和 p95，可选运行次数 runs。分位数倒置时自动交换，负数或非有限延迟会被忽略。",
    },
    {
      name: "target",
      type: "number",
      defaultValue: "必填",
      description:
        "p95 的目标上限，单位为毫秒。量程依据各时段 p95 的第 90 百分位与目标值留出余量，极端值用断柱表示。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"延迟范围"',
      description: "卡片标题，也用于图表的可访问名称。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "脉冲图标",
      description: "标题前的装饰图标。",
    },
    {
      name: "actionLabel",
      type: "string",
      defaultValue: '"打开"',
      description: "右上角操作按钮的文字。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "无",
      description: "点击操作按钮时调用，未提供时隐藏按钮。",
    },
    {
      name: "formatMs",
      type: "(ms: number) => string",
      defaultValue: "840ms / 2.4s",
      description: "统一格式化当前值、范围两端、目标值与时段详情。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "无",
      description:
        "根容器附加类。可通过 --ui-ltrc-bar、--ui-ltrc-blue、--ui-ltrc-pink、--ui-ltrc-orange 分别调整历史柱、最新柱和超标渐变色。",
    },
  ],
  accessibility: [
    "Tab 进入图表，首次按左右方向键定位到最新时段，继续按键可逐时查看。Home 和 End 跳至最早和最新时段，Esc 关闭提示。再按 Tab 可访问操作按钮。",
    "指针悬停或触摸时段可查看详情。提示与图表关联，包含完整时刻、实际 p95、p50、可选运行次数和超标说明。",
    "容器窄于 400px 时收紧两栏间距，刻度从最新时段向前自动抽稀。减少动态效果时，时段、量程与目标线直接更新。",
  ],
};
