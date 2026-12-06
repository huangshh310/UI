"use client";

/**
 * 示例：AgentScreen 智能体沙盒电脑视口（步骤时间轴回放、虚拟光标、人工接管与连接态切换）。
 */
import {
  AgentScreen,
  type AgentScreenCursor,
  type AgentScreenStatus,
  type AgentScreenStep,
} from "@matt-ui/ui";
import { useState } from "react";

interface DemoFrame extends AgentScreenStep {
  cursor: AgentScreenCursor;
  filter: string;
  metrics: { label: string; value: string; accent?: string }[];
  rows: { sku: string; stock: string; status: string; highlight?: boolean }[];
}

const FRAMES: DemoFrame[] = [
  {
    id: "open",
    label: "打开华东冷链库存看板",
    url: "https://ops.internal/inventory/overview",
    timestamp: "00:04",
    cursor: { x: 24, y: 26, label: "加载报表" },
    filter: "全部仓库",
    metrics: [
      { label: "本周销量", value: "+23.4%", accent: "text-emerald-400" },
      { label: "毛利率", value: "68.2%" },
      { label: "低库存预警", value: "3 项", accent: "text-amber-400" },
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
      { label: "本周销量", value: "+23.4%", accent: "text-emerald-400" },
      { label: "毛利率", value: "68.2%" },
      { label: "待补货 SKU", value: "2 项", accent: "text-amber-400" },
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
      { label: "预计送达", value: "周六 07:30", accent: "text-emerald-400" },
      { label: "待确认项", value: "2 项", accent: "text-amber-400" },
    ],
    rows: [
      { sku: "西西里开心果基底 × 20", stock: "冷链直发", status: "待审批", highlight: true },
      { sku: "京都宇治抹茶粉 × 15", stock: "冷链直发", status: "待审批", highlight: true },
      { sku: "自动比价 · 节省成本", stock: "-6.4%", status: "已校验" },
    ],
  },
];

const SandboxCanvas = ({ frame, isTakeover }: { frame: DemoFrame; isTakeover: boolean }) => (
  <div className="flex size-full flex-col justify-between bg-[#0e0f13] p-4 text-neutral-200 sm:p-5">
    <div className="flex items-center justify-between gap-2 border-b border-solid border-white/10 pb-2.5">
      <span className="text-xs font-medium text-white">华东仓 · 智能补货工作台</span>
      <span className="rounded-md border border-solid border-white/12 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-neutral-300">
        {frame.filter}
      </span>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {frame.metrics.map((m) => (
        <div
          key={m.label}
          className="rounded-lg border border-solid border-white/10 bg-white/[0.035] p-2.5"
        >
          <div className="text-[10px] text-neutral-400">{m.label}</div>
          <div
            className={`mt-1 font-mono text-sm font-medium tabular-nums ${m.accent ?? "text-white"}`}
          >
            {m.value}
          </div>
        </div>
      ))}
    </div>
    <div className="flex flex-col gap-1.5">
      {frame.rows.map((row) => (
        <div
          key={row.sku}
          className={`flex items-center justify-between rounded-lg border border-solid px-2.5 py-1.5 text-[11px] ${
            row.highlight
              ? "border-white/20 bg-white/[0.08] text-white"
              : "border-white/[0.06] bg-white/[0.02] text-neutral-300"
          }`}
        >
          <span className="truncate font-medium">{row.sku}</span>
          <span className="flex shrink-0 items-center gap-2 font-mono text-[10.5px] tabular-nums">
            <span className="text-neutral-400">{row.stock}</span>
            <span className={row.highlight ? "text-amber-300" : "text-neutral-400"}>
              {row.status}
            </span>
          </span>
        </div>
      ))}
    </div>
    <div className="flex items-center justify-end border-t border-solid border-white/8 pt-2 font-mono text-[10px] text-neutral-500">
      <span>{isTakeover ? "Interactive · 手动输入已开启" : "60 FPS · 只读推流"}</span>
    </div>
  </div>
);

export default function AgentScreenBasicDemo() {
  const [status, setStatus] = useState<AgentScreenStatus>("working");
  const [stepIdx, setStepIdx] = useState(FRAMES.length - 1);
  const frame = FRAMES[stepIdx] ?? FRAMES[0]!;

  return (
    <div className="w-full max-w-2xl">
      <AgentScreen
        status={status}
        title="智能体电脑"
        mode="browser"
        loadingLabel="正在连接隔离浏览器沙盒"
        allowTakeover
        cursor={frame.cursor}
        steps={FRAMES}
        currentStep={stepIdx}
        onStepChange={setStepIdx}
        onStatusChange={setStatus}
      >
        <SandboxCanvas frame={frame} isTakeover={status === "takeover"} />
      </AgentScreen>
    </div>
  );
}
