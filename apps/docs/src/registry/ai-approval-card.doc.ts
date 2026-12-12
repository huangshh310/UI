import AiApprovalCardBasicDemo from "@/demos/ai-approval-card/basic";
import AiApprovalCardHighRiskDemo from "@/demos/ai-approval-card/high-risk";
import AiApprovalCardLowRiskDemo from "@/demos/ai-approval-card/low-risk";
import AiApprovalCardEmailSendDemo from "@/demos/ai-approval-card/email-send";
import type { ComponentDoc } from "./registry.types";

export const AI_APPROVAL_CARD_DOC: ComponentDoc = {
  slug: "ai-approval-card",
  name: "AI Approval Card",
  description:
    "人机协同敏感动作审批卡片：风险徽章、键值预览、倒计时（hover 暂停）与 ⌘A / ⌘D 快捷键，批准或拒绝后整张卡片平滑变形收缩为一行高的已解决行，可从「重审」撤销还原。",
  category: "ai",
  registryName: "ai-approval-card",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-11-22",
  usage: `import { AiApprovalCard } from "@/components/ui/ai-approval-card";

export function Example() {
  return <AiApprovalCard title="授权执行生产迁移脚本" workingDir="~/work/UI" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "命令授权与审计折叠反馈",
      description:
        "点选授权策略后批准或拒绝，卡片平滑变形收缩为一行高已解决行；倒计时 90 秒，hover 卡片可暂停。",
      file: "ai-approval-card/basic.tsx",
      Demo: AiApprovalCardBasicDemo,
    },
    {
      slug: "high-risk",
      name: "高危生产数据库变更审批",
      description: '通过 riskLevel="high"、影响范围说明与自定义 options 呈现高危操作分级保护。',
      file: "ai-approval-card/high-risk.tsx",
      Demo: AiApprovalCardHighRiskDemo,
      directory: false,
    },
    {
      slug: "low-risk",
      name: "低风险日常日程写入确认（low）",
      description: "面向 C 端日历与邮件助手的轻量低风险确认卡，清晰展示写入范围并一键放行。",
      file: "ai-approval-card/low-risk.tsx",
      Demo: AiApprovalCardLowRiskDemo,
      directory: false,
    },
    {
      slug: "email-send",
      name: "邮件发送审批与始终允许",
      description:
        "复刻参考布局：收件人头像堆叠、主题与发送时间预览、47 秒倒计时环、⌘A / ⌘D 快捷键提示与「始终允许此操作」复选框。",
      file: "ai-approval-card/email-send.tsx",
      Demo: AiApprovalCardEmailSendDemo,
      directory: false,
    },
  ],
  api: [
    { name: "title", type: "string", defaultValue: "必填", description: "审批标题" },
    {
      name: "description",
      type: "string",
      defaultValue: "内置默认说明",
      description: "补充背景说明",
    },
    {
      name: "agentName",
      type: "string",
      defaultValue: "—",
      description: "发起请求的智能体或工具来源标识",
    },
    {
      name: "workingDir",
      type: "string",
      defaultValue: '"shell"',
      description: "命令预览顶栏显示的工作目录",
    },
    {
      name: "impact",
      type: "string",
      defaultValue: '"护栏保护 · 可回滚"',
      description: "底部左侧的影响范围提示文案",
    },
    { name: "command", type: "string", defaultValue: "内置示例", description: "待执行命令预览" },
    {
      name: "riskLevel",
      type: '"low" | "medium" | "high"',
      defaultValue: '"medium"',
      description: "风险级别（自动调整边框与徽章语义色）",
    },
    {
      name: "variant",
      type: '"card" | "compact"',
      defaultValue: '"card"',
      description: "密度与圆角规格",
    },
    {
      name: "options",
      type: "AiApprovalOption[]",
      defaultValue: "内置 2 项",
      description: "授权策略选项",
    },
    {
      name: "details",
      type: "AiApprovalDetail[]",
      defaultValue: "—",
      description: "审批预览中的键值信息，例如主题、收件人与发送时间",
    },
    {
      name: "allowAlways",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示「始终允许」复选框",
    },
    {
      name: "always / defaultAlways",
      type: "boolean",
      defaultValue: "false",
      description: "受控或非受控的「始终允许」状态",
    },
    {
      name: "alwaysLabel",
      type: "string",
      defaultValue: '"始终允许此操作"',
      description: "复选框文案",
    },
    {
      name: "onAlwaysChange",
      type: "(always: boolean) => void",
      defaultValue: "—",
      description: "「始终允许」状态变化回调",
    },
    {
      name: "onApprove",
      type: "(optionId: string) => void",
      defaultValue: "—",
      description: "批准执行回调",
    },
    {
      name: "onReject",
      type: "() => void",
      defaultValue: "—",
      description: "拒绝执行回调",
    },
    {
      name: "countdown",
      type: "number",
      defaultValue: "—",
      description: "审批倒计时秒数；hover 卡片暂停，归零进入过期禁用态",
    },
    {
      name: "onExpire",
      type: "() => void",
      defaultValue: "—",
      description: "倒计时归零时触发",
    },
  ],
  accessibility: [
    "每个策略选项均为带 aria-pressed 的独立按钮，支持纯键盘 Tab 与空格/回车选择。",
    "⌘A 批准、⌘D 拒绝快捷键仅在待决且未过期时生效；变形动画在 prefers-reduced-motion 下降级为无过渡。",
    "决议后待决面板保留在 DOM 中但标记 aria-hidden 且不可聚焦，已解决行提供「重审」撤销入口。",
  ],
};
