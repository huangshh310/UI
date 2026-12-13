import { ApprovalCardBasic } from "@/demos/approval-card/basic";
import { ApprovalCardDeploy } from "@/demos/approval-card/deploy";
import type { ComponentDoc } from "./registry.types";

export const APPROVAL_CARD_DOC: ComponentDoc = {
  slug: "approval-card",
  name: "Approval Card",
  category: "ai",
  registryName: "approval-card",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "智能体执行不可逆操作前请人确认。卡片包含风险徽章、自定义预览、键值详情与倒计时，批准或拒绝后收起为一行结果。",
  usage: `import { ApprovalCard } from "@/components/ui/approval-card";

export function SendApproval() {
  return (
    <ApprovalCard
      title="发送活动邮件"
      description="十月产品更新 · 通讯"
      risk="medium"
      details={[{ label: "主题", value: "十月有哪些新东西" }]}
      onApprove={({ always }) => send({ always })}
      onDeny={({ reason }) => cancel(reason)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "邮件发送审批",
      description: "聊天里的待确认邮件。勾选始终允许后批准，卡片收起为已批准行。",
      file: "approval-card/basic.tsx",
      Demo: ApprovalCardBasic,
    },
    {
      slug: "deploy",
      name: "带倒计时的部署审批",
      description: "高风险部署使用独立操作条与 20 秒倒计时，悬停或聚焦时暂停。",
      file: "approval-card/deploy.tsx",
      Demo: ApprovalCardDeploy,
      directory: false,
    },
  ],
  api: [
    {
      name: "title",
      type: "string",
      defaultValue: "必填",
      description: "待执行动作，同时作为分组名称。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "无",
      description: "标题下方一行背景说明，超出宽度时截断。",
    },
    {
      name: "risk",
      type: '"low" | "medium" | "high"',
      defaultValue: "无",
      description: "头部风险徽章，传入才显示。",
    },
    { name: "icon", type: "ReactNode", defaultValue: "盾牌", description: "头部 32 像素图标位。" },
    {
      name: "preview / children",
      type: "ReactNode",
      defaultValue: "无",
      description: "详情上方的自定义内容，例如收件人或变更摘要。",
    },
    {
      name: "details",
      type: "readonly ApprovalDetail[]",
      defaultValue: "无",
      description: "label、value 键值行。",
    },
    {
      name: "status / defaultStatus",
      type: '"pending" | "approved" | "denied"',
      defaultValue: "pending",
      description: "受控状态；重新设为 pending 会开始新的请求。",
    },
    {
      name: "onApprove",
      type: "({ always }) => void | Promise<void>",
      defaultValue: "无",
      description: "返回 Promise 时按钮显示加载并锁定卡片，失败保持待审批。",
    },
    {
      name: "onDeny",
      type: "({ reason }) => void",
      defaultValue: "无",
      description: "reason 为 user 或 timeout。拒绝、Escape 与倒计时归零都会触发。",
    },
    {
      name: "onEdit",
      type: "() => void",
      defaultValue: "无",
      description: "在拒绝按钮前增加编辑按钮。",
    },
    {
      name: "expiresIn / onExpire",
      type: "number / () => void",
      defaultValue: "无",
      description:
        "过期秒数；显示剩余时间，最后 10 秒转为警告色，归零时先触发 onExpire 再以 timeout 拒绝。",
    },
    {
      name: "allowAlways / alwaysLabel",
      type: "boolean / string",
      defaultValue: "true / 始终允许此操作",
      description: "是否显示始终允许复选框及其文案。",
    },
    {
      name: "approveLabel / denyLabel / editLabel",
      type: "string",
      defaultValue: "批准 / 拒绝 / 编辑",
      description: "三个按钮的文案。",
    },
    {
      name: "shortcuts",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示 ⌘↵ 与 Esc 提示。快捷键本身始终生效。",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "无",
      description: "卡片上方的小字标签，例如所在步骤。",
    },
    {
      name: "actions",
      type: '"card" | "tray"',
      defaultValue: "card",
      description: "操作区位于卡片内部，或独立放在卡片下方的浅色操作条。",
    },
  ],
  accessibility: [
    "分组由标题命名，倒计时通过 aria-describedby 提供完整文字说明，可见时钟对读屏器隐藏。",
    "批准与拒绝使用真实按钮并声明 aria-keyshortcuts；卡片内按 ⌘/Ctrl+Enter 批准、Esc 拒绝。",
    "提交中卡片为 aria-busy，按钮使用 aria-disabled 保持焦点；决策后焦点移到结果行。",
    "结果通过礼貌级 live region 播报；宽度不足 400 像素时按钮占满整行并隐藏快捷键提示。",
  ],
};
