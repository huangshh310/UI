import EmailDraftBasicDemo from "@/demos/email-draft/basic";
import type { ComponentDoc } from "./registry.types";

export const EMAIL_DRAFT_DOC: ComponentDoc = {
  slug: "email-draft",
  name: "Email Draft",
  description:
    "智能体起草、等待人工确认发送的邮件卡片：订阅摘要、循环切换的收件人、可移除附件、行内编辑正文与三档语气切换；发送后变形为绿色确认行，丢弃后可撤回。",
  category: "ai",
  registryName: "email-draft",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { EmailDraft } from "@/components/ui/email-draft";

export function Example() {
  return (
    <EmailDraft
      draft={{
        ref: "SUB-1182",
        company: "北风物流",
        amount: "$8,900",
        renewsIn: "5 天后续费",
        agent: "续费助手",
        to: [{ name: "Jonas Weber", email: "jonas@northwind.io" }],
        subject: "Growth 版订阅续费报价",
        body: "你的 Growth 版订阅将于 10 月 9 日续费……[查看报价]",
      }}
      tones={[
        { id: "friendly", label: "亲切", body: "你好 Jonas，提醒一下……" },
        { id: "short", label: "简洁", body: "订阅将于 10 月 9 日续费。" },
        { id: "formal", label: "正式", body: "尊敬的 Jonas：……" },
      ]}
      onSend={(draft) => console.log(draft)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "续费助手的订阅续费邮件",
      description:
        "顶部摘要区展示编号、金额与 amber 续费徽章；收件人点击循环切换，附件 hover 出现 × 可移除撤回，正文点击行内编辑，亲切/简洁/正式三档语气切换换文案；发送后变形为绿色确认行，丢弃后折叠为可撤回的一行。",
      file: "email-draft/basic.tsx",
      Demo: EmailDraftBasicDemo,
    },
  ],
  api: [
    {
      name: "draft",
      type: "EmailDraftData",
      defaultValue: "必填",
      description:
        "草稿内容，含 ref、company、amount、renewsIn、agent、to（候选收件人）、subject、body（支持 [文本] 链接语法）、attachments",
    },
    {
      name: "tones",
      type: "(string | EmailDraftTone)[]",
      defaultValue: '["亲切", "简洁", "正式"]',
      description: "可选语气；EmailDraftTone 可携带 body，切换时替换正文",
    },
    {
      name: "onSend",
      type: "(draft: EmailDraftData) => void",
      defaultValue: "—",
      description: "点击发送（或 ⌘/Ctrl + Enter）时触发，携带编辑后的正文与当前收件人",
    },
    { name: "onDiscard", type: "() => void", defaultValue: "—", description: "点击丢弃时触发" },
    {
      name: "onUndoDiscard",
      type: "() => void",
      defaultValue: "—",
      description: "从丢弃状态恢复时触发",
    },
    {
      name: "onToneChange",
      type: "(tone: string) => void",
      defaultValue: "—",
      description: "切换语气时触发（回传 tone 的 label）",
    },
    {
      name: "onRemoveAttachment",
      type: "(attachmentId: string) => void",
      defaultValue: "—",
      description: "移除附件时触发",
    },
    {
      name: "onRecipientChange",
      type: "(recipient: EmailDraftRecipient) => void",
      defaultValue: "—",
      description: "循环切换收件人时触发",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "收件人行是带当前姓名提示的原生 button；附件移除按钮有明确 aria-label，撤回以文本呈现。",
    "正文编辑使用带 aria-label 的 textarea，失焦自动保存；语气 pill 使用 aria-pressed 表达当前选项。",
    "发送确认行通过 role=status 即时播报；发送与丢弃均为原生 button，⌘/Ctrl + Enter 不取代可见按钮。",
    "收件人滑换与正文淡入动画遵循 prefers-reduced-motion。",
  ],
};
