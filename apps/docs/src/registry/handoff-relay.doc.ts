import { HandoffRelayBasic } from "@/demos/handoff-relay/basic";
import { HandoffRelayClassic } from "@/demos/handoff-relay/classic";
import type { ComponentDoc } from "./registry.types";

export const HANDOFF_RELAY_DOC: ComponentDoc = {
  slug: "handoff-relay",
  name: "Handoff Relay",
  category: "ai",
  registryName: "handoff-relay",
  createdAt: "2026-12-17",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  description:
    "将多智能体协作呈现为一条接力轨道与固定高度实时日志：每个节点以唯一像素点阵标识当前持棒状态，点击或键盘展开顶层检查器即可查看截至当前时刻的耗时、步数、费用、工具链与交接摘要，并支持暂停、重播与时间点跳转。",
  usage: `import { HandoffRelay, type RelayAgent, type RelayEvent } from "@/components/ui/handoff-relay";

const agents: RelayAgent[] = [
  { id: "triage", name: "分诊", role: "路由", model: "Mini 4" },
  { id: "researcher", name: "调研", role: "分析", model: "Pro 5" },
  { id: "reviewer", name: "审核", role: "审批", model: "Review 5" },
];

const events: RelayEvent[] = [
  { at: 0, agent: "triage", text: "接收客户工单汇总任务", cost: 0.005 },
  { at: 1800, agent: "triage", to: "researcher", text: "判定为深度调研", cost: 0.015 },
  { at: 5100, agent: "researcher", to: "reviewer", text: "附带 6 份证据来源", cost: 0.14 },
  { at: 7200, agent: "reviewer", end: "approved", text: "审核签发完成", cost: 0.03 },
];

export function Demo() {
  return <HandoffRelay task="总结二季度客户流失原因" agents={agents} events={events} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "多智能体工单接力",
      description:
        "4 个智能体依次交接任务，连线随接力推进点亮并掠过脉冲光点；点击任意节点在顶层浮层查看实时快照或跳转至接棒时刻。",
      file: "handoff-relay/basic.tsx",
      Demo: HandoffRelayBasic,
    },
    {
      slug: "classic",
      name: "Classic 双层风格与外部受控时钟",
      description:
        '传入 time 交由外部时钟驱动（自动隐藏内置播放栏），并展示 surface="classic" 外框内井布局与 failed 终态徽章。',
      file: "handoff-relay/classic.tsx",
      Demo: HandoffRelayClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly RelayAgent[]",
      defaultValue: "必填",
      description: "有序的接力智能体列表，按 id 生成稳定像素点阵标识。",
    },
    {
      name: "events",
      type: "readonly RelayEvent[]",
      defaultValue: "必填",
      description: "按毫秒时间戳排序的事件流；含 to 表示交接，含 end 表示批准或失败终态。",
    },
    {
      name: "title / task",
      type: "ReactNode / string",
      defaultValue: '"接力交接" / 无',
      description: "卡片主标题与任务副标题。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 单层平面卡片或 Classic 外框内井视觉预设。",
    },
    {
      name: "time",
      type: "number",
      defaultValue: "无（非受控）",
      description: "外部受控当前时刻（毫秒）；传入后隐藏内置回放器与底栏按钮。",
    },
    {
      name: "initialTime / autoPlay / speed",
      type: "number / boolean / number",
      defaultValue: "0 / true / 1",
      description: "非受控回放模式下的起始时刻、是否自动播放及播放倍速。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元格式（<$0.01 / $0.37）",
      description: "自定义累计与单节点费用格式化函数。",
    },
    {
      name: "onHandoff / onFinish",
      type: "(from, to) => void / (status?) => void",
      defaultValue: "无",
      description: "跨越交接事件或抵达终态时触发回调。",
    },
  ],
  accessibility: [
    "智能体轨道采用 Roving Tabindex 模式作为单个 Tab 停靠点，支持左右方向键、Home 与 End 切换焦点。",
    "每个节点详情浮层由 @base-ui/react Popover 渲染在顶层，按 Enter 或 Space 打开、Esc 关闭并自动归还焦点到原触发按钮。",
    "交接日志区固定 5 行可视高度并支持键盘聚焦滚动；交接箭头对读屏器朗读为“移交至”，持棒变化与终态由礼貌级 live region 播报。",
    "所有连线光点、像素波浪与高光扫过动效均受 prefers-reduced-motion 保护，暂停时自动冻结。",
  ],
};
