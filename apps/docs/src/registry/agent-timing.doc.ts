import { AgentTimingBasic } from "@/demos/agent-timing/basic";
import { AgentTimingCompleted } from "@/demos/agent-timing/completed";
import type { ComponentDoc } from "./registry.types";

export const AGENT_TIMING_DOC: ComponentDoc = {
  slug: "agent-timing",
  name: "AgentTiming",
  registryName: "agent-timing",
  category: "ai",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "在同一时间轴上查看多个智能体的执行过程。低阶表示思考，高阶表示工具调用，琥珀色虚线表示等待确认。",
  usage: `import { AgentTiming, type TimingParticipant, type TimingSegment } from "@/components/ui/agent-timing";

const participants: TimingParticipant[] = [
  { id: "you", name: "你", kind: "person" },
  { id: "lead", name: "协调员" },
];
const segments: TimingSegment[] = [
  { who: "lead", state: "thinking", start: 1, end: 4, label: "规划修复" },
  { who: "lead", state: "tool", start: 4, label: "search_code" },
];

export function Run({ now }: { now: number }) {
  return <AgentTiming title="排查总价错误" participants={participants} segments={segments}
    handoffs={[{ from: "you", to: "lead", at: 0.5, label: "核对购物车" }]}
    now={now} duration={20} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "修复购物车总价",
      description: "以两倍速度回放开发、测试和审查的交接。暂停后，悬停或点击阶梯和交接线查看详情。",
      file: "agent-timing/basic.tsx",
      Demo: AgentTimingBasic,
    },
    {
      slug: "completed",
      name: "跨小时运行记录",
      description: "已完成任务按实际时长显示。选择交接线查看发送者、接收者和交接时间。",
      file: "agent-timing/completed.tsx",
      Demo: AgentTimingCompleted,
      directory: false,
    },
  ],
  api: [
    {
      name: "participants",
      type: "readonly TimingParticipant[]",
      defaultValue: "必填",
      description:
        "按行排列的参与者，每项包含唯一 id、name，可设置 kind（person 或 agent）和 color。",
    },
    {
      name: "segments",
      type: "readonly TimingSegment[]",
      defaultValue: "必填",
      description:
        "传入 who、state、start，可补充 end、label 和唯一 id。状态为 thinking、tool 或 waiting。省略 end 时延伸至当前时间。",
    },
    {
      name: "handoffs",
      type: "readonly TimingHandoff[]",
      defaultValue: "无",
      description: "每项包含 from、to、at，可设置 label 和唯一 id。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "已结束",
      description: "从运行开始计算的秒数。实时模式下仅绘制已发生的步骤和交接。",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "自动",
      description: "时间轴覆盖的秒数。可固定范围以便对比不同记录。",
    },
    { name: "title", type: "string", defaultValue: "智能体运行时序", description: "任务标题。" },
    {
      name: "className",
      type: "string",
      defaultValue: "无",
      description: "根元素样式，宽屏下可通过 --ui-atg-gutter 设置名称列宽。",
    },
  ],
  accessibility: [
    "Tab 进入时序图，左右方向键在同一行切换，上下方向键移动到相邻非空行中时间最近的事件。",
    "Home 和 End 跳到当前行首尾，Escape 关闭详情。每个步骤提供参与者、动作、开始时间和时长。",
    "窄屏用像素标记代替姓名。开启减少动态效果后，回放示例直接显示完整记录。",
  ],
};
