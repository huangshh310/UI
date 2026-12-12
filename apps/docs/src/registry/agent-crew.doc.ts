import { AgentCrewBasic } from "@/demos/agent-crew/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_CREW_DOC: ComponentDoc = {
  slug: "agent-crew",
  name: "Agent Crew",
  description:
    "从负责人到工具助手，沿树状连线查看智能体之间的任务交接。打开卡片可查看上下文用量、发送指令或暂停工作。",
  category: "ai",
  registryName: "agent-crew",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentCrew } from "@/components/ui/agent-crew";

export function Demo() {
  return (
    <AgentCrew
      title="修复结算异常"
      root={{
        id: "lead",
        name: "负责人",
        status: "active",
        activity: "跟进修复进度",
        context: 0.46,
        contextLimit: 200_000,
        children: [
          { id: "research", name: "调研", status: "done", activity: "已复现异常" },
          {
            id: "dev", name: "研发", status: "active", activity: "修改结算接口",
            last: { from: "调研", text: "购物车为空时仍可提交订单" },
          },
        ],
      }}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "项目切换与任务交接",
      description:
        "打开「研发」卡片可暂停或恢复工作。切换到「迁移订单数据」可批准或拒绝导入，也可重试失败的账单校验。操作只更新本地示例。",
      file: "agent-crew/basic.tsx",
      Demo: AgentCrewBasic,
    },
  ],
  api: [
    {
      name: "root",
      type: "CrewAgent",
      defaultValue: "必填",
      description:
        "负责人节点。每个节点提供唯一 id、名称 name、状态 status 和一行活动描述 activity。用 children 嵌套下属智能体和工具助手。",
    },
    {
      name: "CrewAgent.status",
      type: '"active" | "idle" | "paused" | "waiting" | "done" | "failed"',
      defaultValue: "必填",
      description:
        "依次表示工作中、空闲、已暂停、等待确认、已完成和失败。状态决定详情中的可用操作。",
    },
    {
      name: "CrewAgent.context / contextLimit",
      type: "number / number",
      defaultValue: "省略",
      description: "context 是已用上下文的比例（0–1），contextLimit 是窗口可容纳的 token 总数。",
    },
    {
      name: "CrewAgent.task / model / modelLogo / logo",
      type: "string / string / ReactNode / ReactNode",
      defaultValue: "省略",
      description:
        "任务说明、模型名、模型图标和智能体图标。modelLogo 与卡片上的智能体标记 logo 相互独立。",
    },
    {
      name: "CrewAgent.tools / last",
      type: "readonly { name: string; logo: ReactNode }[] / { from: string; text: string }",
      defaultValue: "省略",
      description: "可用工具和最近收到的消息。last.from 填发送方的显示名称，last.text 填消息正文。",
    },
    {
      name: "CrewAgent.started / ended / cost",
      type: "number / number / number",
      defaultValue: "省略",
      description:
        "开始和结束时间均为毫秒时间戳。cost 是该智能体的费用，显示格式由 formatCost 指定。",
    },
    {
      name: "handoffs",
      type: "readonly CrewHandoff[]",
      defaultValue: "省略",
      description:
        "每次交接提供新 id、起点和终点的节点 id（from、to），可附说明 label。首次挂载的记录不回放；接收方的 last 由调用方更新。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "省略",
      description: "单个项目的标题。使用项目切换器时展示当前项目名称。",
    },
    {
      name: "projects",
      type: "readonly CrewProject[]",
      defaultValue: "省略",
      description: "每个项目提供 id、name，可附工作中的人数 working 和需要处理的人数 needsYou。",
    },
    {
      name: "project / onProjectChange",
      type: "string / (id: string) => void",
      defaultValue: "省略",
      description: "受控项目 id 和切换回调。选择项目后同步传入对应的 root 和 handoffs。",
    },
    {
      name: "onSteer",
      type: "(agent: CrewAgent, action: CrewAction, message?: string) => void",
      defaultValue: "省略",
      description:
        "提供后显示操作按钮。message 携带指令正文，其他操作为 pause、resume、stop、approve、decline 和 retry。由调用方更新节点状态。",
    },
    {
      name: "onSelect",
      type: "(agent: CrewAgent) => void",
      defaultValue: "省略",
      description: "选中卡片时通知调用方。详情由组件打开，不需要额外实现弹层。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description: "自定义详情中的费用文本。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "使用 Tab 进入智能体树，方向键在卡片间移动，Home 和 End 跳到首尾。卡片名称包含状态、当前活动和上下文用量。",
    "按 Enter 或空格打开卡片详情，Tab 可聚焦操作按钮。按 Esc 退出消息输入，再按 Esc 关闭详情并返回卡片。",
    "在项目列表中使用上下方向键选择，按 Enter 切换，按 Esc 取消。",
    "交接和操作结果通过实时区域播报。开启减弱动态效果后，示例停止自动交接，仍可查看详情和手动操作。",
  ],
};
