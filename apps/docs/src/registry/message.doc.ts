import MessageActionFeedbackDemo from "@/demos/message/action-feedback";
import MessageAttachmentsDemo from "@/demos/message/attachments";
import MessageBasicDemo from "@/demos/message/basic";
import MessageGroupedDemo from "@/demos/message/grouped";
import MessageMetadataDemo from "@/demos/message/metadata";
import MessageReplyActionsDemo from "@/demos/message/reply-actions";
import MessageStatesDemo from "@/demos/message/states";
import MessageStreamingTypewriterDemo from "@/demos/message/streaming-typewriter";
import type { ComponentDoc } from "./registry.types";

export const MESSAGE_DOC: ComponentDoc = {
  slug: "message",
  name: "Message",
  description:
    "单回合对话复合组件，提供无框助手流式正文、打字机部件、已读回执、元信息头、多版本分支切换、原位编辑与异常重试。",
  category: "ai",
  registryName: "message",
  dependencies: ["class-variance-authority", "lucide-react", "clsx", "tailwind-merge"],
  createdAt: "2026-11-23",
  usage: `import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
} from "@/components/ui/message";

export function Example() {
  return (
    <Message from="assistant" model="Matt Pro 4">
      <MessageContent>你好！今天想构建什么组件？</MessageContent>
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
      Demo: MessageBasicDemo,
    },
    {
      slug: "states",
      name: "系统提示、生成停止与失败重试状态",
      description: "内置系统居中胶囊、流式光标、主动停止标签以及高对比错误重试横幅。",
      file: "message/states.tsx",
      Demo: MessageStatesDemo,
      directory: false,
    },
    {
      slug: "metadata",
      name: "极简左对齐流与头像元信息头",
      description: "通过 variant='flat' 与 author / model / avatar 构建紧凑无框侧栏会话。",
      file: "message/metadata.tsx",
      Demo: MessageMetadataDemo,
      directory: false,
    },
    {
      slug: "streaming-typewriter",
      name: "流式打字机正文",
      description:
        "MessageStreamingText 逐段打出分段到达的回复，前缀续写不打断节奏，完成后浮现复制与重新生成。",
      file: "message/streaming-typewriter.tsx",
      Demo: MessageStreamingTypewriterDemo,
      directory: false,
    },
    {
      slug: "reply-actions",
      name: "重新生成、复制与投票反馈",
      description:
        "重新生成在两份候选草稿间循环切换，复制翻转反馈，点赞点踩互斥 toggle，用户侧附已读回执。",
      file: "message/reply-actions.tsx",
      Demo: MessageReplyActionsDemo,
      directory: false,
    },
    {
      slug: "attachments",
      name: "气泡内图片与文档卡片",
      description: "消息体内嵌图片网格卡片与文档下载卡片，展示富媒体附件气泡的组合方式。",
      file: "message/attachments.tsx",
      Demo: MessageAttachmentsDemo,
      directory: false,
    },
    {
      slug: "grouped",
      name: "连续消息分组对齐",
      description: "同一发送者连续发言：首条携带头像姓名，后续行保留空槽对齐，组末展示已读回执。",
      file: "message/grouped.tsx",
      Demo: MessageGroupedDemo,
      directory: false,
    },
    {
      slug: "action-feedback",
      name: "完整操作条：反馈原因与朗读",
      description:
        "复制翻转为勾选，重新生成旋转并切换候选版本，点踩展开原因行，朗读切换为跳动词条；Esc 收起原因行并把焦点还给点踩按钮。",
      file: "message/action-feedback.tsx",
      Demo: MessageActionFeedbackDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "from / variant",
      type: '"user" | "assistant" | "system" / "default" | "compact" | "flat"',
      defaultValue: '— / "default"',
      description: "消息发送方角色与排版视觉风格（经典气泡、紧凑侧栏或全左对齐流）。",
    },
    {
      name: "status / errorMessage / onRetry",
      type: '"ready" | "streaming" | "stopped" | "error" / string / () => void',
      defaultValue: '"ready" / — / —',
      description: "当前回合的生成状态、异常说明与一键重试回调。",
    },
    {
      name: "author / model / timestamp / avatar",
      type: "string / string / string / ReactNode",
      defaultValue: "—",
      description: "可选头部元信息行，传入任意一项即自动渲染作者、等宽模型徽章与时间。",
    },
    {
      name: "MessageBranch / MessageBranchSelector",
      type: "Compound Components",
      defaultValue: "—",
      description: "管理并切换同一回合下的多个候选回复分支。",
    },
    {
      name: "MessageStreamingText",
      type: "{ text, charsPerTick?, interval?, onComplete? }",
      defaultValue: "charsPerTick 4 / interval 28ms",
      description:
        "打字机纯展示部件：逐段推进、前缀续写不重置、非前缀变化重置、prefers-reduced-motion 一次全量。",
    },
    {
      name: "MessageReceipt",
      type: "{ status, edited?, time? }",
      defaultValue: "—",
      description:
        "已读回执小字行：sending/sent/read 三态图标与文案，可叠加时间与「已编辑」标记，user 消息右对齐。",
    },
    {
      name: "MessageEditForm",
      type: "Compound Component",
      defaultValue: "—",
      description: "用户消息原位编辑表单，支持 Escape 取消与 Cmd/Ctrl+Enter 提交。",
    },
  ],
  accessibility: [
    "MessageStreamingText 遵循 prefers-reduced-motion：减弱动效偏好下跳过逐字动画一次性全量显示。",
    "MessageReceipt 的 sending/sent/read 状态以图标加文字双重编码，不依赖颜色单独传达语义。",
    "所有图标操作按钮强制要求传入中文 label 属性生成 aria-label，激活态暴露 aria-pressed。",
    "revealOnHover 模式下键盘 focus-within 同样立即显露操作栏，不阻断纯键盘用户。",
  ],
};
