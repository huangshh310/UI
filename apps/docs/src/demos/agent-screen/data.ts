import type { AgentScreenCursor, AgentScreenStep } from "@matt-ui/ui";

export interface ScreenDemoFrame extends AgentScreenStep {
  cursor: AgentScreenCursor;
  filter: string;
  metrics: { label: string; value: string; accent?: string }[];
  rows: { sku: string; stock: string; status: string; highlight?: boolean }[];
}

export const SCREEN_DEMO_FRAMES: ScreenDemoFrame[] = [
  {
    id: "open",
    label: "打开华东冷链库存看板",
    url: "https://ops.internal/inventory/overview",
    timestamp: "00:04",
    cursor: { x: 24, y: 26, label: "加载报表" },
    filter: "全部仓库",
    metrics: [
      { label: "本周销量", value: "+23.4%", accent: "text-success" },
      { label: "毛利率", value: "68.2%" },
      { label: "低库存预警", value: "3 项", accent: "text-warning" },
    ],
    rows: [
      { sku: "西西里开心果基底 · 2kg", stock: "14 桶", status: "偏低" },
      { sku: "马达加斯加香草荚 · 500g", stock: "42 盒", status: "正常" },
      { sku: "京都宇治抹茶粉 · 1kg", stock: "9 袋", status: "紧缺" },
    ],
  },
  {
    id: "filter",
    label: "筛选低库存 SKU 列表",
    url: "https://ops.internal/inventory?alert=low",
    timestamp: "00:11",
    cursor: { x: 74, y: 22, label: "点击「仅看紧缺」", clicking: true },
    filter: "仅看低库存",
    metrics: [
      { label: "本周销量", value: "+23.4%", accent: "text-success" },
      { label: "毛利率", value: "68.2%" },
      { label: "待补货 SKU", value: "2 项", accent: "text-warning" },
    ],
    rows: [
      { sku: "西西里开心果基底 · 2kg", stock: "14 桶", status: "建议补 20", highlight: true },
      { sku: "京都宇治抹茶粉 · 1kg", stock: "9 袋", status: "建议补 15", highlight: true },
      { sku: "法芙娜黑巧币 · 3kg", stock: "18 袋", status: "观察中" },
    ],
  },
  {
    id: "draft",
    label: "已生成周六优先补货单草稿",
    url: "https://ops.internal/purchase/draft-409",
    timestamp: "00:19",
    cursor: { x: 66, y: 66, label: "核对交期并等待审批" },
    filter: "草稿 #409",
    metrics: [
      { label: "补货总额", value: "¥14,820" },
      { label: "预计送达", value: "周六 07:30", accent: "text-success" },
      { label: "待确认项", value: "2 项", accent: "text-warning" },
    ],
    rows: [
      { sku: "西西里开心果基底 × 20", stock: "冷链直发", status: "待审批", highlight: true },
      { sku: "京都宇治抹茶粉 × 15", stock: "冷链直发", status: "待审批", highlight: true },
      { sku: "自动比价 · 节省成本", stock: "-6.4%", status: "已校验" },
    ],
  },
];
