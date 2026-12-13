import { AgentLedgerBasic } from "@/demos/agent-ledger/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_LEDGER_DOC: ComponentDoc = {
  slug: "agent-ledger",
  name: "Agent Ledger",
  category: "ai",
  registryName: "agent-ledger",
  description: "智能体在代码、支付和文档等系统中留下的变更账簿,每条变更可撤销并级联依赖。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  createdAt: "2026-12-13",
  usage: `import { AgentLedger, type LedgerEntry } from "@/components/ui/agent-ledger";

const entries: LedgerEntry[] = [
  {
    id: "price",
    action: "修改价格",
    target: "专业版",
    system: "Stripe",
    at: Date.now() - 120000,
    change: ["$29 / 月", "$34 / 月"],
  },
  {
    id: "deals",
    action: "更新 212 笔交易",
    system: "HubSpot",
    at: Date.now() - 60000,
    change: ["每个席位 $29", "每个席位 $34"],
    dependsOn: ["price"],
  },
  {
    id: "email",
    action: "发送通知邮件",
    system: "HubSpot",
    at: Date.now(),
    detail: "新价格与优惠码 LAUNCH20",
    dependsOn: ["price"],
    reversible: false,
  },
];

export function Demo() {
  return <AgentLedger entries={entries} agent="发布助手" onUndo={(ids) => revert(ids)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价发布账簿",
      description:
        "发布助手在七个系统中留下的变更。悬停或聚焦撤销按钮可预览级联范围,撤销后依赖变更划线置灰,依赖它的不可逆邮件标记不可撤销。",
      file: "agent-ledger/basic.tsx",
      Demo: AgentLedgerBasic,
    },
  ],
  api: [
    {
      name: "entries",
      type: "readonly LedgerEntry[]",
      defaultValue: "必填",
      description:
        "每项提供唯一 id、action、system 与时间 at(毫秒)。可选 target、change、detail、icon、reversible 与 dependsOn。",
    },
    {
      name: "change",
      type: "readonly [before, after]",
      defaultValue: "省略",
      description: "变更前后对比,渲染为 before 划线、after 高亮。与 detail 二选一。",
    },
    {
      name: "dependsOn",
      type: "readonly string[]",
      defaultValue: "省略",
      description: "依赖的变更 id。撤销依赖项时,本级联可逆条目一并撤销,不可逆条目标记不可撤销。",
    },
    {
      name: "reversible",
      type: "boolean",
      defaultValue: "true",
      description: "为 false 时不提供撤销按钮,例如已发送的邮件。",
    },
    {
      name: "undone / defaultUndone",
      type: "readonly string[]",
      defaultValue: "省略",
      description: "已撤销条目的 id,受控或非受控。",
    },
    {
      name: "onUndo / onRedo",
      type: "(ids: string[]) => void",
      defaultValue: "省略",
      description: "撤销或重做时回传该条目及其可逆依赖的全部 id。",
    },
    {
      name: "pointAt",
      type: "string | null",
      defaultValue: "省略",
      description: "外部指定高亮的条目,级联范围内条目划线并置灰,用于引导演示。",
    },
    {
      name: "agent / title / now",
      type: "string / string / number",
      defaultValue: "省略 / 变更账簿 / 系统时间",
      description: "智能体名称、标题与相对时间的参照时刻。不传 now 时每秒刷新。",
    },
  ],
  accessibility: [
    "账簿是按时间倒序排列的有序列表,撤销与重做按钮的读屏名称包含变更内容与级联数量。",
    "Tab 依次访问各行的撤销或重做按钮,聚焦时同样预览级联范围。",
  ],
};
