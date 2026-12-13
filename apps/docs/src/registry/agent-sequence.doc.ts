import { AgentSequenceBasic } from "@/demos/agent-sequence/basic";
import { AgentSequenceApproval } from "@/demos/agent-sequence/approval";
import type { ComponentDoc } from "./registry.types";

export const AGENT_SEQUENCE_DOC: ComponentDoc = {
  slug: "agent-sequence",
  name: "AgentSequence",
  category: "ai",
  registryName: "agent-sequence",
  createdAt: "2026-12-13",
  description:
    "按发生顺序展示用户、智能体与工具之间的消息。实线表示调用，虚线表示回复，生命线上的活动条表示处理区间。",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentSequence, type SeqMessage, type SeqParticipant } from "@/components/ui/agent-sequence";

const participants: SeqParticipant[] = [
  { id: "you", name: "你", kind: "person" },
  { id: "lead", name: "协调员", model: "Claude Opus" },
  { id: "search", name: "代码搜索", kind: "tool" },
];
const messages: SeqMessage[] = [
  { id: "task", from: "you", to: "lead", label: "排查崩溃", at: 0 },
  { id: "call", from: "lead", to: "search", label: "搜索调用点", at: 1200 },
  { id: "result", from: "search", to: "lead", label: "找到 3 处", at: 2500, kind: "reply", replyTo: "call" },
];

export function Demo() {
  return <AgentSequence title="定位异常" participants={participants} messages={messages} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行排查和失败重试",
      description:
        "回放查找结账异常的 15 条消息。点击参与者查看工作统计，点击消息查看参数、关联回复和耗时。",
      file: "agent-sequence/basic.tsx",
      Demo: AgentSequenceBasic,
    },
    {
      slug: "approval",
      name: "等待人工确认",
      description: "审批前由审查助手记录检查结果。确认后追加两条回复，时间栏自动显示小时。",
      file: "agent-sequence/approval.tsx",
      Demo: AgentSequenceApproval,
      directory: false,
    },
  ],
  api: [
    {
      name: "participants",
      type: "readonly SeqParticipant[]",
      defaultValue: "必填",
      description:
        "按列排列，每项需要唯一 id 和名称 name。kind 可选 person、agent、tool，默认为 agent。",
    },
    {
      name: "logo / color",
      type: "ReactNode / string",
      defaultValue: "自动分配",
      description: "参与者的图标和颜色。用户和智能体默认使用像素标记，工具可传入自己的图标。",
    },
    {
      name: "model / description",
      type: "string / string",
      defaultValue: "无",
      description: "在参与者详情中展示的模型名称和职责。",
    },
    {
      name: "messages",
      type: "readonly SeqMessage[]",
      defaultValue: "必填",
      description:
        "按顺序传入 id、from、to、label。发送方和接收方相同时绘制回环，找不到参与者时忽略该条。",
    },
    {
      name: "kind / replyTo",
      type: '"call" | "reply" / string',
      defaultValue: "call",
      description: "回复引用原调用的 ID，用于配对高亮、结束活动条和计算耗时。",
    },
    {
      name: "status / detail",
      type: '"failed" | "waiting" / string',
      defaultValue: "无",
      description: "标记失败或等待人工确认。详情支持多行文本。",
    },
    {
      name: "frame",
      type: "string",
      defaultValue: "无",
      description: "连续且同名的消息组成一个分组，例如 par、retry。",
    },
    {
      name: "at / formatTime",
      type: "number / (ms: number) => string",
      defaultValue: "分:秒",
      description: "从运行开始起的毫秒数。超过一小时自动显示小时，可自定义时间格式。",
    },
    {
      name: "title / times",
      type: "string / boolean",
      defaultValue: "无标题 / 自动",
      description: "传入标题可显示统计栏。消息含时间或列表为空时预留时间栏，false 隐藏。",
    },
    {
      name: "running",
      type: "boolean",
      defaultValue: "true",
      description: "运行期间，尚未收到回复的参与者和活动条显示动效。结束后停止。",
    },
    {
      name: "onSelect",
      type: "(message: SeqMessage | null) => void",
      defaultValue: "无",
      description: "打开消息详情时返回该消息，关闭时返回 null。",
    },
  ],
  accessibility: [
    "Tab 依次访问参与者，再进入消息列表。上下方向键移动，Home 和 End 跳到首尾。",
    "Enter 或空格切换详情，Tab 可访问关闭按钮，Escape 关闭并归还焦点。",
    "新消息通过实时区域播报，失败附带叉号和文字。开启减少动态效果后，回放默认展示完整记录。",
  ],
};
