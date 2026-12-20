import type { ComponentDoc } from "./registry.types";

export const AI_APPROVAL_CARD_DOC: ComponentDoc = {
  slug: "ai-approval-card",
  name: "AI Approval Card",
  description:
    "人机协同敏感动作审批卡片：审批内容与授权策略由使用者提供，审批状态、授权策略与「始终允许」均支持受控与非受控；风险徽章、键值预览、倒计时（hover 暂停）与 ⌘A / ⌘D 快捷键，批准或拒绝后整张卡片平滑变形收缩为一行高的已解决行，可从「重审」撤销还原。",
  category: "ai",
  registryName: "ai-approval-card",
  createdAt: "2026-11-22",
  usage: `import { AiApprovalCard, type AiApprovalDecision } from "@/components/ui/ai-approval-card";
import { useState } from "react";

const OPTIONS = [
  { id: "once", label: "单次授权", description: "仅对本次调用生效。" },
  { id: "session", label: "本会话内放行同类命令" },
];

export function MigrationApproval({ submit }: { submit: (ok: boolean, option?: string) => Promise<void> }) {
  const [decision, setDecision] = useState<AiApprovalDecision>("pending");
  const [option, setOption] = useState("once");
  const [loading, setLoading] = useState(false);
  return (
    <AiApprovalCard
      title="授权执行生产迁移脚本"
      description="Agent 请求执行受保护指令，请确认授权范围。"
      command="pnpm db:migrate --env production"
      options={OPTIONS}
      option={option}
      onOptionChange={setOption}
      decision={decision}
      onDecisionChange={async (next) => {
        if (next === "pending") return setDecision(next);
        setLoading(true);
        await submit(next === "approved", option);
        setLoading(false);
        setDecision(next);
      }}
      loading={loading}
      countdown={90}
      onExpire={() => submit(false)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "命令授权与审计折叠反馈",
      description:
        "点选授权策略后批准或拒绝，卡片平滑变形收缩为一行高已解决行；倒计时 90 秒，hover 卡片可暂停。",
      file: "ai-approval-card/basic.tsx",
    },
    {
      slug: "controlled",
      name: "受控审批状态与提交中",
      description:
        "decision、option 受控：点击批准后进入 loading，等待业务接口返回再落定为已批准；labels 覆盖按钮文案。",
      file: "ai-approval-card/controlled.tsx",
      directory: false,
    },
    {
      slug: "high-risk",
      name: "高危生产数据库变更审批",
      description: '通过 riskLevel="high"、影响范围说明与自定义 options 呈现高危操作分级保护。',
      file: "ai-approval-card/high-risk.tsx",
      directory: false,
    },
    {
      slug: "low-risk",
      name: "低风险日常日程写入确认（low）",
      description: "面向 C 端日历与邮件助手的轻量低风险确认卡，清晰展示写入范围并一键放行。",
      file: "ai-approval-card/low-risk.tsx",
      directory: false,
    },
    {
      slug: "email-send",
      name: "邮件发送审批与始终允许",
      description:
        "复刻参考布局：收件人头像堆叠、主题与发送时间预览、47 秒倒计时环、⌘A / ⌘D 快捷键提示与「始终允许此操作」复选框。",
      file: "ai-approval-card/email-send.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "title", type: "string", defaultValue: "必填", description: "审批标题。" },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "补充背景说明；省略时不渲染。",
    },
    {
      name: "agentName",
      type: "string",
      defaultValue: "—",
      description: "发起请求的智能体或工具来源标识。",
    },
    {
      name: "workingDir",
      type: "string",
      defaultValue: "labels.shell",
      description: "命令预览顶栏显示的工作目录。",
    },
    {
      name: "impact",
      type: "string",
      defaultValue: "—",
      description: "底部左侧的影响范围提示文案。",
    },
    { name: "command", type: "string", defaultValue: "—", description: "待执行命令预览。" },
    {
      name: "riskLevel",
      type: '"low" | "medium" | "high"',
      defaultValue: '"medium"',
      description: "风险级别（自动调整图标与徽章语义色）。",
    },
    {
      name: "variant",
      type: '"card" | "compact"',
      defaultValue: '"card"',
      description: "密度与圆角规格。",
    },
    {
      name: "decision",
      type: '"pending" | "approved" | "rejected"',
      defaultValue: "—",
      description: "受控审批状态；传入时由外部决定是否进入已决态。",
    },
    {
      name: "defaultDecision",
      type: '"pending" | "approved" | "rejected"',
      defaultValue: '"pending"',
      description: "非受控的初始审批状态。",
    },
    {
      name: "options",
      type: "AiApprovalOption[]",
      defaultValue: "—",
      description: "授权策略选项；省略时不渲染策略列表。",
    },
    {
      name: "option",
      type: "string",
      defaultValue: "—",
      description: "受控的已选授权策略 id。",
    },
    {
      name: "defaultOption",
      type: "string",
      defaultValue: "options[0].id",
      description: "非受控的初始授权策略 id。",
    },
    {
      name: "details",
      type: "AiApprovalDetail[]",
      defaultValue: "—",
      description: "审批预览中的键值信息，例如主题、收件人与发送时间。",
    },
    {
      name: "allowAlways",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示「始终允许」复选框。",
    },
    {
      name: "always",
      type: "boolean",
      defaultValue: "—",
      description: "受控的「始终允许」状态。",
    },
    {
      name: "defaultAlways",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始「始终允许」状态。",
    },
    {
      name: "allowReset",
      type: "boolean",
      defaultValue: "true",
      description: "已决定状态下是否显示「重审」按钮。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用全部审批操作。",
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "提交中：批准与拒绝按钮显示加载指示并忽略操作。",
    },
    {
      name: "countdown",
      type: "number",
      defaultValue: "—",
      description: "审批倒计时秒数；hover 卡片暂停，归零进入过期禁用态。",
    },
    {
      name: "labels",
      type: "Partial<AiApprovalCardLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案：批准、拒绝、已批准、已拒绝、重审、已过期、始终允许、复制与风险等级名称。",
    },
    {
      name: "onDecisionChange",
      type: "(decision: AiApprovalDecision) => void",
      defaultValue: "—",
      description: "批准、拒绝或重审导致审批状态变化时触发。",
    },
    {
      name: "onOptionChange",
      type: "(optionId: string) => void",
      defaultValue: "—",
      description: "切换授权策略时触发。",
    },
    {
      name: "onAlwaysChange",
      type: "(always: boolean) => void",
      defaultValue: "—",
      description: "「始终允许」状态变化回调。",
    },
    {
      name: "onApprove",
      type: "(optionId: string | undefined) => void",
      defaultValue: "—",
      description: "批准执行回调，参数为已选授权策略 id。",
    },
    {
      name: "onReject",
      type: "() => void",
      defaultValue: "—",
      description: "拒绝执行回调。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "点击「重审」回到待决态时触发。",
    },
    {
      name: "onExpire",
      type: "() => void",
      defaultValue: "—",
      description: "倒计时归零时触发。",
    },
  ],
  accessibility: [
    "每个策略选项均为带 aria-pressed 的独立按钮，支持纯键盘 Tab 与空格/回车选择。",
    "⌘A 批准、⌘D 拒绝快捷键仅在待决、未过期且未提交中时生效；提交中卡片标记 aria-busy；变形动画在 prefers-reduced-motion 下降级为无过渡。",
    "决议后待决面板保留在 DOM 中但标记 aria-hidden 且不可聚焦，已解决行提供「重审」撤销入口。",
  ],
};
