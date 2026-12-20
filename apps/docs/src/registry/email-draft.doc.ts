import type { ComponentDoc } from "./registry.types";

export const EMAIL_DRAFT_DOC: ComponentDoc = {
  slug: "email-draft",
  name: "Email Draft",
  description:
    "智能体起草、等待人工确认发送的邮件卡片：订阅摘要、循环切换的收件人、可移除附件、行内编辑正文与三档语气切换；数据可经 adapter 转换并支持加载/空/错误状态，发送结果以 onSend 返回值为准，正文、语气、收件人与流程阶段均可受控。",
  category: "ai",
  registryName: "email-draft",
  createdAt: "2026-12-12",
  usage: `import { EmailDraft, type EmailDraftData } from "@/components/ui/email-draft";

// 业务接口返回的原始草稿结构，字段命名由你的后端决定
interface DraftResponse {
  id: string;
  subject: string;
  text: string;
  recipients: { name: string; address: string }[];
}

const toEmailDraft = (res: DraftResponse): EmailDraftData => ({
  ref: res.id,
  subject: res.subject,
  body: res.text,
  to: res.recipients.map((item) => ({ name: item.name, email: item.address })),
});

export function RenewalDraft({ response, isLoading, error, refetch, api }: {
  response?: DraftResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  api: { send: (draft: EmailDraftData) => Promise<void>; discard: () => void; recall: () => void };
}) {
  return (
    <EmailDraft
      data={response}
      adapter={toEmailDraft}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      tones={["亲切", "简洁", "正式"]}
      // 返回 Promise：兑现后进入已发送，拒绝则回到编辑
      onSend={(draft) => api.send(draft)}
      onUndoSend={api.recall}
      onDiscard={api.discard}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "续费助手的订阅续费邮件",
      description:
        "顶部摘要区展示编号、金额与续费徽章；收件人点击循环切换，附件可移除与恢复，正文点击行内编辑，亲切/简洁/正式三档语气切换换文案；onSend 返回 Promise，兑现后才变形为确认行，丢弃后折叠为可撤回的一行。",
      file: "email-draft/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动卡片的起草中骨架、空态与带重试的错误态。",
      file: "email-draft/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始草稿，adapter 转换为 EmailDraftData；同时演示受控正文与英文 labels。",
      file: "email-draft/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "EmailDraftData | TSource",
      defaultValue: "—",
      description:
        "草稿内容：to（候选收件人）、subject、body（支持 [文本] 语法），可选 ref、company、amount、renewsIn、agent、tone、attachments；缺省时进入空态",
    },
    {
      name: "adapter",
      type: "(source: TSource) => EmailDraftData",
      defaultValue: "—",
      description: "把自有接口数据转换为 EmailDraftData；提供时 data 可以是任意结构",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态",
    },
    {
      name: "tones",
      type: "(string | EmailDraftTone)[]",
      defaultValue: "[]",
      description: "可选语气；EmailDraftTone 可携带 body，切换时替换正文；为空时不渲染语气切换",
    },
    { name: "tone", type: "string", defaultValue: "—", description: "受控的当前语气 id" },
    {
      name: "defaultTone",
      type: "string",
      defaultValue: "匹配 data.tone，否则第一项",
      description: "非受控的初始语气 id",
    },
    { name: "body", type: "string", defaultValue: "—", description: "受控正文" },
    {
      name: "defaultBody",
      type: "string",
      defaultValue: "语气正文或 data.body",
      description: "非受控的初始正文",
    },
    { name: "recipient", type: "string", defaultValue: "—", description: "受控的当前收件人邮箱" },
    {
      name: "defaultRecipient",
      type: "string",
      defaultValue: "data.to[0].email",
      description: "非受控的初始收件人邮箱",
    },
    {
      name: "phase",
      type: '"draft" | "sending" | "sent" | "discarded"',
      defaultValue: "—",
      description: "受控的流程阶段",
    },
    {
      name: "defaultPhase",
      type: '"draft" | "sending" | "sent" | "discarded"',
      defaultValue: '"draft"',
      description: "非受控的初始阶段",
    },
    {
      name: "labels",
      type: "Partial<EmailDraftLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（主题、收件人、发送、丢弃、撤回、已发送、状态文案等）",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
    {
      name: "onSend",
      type: "(draft: EmailDraftData) => void | PromiseLike<unknown>",
      defaultValue: "—",
      description:
        "点击发送或 ⌘/Ctrl + Enter 时触发，携带编辑后的正文与当前收件人；返回 Promise 时兑现后才进入已发送、拒绝则回到编辑；未提供时不渲染发送按钮",
    },
    {
      name: "onUndoSend",
      type: "() => void",
      defaultValue: "—",
      description: "撤回已发送邮件；提供时确认行渲染撤回按钮",
    },
    {
      name: "onDiscard",
      type: "() => void",
      defaultValue: "—",
      description: "丢弃草稿；未提供时不渲染丢弃按钮",
    },
    {
      name: "onUndoDiscard",
      type: "() => void",
      defaultValue: "—",
      description: "恢复已丢弃的草稿；提供时折叠条渲染撤回按钮",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮",
    },
    {
      name: "onToneChange",
      type: "(toneId: string) => void",
      defaultValue: "—",
      description: "切换语气时触发，回传语气 id",
    },
    {
      name: "onBodyChange",
      type: "(body: string) => void",
      defaultValue: "—",
      description: "编辑正文或切换语气替换正文时触发",
    },
    {
      name: "onRecipientChange",
      type: "(recipient: EmailDraftRecipient) => void",
      defaultValue: "—",
      description: "循环切换收件人时触发",
    },
    {
      name: "onPhaseChange",
      type: "(phase: EmailDraftPhase) => void",
      defaultValue: "—",
      description: "流程阶段变化时触发",
    },
    {
      name: "onRemoveAttachment",
      type: "(attachmentId: string) => void",
      defaultValue: "—",
      description: "移除附件；未提供时附件不显示移除按钮",
    },
    {
      name: "onRestoreAttachment",
      type: "(attachmentId: string) => void",
      defaultValue: "—",
      description: "恢复已移除的附件；提供时移除提示渲染撤回按钮",
    },
  ],
  accessibility: [
    "收件人行是带当前姓名提示的原生 button；附件移除按钮有明确 aria-label，撤回以文本呈现。",
    "正文编辑使用带 aria-label 的 textarea，失焦自动保存；语气 pill 使用 aria-pressed 表达当前选项。",
    "发送确认行通过 role=status 即时播报；发送中按钮标记 aria-busy；⌘/Ctrl + Enter 只作用于当前卡片且不取代可见按钮。",
    "加载态标记 aria-busy，错误态以 role=alert 播报并提供重试。",
    "收件人滑换与正文淡入动画遵循 prefers-reduced-motion。",
  ],
};
