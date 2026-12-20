import type { ComponentDoc } from "./registry.types";

export const MESSAGE_DOC: ComponentDoc = {
  slug: "message",
  name: "Message",
  description:
    "单回合对话复合组件，提供无框助手流式正文、打字机部件、已读回执、元信息头、多版本分支切换、原位编辑与异常重试。",
  category: "ai",
  registryName: "message",
  createdAt: "2026-11-23",
  usage: `import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
} from "@/components/ui/message";

export function Reply({ text, failed, retry }: { text: string; failed: boolean; retry: () => void }) {
  return (
    <Message
      from="assistant"
      model="Matt Pro 4"
      status={failed ? "error" : "ready"}
      onRetry={retry}
      labels={{ error: "Generation interrupted.", retry: "Retry" }}
    >
      <MessageContent>{text}</MessageContent>
      <MessageActions revealOnHover>
        <MessageAction label="复制回复" copyText={text}>
          复制
        </MessageAction>
      </MessageActions>
    </Message>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "无框对话回合、原位编辑与分支切换",
      description:
        "用户胶囊悬停可原位编辑重发，助手无框正文集成模型元信息、复制、赞踩反馈与 < 1/2 > 分支切换。",
      file: "message/basic.tsx",
    },
    {
      slug: "states",
      name: "系统提示、生成停止与失败重试状态",
      description: "内置系统居中胶囊、流式光标、主动停止标签以及高对比错误重试横幅。",
      file: "message/states.tsx",
      directory: false,
    },
    {
      slug: "metadata",
      name: "极简左对齐流与头像元信息头",
      description: "通过 variant='flat' 与 author / model / avatar 构建紧凑无框侧栏会话。",
      file: "message/metadata.tsx",
      directory: false,
    },
    {
      slug: "streaming-typewriter",
      name: "流式打字机正文",
      description:
        "MessageStreamingText 逐段打出分段到达的回复，前缀续写不打断节奏，完成后浮现复制与重新生成。",
      file: "message/streaming-typewriter.tsx",
      directory: false,
    },
    {
      slug: "reply-actions",
      name: "重新生成、复制与投票反馈",
      description:
        "重新生成在两份候选草稿间循环切换，复制翻转反馈，点赞点踩互斥 toggle，用户侧附已读回执。",
      file: "message/reply-actions.tsx",
      directory: false,
    },
    {
      slug: "attachments",
      name: "气泡内图片与文档卡片",
      description: "消息体内嵌图片网格卡片与文档下载卡片，展示富媒体附件气泡的组合方式。",
      file: "message/attachments.tsx",
      directory: false,
    },
    {
      slug: "grouped",
      name: "连续消息分组对齐",
      description: "同一发送者连续发言：首条携带头像姓名，后续行保留空槽对齐，组末展示已读回执。",
      file: "message/grouped.tsx",
      directory: false,
    },
    {
      slug: "action-feedback",
      name: "完整操作条：反馈原因与朗读",
      description:
        "复制翻转为勾选，重新生成旋转并切换候选版本，点踩展开原因行，朗读切换为跳动词条；Esc 收起原因行并把焦点还给点踩按钮。",
      file: "message/action-feedback.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "from",
      type: '"user" | "assistant" | "system"',
      defaultValue: "必填",
      description: "消息发送方角色。",
    },
    {
      name: "variant",
      type: '"default" | "compact" | "flat"',
      defaultValue: '"default"',
      description: "排版视觉风格：经典气泡、紧凑侧栏或全左对齐流。",
    },
    {
      name: "status",
      type: '"ready" | "streaming" | "stopped" | "error"',
      defaultValue: '"ready"',
      description: "当前回合的生成状态。",
    },
    {
      name: "errorMessage",
      type: "string",
      defaultValue: "labels.error",
      description: 'status="error" 时展示的异常说明。',
    },
    {
      name: "author",
      type: "string",
      defaultValue: "—",
      description: "头部作者名。",
    },
    {
      name: "model",
      type: "string",
      defaultValue: "—",
      description: "头部等宽模型徽章。",
    },
    {
      name: "timestamp",
      type: "string",
      defaultValue: "—",
      description: "头部时间文案。",
    },
    {
      name: "avatar",
      type: "ReactNode",
      defaultValue: "—",
      description: "头部头像。",
    },
    {
      name: "labels",
      type: "Partial<MessageLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：停止/错误/重试、复制反馈、编辑表单、分支切换与回执（receipt 可只覆盖其中一项）。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试时触发；未提供时不渲染重试按钮。",
    },
    {
      name: "MessageBranch",
      type: "{ branch?, defaultBranch?, onBranchChange? }",
      defaultValue: "defaultBranch 0",
      description: "多个候选回复分支的受控/非受控容器。",
    },
    {
      name: "MessageBranchSelector",
      type: "Compound Component",
      defaultValue: "—",
      description: "分支前后切换器，仅在多于一个分支时渲染。",
    },
    {
      name: "MessageStreamingText",
      type: "{ text, charsPerTick?, interval?, onComplete? }",
      defaultValue: "charsPerTick 4",
      description: "打字机纯展示部件：逐段推进、前缀续写不重置、prefers-reduced-motion 一次全量。",
    },
    {
      name: "MessageReceipt",
      type: "{ status, edited?, time? }",
      defaultValue: "—",
      description: "已读回执小字行：sending/sent/read 三态图标与文案。",
    },
    {
      name: "MessageEditForm",
      type: "{ defaultValue, onSave, onCancel }",
      defaultValue: "—",
      description: "用户消息原位编辑表单，Escape 取消、Cmd/Ctrl+Enter 提交，按钮文案取 labels。",
    },
  ],
  accessibility: [
    "MessageStreamingText 遵循 prefers-reduced-motion：减弱动效偏好下跳过逐字动画一次性全量显示。",
    "MessageReceipt 的 sending/sent/read 状态以图标加文字双重编码，不依赖颜色单独传达语义。",
    "所有图标操作按钮强制要求传入 label 属性生成 aria-label，激活态暴露 aria-pressed。",
    "错误横幅使用 role=alert 播报；全部内部文案可经 labels 本地化。",
    "revealOnHover 模式下键盘 focus-within 同样立即显露操作栏，不阻断纯键盘用户。",
  ],
};
