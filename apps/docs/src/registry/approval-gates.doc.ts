import { ApprovalGatesBasic } from "@/demos/approval-gates/basic";
import { ApprovalGatesLive } from "@/demos/approval-gates/live";
import type { ComponentDoc } from "./registry.types";

export const APPROVAL_GATES_DOC: ComponentDoc = {
  slug: "approval-gates",
  name: "Approval Gates",
  category: "ai",
  registryName: "approval-gates",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "把智能体运行中的待审批请求叠成卡片堆。当前请求展示参数、邮件或文件变更，可批准、拒绝或修改；已决定的请求保留为可展开的记录。",
  usage: `import { ApprovalGates, type ApprovalGate } from "@/components/ui/approval-gates";

const gates: ApprovalGate[] = [
  { id: "migrate", agent: "Coder", kind: "tool", action: "运行数据库迁移", reason: "会修改生产库结构", status: "approved", at: "6 分钟前" },
  { id: "price", agent: "Coder", kind: "file", action: "修改 pricing.ts 的价格", reason: "周一起改变客户支付金额", status: "open",
    diff: [{ file: "src/billing/pricing.ts", lines: [{ type: "del", text: "pro: { seat: 8 }," }, { type: "add", text: "pro: { seat: 10 }," }] }],
    holds: ["部署到生产", "发布到 #launch"] },
];

export function Run() {
  return <ApprovalGates gates={gates} task="上线新价格页" live onDecide={(id, decision, value) => agent.decide(id, decision, value)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "上线新价格页",
      description: "三个待审批请求依次处理，批准后下一张卡片升起。已决定的请求可展开查看变更。",
      file: "approval-gates/basic.tsx",
      Demo: ApprovalGatesBasic,
    },
    {
      slug: "live",
      name: "批准后继续运行",
      description: "批准最后一个请求后，汇总栏显示运行中，不再有待审批卡片。",
      file: "approval-gates/live.tsx",
      Demo: ApprovalGatesLive,
      directory: false,
    },
  ],
  api: [
    {
      name: "gates",
      type: "readonly ApprovalGate[]",
      defaultValue: "必填",
      description: "运行中的全部审批。status 为 open 的组成卡片堆，其余进入已决定列表。",
    },
    {
      name: "task",
      type: "string",
      defaultValue: "无",
      description: "本次运行的目标，显示在标题右侧。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "运行仍在进行。没有待审批时汇总栏显示运行中。",
    },
    {
      name: "onDecide",
      type: "(id, decision, value?) => void",
      defaultValue: "无",
      description: "decision 为 approved、edited 或 rejected；edited 时 value 是修改后的内容。",
    },
    { name: "title", type: "string", defaultValue: "审批", description: "汇总栏标题。" },
    {
      name: "ApprovalGate",
      type: "{ id, agent, avatar?, kind, action, reason, status, at?, input?, diff?, files?, context?, holds?, note? }",
      defaultValue: "必填",
      description:
        "kind 为 tool、file、agent 或 message；input 显示参数、提示词或消息正文；diff 为逐行变更；context 为前置步骤；holds 为等待该请求的后续步骤。",
    },
  ],
  accessibility: [
    "卡片堆为分组，汇总栏读出等待数量与运行状态；决策通过礼貌级 live region 播报剩余数量。",
    "左右方向键切换待审批请求，焦点移到新卡片的批准按钮；已决定行用 Enter 或空格展开。",
    "diff 行对读屏器朗读“Removed”“Added”，状态使用文字而不只依赖颜色。",
    "宽度不足时统计栏换行，已决定行隐藏智能体名称。",
  ],
};
