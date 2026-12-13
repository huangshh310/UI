import { AgentLoopBasic } from "@/demos/agent-loop/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_LOOP_DOC: ComponentDoc = {
  slug: "agent-loop",
  name: "AgentLoop",
  description:
    "按计划、构建、测试、评审、发布推进的智能体运行循环:步骤状态、回环次数与原因、运行产物同屏展示,可逐项打开详情。",
  category: "ai",
  registryName: "agent-loop",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentLoop } from "@/components/ui/agent-loop";

export function Run() {
  return (
    <AgentLoop
      title="Dev loop"
      subtitle="shop · feat/coupons"
      steps={[
        { id: "plan", label: "Plan", status: "running", summary: "拆成 4 处改动", time: 18000, tokens: 4200, progress: 0.4 },
        { id: "build", label: "Build", status: "queued" },
        { id: "qa", label: "QA", status: "queued" },
      ]}
      loops={[{ from: "qa", to: "build", label: "checks failed", count: 2, reasons: ["375px 下按钮压住页脚"] }]}
      artifacts={[
        { id: "s1", kind: "screenshot", title: "Checkout · 375px", step: "qa", status: "pending" },
        { id: "l1", kind: "log", title: "Build log", step: "build", lines: ["$ npm run build"] },
      ]}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "开发循环与回退",
      description:
        "计划运行中、后续步骤排队;两条回环弧线标出 QA 与 Security 退回 Build 的次数。下方产物网格列出截图与日志,点击步骤、回环或产物打开详情。",
      file: "agent-loop/basic.tsx",
      Demo: AgentLoopBasic,
    },
  ],
  api: [
    {
      name: "steps",
      type: "LoopStep[]",
      defaultValue: "必填",
      description:
        "按顺序排列的步骤,含 label、status、model、summary、time、tokens、progress 与 tools",
    },
    {
      name: "loops",
      type: "LoopBack[]",
      defaultValue: "[]",
      description:
        "回环定义 { from, to, label, count, reasons };未知目标、前向回环与重复条目会被忽略",
    },
    {
      name: "artifacts",
      type: "LoopArtifact[]",
      defaultValue: "[]",
      description: "产物 { id, title, kind, step, status, src, lines };kind 为 screenshot 或 log",
    },
    {
      name: "title / subtitle / logo",
      type: "string / string / ReactNode",
      defaultValue: '"Agent loop"',
      description: "标题、副标题与标题前的仓库或项目标识",
    },
    {
      name: "iteration",
      type: "number",
      defaultValue: "1 + 回环次数",
      description: "显示的轮次;省略时按有效回环的 count 累计",
    },
    {
      name: "onSelect",
      type: "(selection: LoopSelection | null) => void",
      defaultValue: "—",
      description: "步骤、回环或产物打开与关闭时回调,关闭时为 null",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "12s / 2m 05s",
      description: "格式化步骤耗时与标题栏总耗时",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "产物下方的自定义区域",
    },
  ],
  accessibility: [
    "每个步骤、回环计数与产物都是带 aria-expanded 的按钮,详情面板为 dialog 并在打开时获得焦点。",
    "步骤的读屏名称包含位置、状态、模型、摘要、耗时、Token 与执行次数。",
    "方向键在步骤间移动焦点,Home / End 跳到首尾;Escape 关闭详情并把焦点还给触发按钮。",
    "运行状态通过 aria-live 播报,回环弧线与状态点为装饰元素。",
  ],
};
