// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * EmailDraft：智能体起草、等待人工确认发送的邮件卡片。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染摘要、收件人切换、附件、行内正文编辑与语气切换；发送、丢弃、撤回与附件移除
 * 只在提供对应回调时渲染入口，发送结果以 onSend 的返回值为准（Promise 兑现后才进入已发送）。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Paperclip, Pencil, RotateCcw, Send, Undo2, X } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const emailDraftVariants = cva("w-full font-sans text-foreground");

export const EMAIL_DRAFT_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const EMAIL_TONE_ACTIVE_CLASS = "border-transparent bg-foreground text-background shadow-sm";
export const EMAIL_TONE_IDLE_CLASS =
  "border-transparent bg-transparent text-muted-foreground hover:bg-foreground/6 hover:text-foreground";

/**
 * 收件人切换与正文换档的动画关键帧。
 * 全局唯一类名前缀 ed-；prefers-reduced-motion 下降级为无动画。
 */
export const EMAIL_DRAFT_KEYFRAMES = `
@keyframes ed-slide-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes ed-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
.ed-slide-in { animation: ed-slide-in 240ms ease-out both; }
.ed-fade-in { animation: ed-fade-in 260ms ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .ed-slide-in, .ed-fade-in { animation: none; }
}
`;
/** 收件人 */
export interface EmailDraftRecipient {
  /** 显示名称 */
  name: string;
  /** 邮箱地址 */
  email: string;
}

/** 附件 */
export interface EmailDraftAttachment {
  /** 稳定标识 */
  id: string;
  /** 文件名 */
  name: string;
  /** 大小文案，例如「248 KB」 */
  size?: string;
}

/** 语气档位：携带该语气下的正文文案 */
export interface EmailDraftTone {
  /** 稳定标识 */
  id: string;
  /** pill 按钮文案 */
  label: string;
  /** 切换到该语气时替换正文的文案；省略时保留当前正文 */
  body?: string;
}

/** 邮件内容 */
export interface EmailDraftData {
  /** 订阅编号，例如「SUB-1182」；提供时渲染顶部摘要区 */
  ref?: string;
  /** 公司或订阅名称 */
  company?: string;
  /** 金额文案，例如「$8,900」 */
  amount?: string;
  /** 续费倒计时文案，例如「5 天后续费」；渲染为 amber 徽章 */
  renewsIn?: string;
  /** 发起智能体名称，例如「续费助手」 */
  agent?: string;
  /** 候选收件人列表，点击收件人行循环切换 */
  to: EmailDraftRecipient[];
  /** 主题 */
  subject: string;
  /** 正文；支持 [文本] 语法渲染为下划线文本 */
  body: string;
  /** 当前语气，例如「简洁」 */
  tone?: string;
  /** 附件 */
  attachments?: EmailDraftAttachment[];
}

/** 草稿流程阶段：编辑中、发送中（onSend 返回的 Promise 未结束）、已发送、已丢弃 */
export type EmailDraftPhase = "draft" | "sending" | "sent" | "discarded";

/** onSend 的返回值：返回 Promise 时组件进入发送中，兑现后进入已发送，拒绝则回到编辑 */
export type EmailDraftSendResult = void | PromiseLike<unknown>;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface EmailDraftLabels extends DataStateLabels {
  /** 卡片区域的可访问名称 */
  region: string;
  /** 主题行 */
  subject: (subject: string) => string;
  /** 收件人行标签 */
  recipient: string;
  /** 移除附件按钮的可访问名称 */
  removeAttachment: (name: string) => string;
  /** 附件移除后的提示前缀 */
  attachmentRemoved: string;
  /** 撤回按钮 */
  undo: string;
  /** 语气分组的可访问名称 */
  toneGroup: string;
  /** 页脚就绪状态 */
  pending: string;
  /** 丢弃按钮 */
  discard: string;
  /** 发送按钮 */
  send: string;
  /** 发送中按钮文字 */
  sending: string;
  /** 发送快捷键提示 */
  sendShortcut: string;
  /** 发送成功提示 */
  sent: (recipientName?: string) => string;
  /** 丢弃后的折叠条文案 */
  discarded: string;
  /** 正文编辑框的可访问名称 */
  body: string;
}

export interface EmailDraftBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 可选语气列表；支持纯文案数组或携带正文的 EmailDraftTone 数组；为空时不渲染语气切换 */
  tones?: (string | EmailDraftTone)[];
  /** 受控的当前语气 id（纯文案语气的 id 即文案本身） */
  tone?: string;
  /** 非受控的初始语气 id；缺省时匹配 data.tone，否则取第一项 */
  defaultTone?: string;
  /** 切换语气时触发，回传语气 id */
  onToneChange?: (toneId: string) => void;
  /** 受控正文 */
  body?: string;
  /** 非受控的初始正文；缺省时取当前语气自带正文或 data.body */
  defaultBody?: string;
  /** 编辑正文或切换语气替换正文时触发 */
  onBodyChange?: (body: string) => void;
  /** 受控的当前收件人邮箱 */
  recipient?: string;
  /** 非受控的初始收件人邮箱；缺省取 data.to[0] */
  defaultRecipient?: string;
  /** 切换收件人时触发 */
  onRecipientChange?: (recipient: EmailDraftRecipient) => void;
  /** 受控的流程阶段 */
  phase?: EmailDraftPhase;
  /** 非受控的初始阶段，默认 "draft" */
  defaultPhase?: EmailDraftPhase;
  /** 流程阶段变化时触发 */
  onPhaseChange?: (phase: EmailDraftPhase) => void;
  /** 发送：携带当前编辑后的内容；提供时才渲染发送按钮与 ⌘/Ctrl + Enter 快捷键 */
  onSend?: (draft: EmailDraftData) => EmailDraftSendResult;
  /** 撤回已发送：提供时已发送提示条渲染撤回按钮 */
  onUndoSend?: () => void;
  /** 丢弃：提供时才渲染丢弃按钮 */
  onDiscard?: () => void;
  /** 恢复已丢弃的草稿：提供时丢弃提示条渲染撤回按钮 */
  onUndoDiscard?: () => void;
  /** 移除附件：提供时附件 chip 渲染移除按钮 */
  onRemoveAttachment?: (attachmentId: string) => void;
  /** 恢复已移除的附件：提供时移除提示渲染撤回按钮 */
  onRestoreAttachment?: (attachmentId: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<EmailDraftLabels>;
}

export type EmailDraftProps<TSource = EmailDraftData> = EmailDraftBaseProps &
  DataSourceProps<EmailDraftData, TSource>;
/** 将正文中的 [文本] 片段渲染为下划线文本；草稿预览不可跳转，编辑态会还原为纯文本语法 */
const renderBodyText = (text: string): ReactNode => {
  const parts = text.split(/(\[[^\]]+\])/g);
  if (parts.length === 1) return text;
  return parts.map((part, index) => {
    const match = /^\[([^\]]+)\]$/.exec(part);
    if (!match) return <span key={index}>{part}</span>;
    return (
      <span
        key={index}
        className="font-medium text-foreground underline decoration-foreground/60 underline-offset-2"
      >
        {match[1]}
      </span>
    );
  });
};

const BodyEditor = ({
  body,
  label,
  onChange,
  onBlur,
}: {
  body: string;
  label: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) => {
  const bodyId = useId();
  return (
    <div className="px-4 py-3">
      <textarea
        id={bodyId}
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户点击正文或编辑按钮进入编辑，焦点应直接进入
        autoFocus
        value={body}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        rows={Math.min(10, Math.max(4, body.split("\n").length + 1))}
        className={cn(
          "w-full resize-y rounded-xl border border-solid border-transparent bg-card shadow-xs px-3 py-2 text-[13px] leading-relaxed text-foreground dark:border-white/12 dark:bg-white/[0.03]",
          EMAIL_DRAFT_FOCUS_RING,
        )}
      />
    </div>
  );
};

const BodyPreview = ({
  body,
  toneId,
  onStartEditing,
}: {
  body: string;
  toneId: string | undefined;
  onStartEditing: () => void;
}) => (
  <div className="px-4 py-3">
    <button
      type="button"
      onClick={onStartEditing}
      className={cn(
        "block w-full cursor-text rounded-lg border-0 bg-transparent px-1 py-0.5 text-left transition-colors hover:bg-accent/50",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
      )}
    >
      <span key={`${toneId ?? ""}:${body.length}`} className="ed-fade-in block">
        {body
          .split("\n")
          .filter((line) => line.trim().length > 0)
          .map((line, index) => (
            <span key={index} className="block text-[13px] leading-relaxed text-foreground/90">
              {renderBodyText(line)}
            </span>
          ))}
      </span>
    </button>
  </div>
);

/** 正文区：点击行内编辑，失焦保存；切换语气时正文淡入换新文案 */
const BodySection = ({
  body,
  editing,
  toneId,
  label,
  onStartEditing,
  onChange,
  onBlur,
}: {
  body: string;
  editing: boolean;
  toneId: string | undefined;
  label: string;
  onStartEditing: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
}) => {
  if (editing) {
    return <BodyEditor body={body} label={label} onChange={onChange} onBlur={onBlur} />;
  }
  return <BodyPreview body={body} toneId={toneId} onStartEditing={onStartEditing} />;
};
export const DEFAULT_EMAIL_DRAFT_LABELS: EmailDraftLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无草稿",
  region: "邮件草稿",
  subject: (subject) => `主题：${subject}`,
  recipient: "收件人",
  removeAttachment: (name) => `移除附件 ${name}`,
  attachmentRemoved: "已移除附件",
  undo: "撤回",
  toneGroup: "语气",
  pending: "待审核",
  discard: "丢弃",
  send: "发送邮件",
  sending: "发送中…",
  sendShortcut: "⌘ Enter",
  sent: (recipientName) => (recipientName ? `已发送给 ${recipientName}` : "已发送邮件"),
  discarded: "草稿已丢弃",
  body: "邮件正文",
};

const normalizeTones = (tones: (string | EmailDraftTone)[]): EmailDraftTone[] =>
  tones.map((tone) => (typeof tone === "string" ? { id: tone, label: tone } : tone));

/** 初始语气：data.tone 匹配 id 或 label，否则取第一项 */
const resolveInitialTone = (
  toneList: EmailDraftTone[],
  draftTone: string | undefined,
): EmailDraftTone | undefined =>
  toneList.find((tone) => tone.id === draftTone || tone.label === draftTone) ?? toneList[0];

/** 当前收件人：按邮箱匹配，找不到时回退到第一位 */
const resolveRecipient = (
  to: EmailDraftRecipient[],
  email: string | undefined,
): EmailDraftRecipient | undefined => to.find((item) => item.email === email) ?? to[0];

const isPromiseLike = (value: EmailDraftSendResult): value is PromiseLike<unknown> =>
  typeof value === "object" && value !== null && typeof value.then === "function";

/** 发送负载：当前正文与语气、选中的收件人、剔除已移除的附件 */
const buildSendPayload = (
  draft: EmailDraftData,
  body: string,
  tone: EmailDraftTone | undefined,
  recipient: EmailDraftRecipient | undefined,
  removedAttachments: string[],
): EmailDraftData => ({
  ...draft,
  body,
  tone: tone?.label ?? draft.tone,
  to: recipient ? [recipient] : [],
  attachments: draft.attachments?.filter((file) => !removedAttachments.includes(file.id)),
});
const PixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3 motion-safe:animate-pulse", className)}
  >
    <path
      fill="currentColor"
      d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0Z"
      fillRule="evenodd"
    />
  </svg>
);

const DraftShell = ({ className, children, ...props }: React.ComponentProps<"article">) => (
  <article data-slot="email-draft" className={cn(emailDraftVariants(), className)} {...props}>
    <style>{EMAIL_DRAFT_KEYFRAMES}</style>
    {children}
  </article>
);

/** 订阅摘要区：编号 + 警示色续费徽章 + 金额，下方公司名 */
const DraftSummary = ({ draft }: { draft: EmailDraftData }) => {
  if (!draft.ref && !draft.company && !draft.amount) return null;
  return (
    <header
      data-slot="email-draft-summary"
      className="flex items-start justify-between gap-3 border-b border-solid border-border/60 px-4 pt-3.5 pb-3 dark:border-white/8"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-foreground tabular-nums">
            {draft.ref}
          </span>
          {draft.renewsIn && (
            <span className="inline-flex items-center rounded-md bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-foreground tabular-nums">
              {draft.renewsIn}
            </span>
          )}
        </div>
        {draft.company && (
          <p className="m-0 mt-0.5 text-xs text-muted-foreground">{draft.company}</p>
        )}
      </div>
      <div className="flex shrink-0 items-start gap-1.5">
        {draft.amount && (
          <span className="text-sm font-semibold text-foreground tabular-nums">{draft.amount}</span>
        )}
        <PixelSparkle className="mt-1 text-info" />
      </div>
    </header>
  );
};

/** 语气切换行：三档 pill + 右侧铅笔编辑按钮 */
const ToneRow = ({
  tones,
  activeToneId,
  editing,
  onToneChange,
  onToggleEditing,
  label,
}: {
  tones: EmailDraftTone[];
  activeToneId: string | undefined;
  editing: boolean;
  onToneChange: (toneId: string) => void;
  onToggleEditing: () => void;
  label: string;
}) => (
  <div
    data-slot="email-draft-tones"
    className="flex items-center justify-between gap-2 px-4 pb-2.5"
  >
    {tones.length > 0 ? (
      <ToneGroup
        tones={tones}
        activeToneId={activeToneId}
        onToneChange={onToneChange}
        label={label}
      />
    ) : (
      <span />
    )}
    <ToneEditButton editing={editing} onToggle={onToggleEditing} />
  </div>
);

const ToneGroup = ({
  tones,
  activeToneId,
  onToneChange,
  label,
}: {
  tones: EmailDraftTone[];
  activeToneId: string | undefined;
  onToneChange: (toneId: string) => void;
  label: string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 语气档位组；fieldset 会引入错误的表单语义
    role="group"
    aria-label={label}
    className="inline-flex items-center gap-0.5 rounded-full bg-muted/80 p-0.5 dark:bg-white/[0.05]"
  >
    {tones.map((tone) => (
      <button
        key={tone.id}
        type="button"
        aria-pressed={tone.id === activeToneId}
        onClick={() => onToneChange(tone.id)}
        className={cn(
          "inline-flex h-6 cursor-pointer items-center rounded-full border border-solid px-2.5 text-[11px] font-medium transition-colors",
          tone.id === activeToneId ? EMAIL_TONE_ACTIVE_CLASS : EMAIL_TONE_IDLE_CLASS,
          EMAIL_DRAFT_FOCUS_RING,
        )}
      >
        {tone.label}
      </button>
    ))}
  </div>
);

/** 铅笔编辑切换按钮：对读屏隐藏（aria-hidden），编辑态切换铅笔与对勾图标 */
const ToneEditButton = ({ editing, onToggle }: { editing: boolean; onToggle: () => void }) => (
  <button
    type="button"
    aria-hidden="true"
    tabIndex={-1}
    onClick={onToggle}
    className={cn(
      "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    )}
  >
    {editing ? (
      <Check aria-hidden="true" className="size-3.5" />
    ) : (
      <Pencil aria-hidden="true" className="size-3.5" />
    )}
  </button>
);

const SECONDARY_BUTTON =
  "inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

const SendButton = ({
  phase,
  canSend,
  onSend,
  labels,
}: {
  phase: EmailDraftPhase;
  canSend: boolean;
  onSend: () => void;
  labels: EmailDraftLabels;
}) => (
  <>
    <kbd className="hidden items-center gap-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
      {labels.sendShortcut}
    </kbd>
    <button
      type="button"
      data-slot="email-draft-send"
      disabled={!canSend}
      aria-busy={phase === "sending" || undefined}
      onClick={onSend}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-foreground px-3.5 text-xs font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-40",
        EMAIL_DRAFT_FOCUS_RING,
      )}
    >
      <Send aria-hidden="true" className="size-3.5" />
      {phase === "sending" ? labels.sending : labels.send}
    </button>
  </>
);

/** 底部行：发起者与就绪状态 + 丢弃 / 发送 / ⌘ Enter；未提供回调的动作不渲染 */
const DraftFooter = ({
  agent,
  phase,
  canSend,
  onDiscard,
  onSend,
  labels,
}: {
  agent?: string;
  phase: EmailDraftPhase;
  canSend: boolean;
  onDiscard?: () => void;
  onSend?: () => void;
  labels: EmailDraftLabels;
}) => (
  <footer
    data-slot="email-draft-footer"
    className="flex items-center justify-between gap-3 border-t border-solid border-border/60 px-4 py-2.5 dark:border-white/8"
  >
    <p className="m-0 flex min-w-0 items-center gap-2 text-[11px]">
      {agent && <span className="truncate font-medium text-muted-foreground">{agent}</span>}
      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-success">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
        {labels.pending}
      </span>
    </p>
    <div className="flex shrink-0 items-center gap-2">
      {onDiscard && (
        <button
          type="button"
          disabled={phase === "sending"}
          onClick={onDiscard}
          className={cn(SECONDARY_BUTTON, EMAIL_DRAFT_FOCUS_RING, "disabled:opacity-40")}
        >
          {labels.discard}
        </button>
      )}
      {onSend && <SendButton phase={phase} canSend={canSend} onSend={onSend} labels={labels} />}
    </div>
  </footer>
);
const UndoButton = ({
  label,
  onUndo,
  className,
}: {
  label: string;
  onUndo: () => void;
  className: string;
}) => (
  <button
    type="button"
    onClick={onUndo}
    className={cn(
      "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium transition-colors",
      "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      className,
    )}
  >
    <Undo2 aria-hidden="true" className="size-3" />
    {label}
  </button>
);

/** 发送后的确认行 */
const SentReceipt = ({
  recipientName,
  onUndo,
  labels,
}: {
  recipientName?: string;
  onUndo?: () => void;
  labels: EmailDraftLabels;
}) => (
  <div className="rounded-2xl border border-solid border-border/75 bg-card p-2 shadow-sm dark:border-white/10">
    <output
      data-slot="email-draft-sent"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-success/25 bg-success/8 px-3.5 py-2.5"
    >
      <span className="inline-flex items-center gap-2 text-xs font-medium text-success">
        <span
          aria-hidden="true"
          className="inline-flex size-5 items-center justify-center rounded-full bg-success/16"
        >
          <Check className="size-3" />
        </span>
        {labels.sent(recipientName)}
      </span>
      {onUndo && (
        <UndoButton
          label={labels.undo}
          onUndo={onUndo}
          className="text-success hover:bg-success/12"
        />
      )}
    </output>
  </div>
);

/** 丢弃后的折叠条 */
const DiscardedBar = ({ onUndo, labels }: { onUndo?: () => void; labels: EmailDraftLabels }) => (
  <div
    data-slot="email-draft-discarded"
    className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border/80 bg-muted/40 px-3.5 py-2 dark:border-white/12 dark:bg-white/[0.02]"
  >
    <p className="m-0 text-xs text-muted-foreground">{labels.discarded}</p>
    {onUndo && (
      <UndoButton
        label={labels.undo}
        onUndo={onUndo}
        className="text-muted-foreground hover:bg-accent hover:text-foreground"
      />
    )}
  </div>
);
const AttachmentChip = ({
  file,
  onRemove,
  labels,
}: {
  file: EmailDraftAttachment;
  onRemove?: (attachmentId: string) => void;
  labels: EmailDraftLabels;
}) => (
  <span
    data-slot="email-draft-attachment"
    className="group inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-[11px] font-medium text-muted-foreground"
  >
    <Paperclip aria-hidden="true" className="size-3" />
    <span className="max-w-36 truncate">{file.name}</span>
    {file.size && <span className="font-mono tabular-nums">{file.size}</span>}
    {onRemove && (
      <button
        type="button"
        aria-label={labels.removeAttachment(file.name)}
        onClick={() => onRemove(file.id)}
        className={cn(
          "inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground/70 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-foreground/10 hover:text-foreground focus-visible:opacity-100",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <X aria-hidden="true" className="size-2.5" />
      </button>
    )}
  </span>
);

const RecipientButton = ({
  recipient,
  recipientCount,
  onCycle,
}: {
  recipient: EmailDraftRecipient;
  recipientCount: number;
  onCycle: () => void;
}) => (
  <button
    type="button"
    onClick={onCycle}
    disabled={recipientCount < 2}
    className={cn(
      "inline-flex min-w-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1 py-0.5 text-left transition-colors enabled:hover:bg-accent",
      "disabled:cursor-default",
      EMAIL_DRAFT_FOCUS_RING,
    )}
  >
    <span key={recipient.email} className="ed-slide-in inline-flex min-w-0 items-baseline gap-1.5">
      <span className="truncate text-xs font-semibold text-foreground">{recipient.name}</span>
      <span className="truncate text-xs text-muted-foreground">{recipient.email}</span>
    </span>
    {recipientCount > 1 && (
      <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
    )}
  </button>
);

const RemovedLine = ({
  name,
  onUndo,
  labels,
}: {
  name: string;
  onUndo?: () => void;
  labels: EmailDraftLabels;
}) => (
  <div className="flex items-center gap-2 px-4 pb-2 text-[11px] text-muted-foreground">
    <span className="w-9 shrink-0" aria-hidden="true" />
    <span>
      {labels.attachmentRemoved} <span className="font-medium text-foreground">{name}</span>
    </span>
    {onUndo && (
      <button
        type="button"
        onClick={onUndo}
        className={cn(
          "inline-flex h-5 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <RotateCcw aria-hidden="true" className="size-2.5" />
        {labels.undo}
      </button>
    )}
  </div>
);

interface RecipientRowProps {
  recipient?: EmailDraftRecipient;
  recipientCount: number;
  attachments: EmailDraftAttachment[];
  removedAttachments: string[];
  onCycle: () => void;
  onRemoveAttachment?: (attachmentId: string) => void;
  onRestoreAttachment?: (attachmentId: string) => void;
  labels: EmailDraftLabels;
}

/** 收件人行：点击循环切换候选收件人，文本滑换动画；右侧为附件 chip */
const RecipientRow = ({
  recipient,
  recipientCount,
  attachments,
  removedAttachments,
  onCycle,
  onRemoveAttachment,
  onRestoreAttachment,
  labels,
}: RecipientRowProps) => {
  const visible = attachments.filter((file) => !removedAttachments.includes(file.id));
  const removed = attachments.filter((file) => removedAttachments.includes(file.id));
  const lastRemoved = removed[removed.length - 1];
  return (
    <div
      data-slot="email-draft-recipients"
      className="border-b border-solid border-border/60 dark:border-white/8"
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <span className="w-9 shrink-0 text-xs text-muted-foreground">{labels.recipient}</span>
        {recipient && (
          <RecipientButton
            recipient={recipient}
            recipientCount={recipientCount}
            onCycle={onCycle}
          />
        )}
        <span className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {visible.map((file) => (
            <AttachmentChip
              key={file.id}
              file={file}
              onRemove={onRemoveAttachment}
              labels={labels}
            />
          ))}
        </span>
      </div>
      {lastRemoved && (
        <RemovedLine
          name={lastRemoved.name}
          onUndo={onRestoreAttachment && (() => onRestoreAttachment(lastRemoved.id))}
          labels={labels}
        />
      )}
    </div>
  );
};
/** 受控/非受控通用状态：controlled 为 undefined 时走内部状态，内部状态未设置时取 fallback */
const useControllable = <T,>(
  controlled: T | undefined,
  initial: T | undefined,
  onChange?: (next: T) => void,
): [T | undefined, (next: T) => void] => {
  const [inner, setInner] = useState(initial);
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled ?? inner, set];
};

/** useEmailDraft 返回给卡片渲染层的状态与动作集合 */
interface EmailDraftState {
  body: string;
  setBody: (body: string) => void;
  toneList: EmailDraftTone[];
  activeTone: EmailDraftTone | undefined;
  recipient: EmailDraftRecipient | undefined;
  editing: boolean;
  setEditing: (editing: boolean | ((prev: boolean) => boolean)) => void;
  removedAttachments: string[];
  phase: EmailDraftPhase;
  canSend: boolean;
  changeTone: (nextId: string) => void;
  cycleRecipient: () => void;
  removeAttachment: (attachmentId: string) => void;
  restoreAttachment: (attachmentId: string) => void;
  send: () => void;
  discard: () => void;
  undoDiscard: () => void;
  undoSend: () => void;
}

type Options = EmailDraftBaseProps & { draft: EmailDraftData | undefined };

/** 正文与语气：换档时若档位自带文案则替换正文 */
const useToneAndBody = (props: Options) => {
  const toneList = normalizeTones(props.tones ?? []);
  const [toneId, setToneId] = useControllable(props.tone, props.defaultTone, props.onToneChange);
  const [bodyValue, setBody] = useControllable(props.body, props.defaultBody, props.onBodyChange);
  const activeTone =
    toneList.find((tone) => tone.id === toneId) ?? resolveInitialTone(toneList, props.draft?.tone);
  const body = bodyValue ?? activeTone?.body ?? props.draft?.body ?? "";

  const changeTone = (nextId: string) => {
    const next = toneList.find((tone) => tone.id === nextId);
    if (!next || next.id === activeTone?.id) return;
    setToneId(next.id);
    if (next.body !== undefined) setBody(next.body);
    else if (bodyValue === undefined) setBody(body);
  };

  return { toneList, activeTone, body, setBody, changeTone };
};

/** 收件人循环：不少于两个候选时才允许切换 */
const useRecipientCycle = (props: Options) => {
  const [email, setEmail] = useControllable(props.recipient, props.defaultRecipient);
  const to = props.draft?.to ?? [];
  const recipient = resolveRecipient(to, email);

  const cycleRecipient = () => {
    if (to.length < 2 || !recipient) return;
    const next = to[(to.indexOf(recipient) + 1) % to.length];
    if (!next) return;
    setEmail(next.email);
    props.onRecipientChange?.(next);
  };

  return { recipient, cycleRecipient };
};

/** 附件移除：维护被移除 id 列表，恢复时移出列表 */
const useAttachmentRemoval = (props: Options) => {
  const [removedAttachments, setRemoved] = useState<string[]>([]);
  const removeAttachment = (attachmentId: string) => {
    if (!props.onRemoveAttachment) return;
    setRemoved((prev) => (prev.includes(attachmentId) ? prev : [...prev, attachmentId]));
    props.onRemoveAttachment(attachmentId);
  };
  const restoreAttachment = (attachmentId: string) => {
    if (!props.onRestoreAttachment) return;
    setRemoved((prev) => prev.filter((id) => id !== attachmentId));
    props.onRestoreAttachment(attachmentId);
  };
  return { removedAttachments, removeAttachment, restoreAttachment };
};

/** 流程阶段：发送以 onSend 的返回值决定结果，丢弃与撤回只在有回调时生效 */
const usePhaseActions = (props: Options, sendPayload: () => EmailDraftData | undefined) => {
  const [phaseValue, setPhase] = useControllable(
    props.phase,
    props.defaultPhase,
    props.onPhaseChange,
  );
  const phase = phaseValue ?? "draft";

  const send = () => {
    const payload = sendPayload();
    if (!payload || !props.onSend || phase !== "draft") return;
    const result = props.onSend(payload);
    if (!isPromiseLike(result)) return setPhase("sent");
    setPhase("sending");
    result.then(
      () => setPhase("sent"),
      () => setPhase("draft"),
    );
  };
  const runThen = (callback: (() => void) | undefined, next: EmailDraftPhase) => () => {
    if (!callback) return;
    setPhase(next);
    callback();
  };

  return {
    phase,
    send,
    discard: runThen(props.onDiscard, "discarded"),
    undoDiscard: runThen(props.onUndoDiscard, "draft"),
    undoSend: runThen(props.onUndoSend, "draft"),
  };
};

const useEmailDraft = (props: Options): EmailDraftState => {
  const { toneList, activeTone, body, setBody, changeTone } = useToneAndBody(props);
  const { recipient, cycleRecipient } = useRecipientCycle(props);
  const { removedAttachments, removeAttachment, restoreAttachment } = useAttachmentRemoval(props);
  const [editing, setEditing] = useState(false);
  const draft = props.draft;
  const ready = Boolean(draft && recipient && body.trim().length > 0);
  const actions = usePhaseActions(props, () =>
    ready && draft
      ? buildSendPayload(draft, body, activeTone, recipient, removedAttachments)
      : undefined,
  );

  return {
    body,
    setBody,
    toneList,
    activeTone,
    recipient,
    editing,
    setEditing,
    removedAttachments,
    canSend: ready && actions.phase === "draft",
    changeTone,
    cycleRecipient,
    removeAttachment,
    restoreAttachment,
    ...actions,
  };
};
interface CardProps {
  draft: EmailDraftData;
  state: EmailDraftState;
  props: EmailDraftBaseProps;
  labels: EmailDraftLabels;
}

const SubjectLine = ({ subject, labels }: { subject: string; labels: EmailDraftLabels }) => (
  <p
    data-slot="email-draft-subject"
    className="m-0 border-b border-solid border-border/60 px-4 pt-2.5 text-xs font-medium text-muted-foreground dark:border-white/8"
  >
    {labels.subject(subject)}
  </p>
);

const DraftCard = ({ draft, state, props, labels }: CardProps) => (
  <div
    data-slot="email-draft-card"
    className={cn(
      "overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm transition-opacity duration-(--ui-duration-slow) motion-reduce:transition-none dark:border-white/10",
      state.phase === "discarded" && "opacity-40",
    )}
  >
    <DraftSummary draft={draft} />
    <RecipientRow
      recipient={state.recipient}
      recipientCount={draft.to.length}
      attachments={draft.attachments ?? []}
      removedAttachments={state.removedAttachments}
      onCycle={state.cycleRecipient}
      onRemoveAttachment={props.onRemoveAttachment && state.removeAttachment}
      onRestoreAttachment={props.onRestoreAttachment && state.restoreAttachment}
      labels={labels}
    />
    {draft.subject.trim().length > 0 && <SubjectLine subject={draft.subject} labels={labels} />}
    <BodySection
      body={state.body}
      editing={state.editing}
      toneId={state.activeTone?.id}
      label={labels.body}
      onStartEditing={() => state.setEditing(true)}
      onChange={state.setBody}
      onBlur={() => state.setEditing(false)}
    />
    <ToneRow
      tones={state.toneList}
      activeToneId={state.activeTone?.id}
      editing={state.editing}
      onToneChange={state.changeTone}
      onToggleEditing={() => state.setEditing((prev) => !prev)}
      label={labels.toneGroup}
    />
    <DraftFooter
      agent={draft.agent}
      phase={state.phase}
      canSend={state.canSend}
      onDiscard={props.onDiscard && state.discard}
      onSend={props.onSend && state.send}
      labels={labels}
    />
  </div>
);

const CollapseWrap = ({ collapsed, children }: { collapsed: boolean; children: ReactNode }) => (
  <div
    className="grid transition-[grid-template-rows,opacity] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
    style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
  >
    <div className="min-h-0 overflow-hidden" inert={collapsed} aria-hidden={collapsed}>
      {children}
    </div>
  </div>
);

const DraftContent = ({ draft, state, props, labels }: CardProps) => {
  if (state.phase === "sent") {
    return (
      <SentReceipt
        recipientName={state.recipient?.name}
        onUndo={props.onUndoSend && state.undoSend}
        labels={labels}
      />
    );
  }
  const discarded = state.phase === "discarded";
  return (
    <>
      <CollapseWrap collapsed={discarded}>
        <DraftCard draft={draft} state={state} props={props} labels={labels} />
      </CollapseWrap>
      {discarded && (
        <DiscardedBar onUndo={props.onUndoDiscard && state.undoDiscard} labels={labels} />
      )}
    </>
  );
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: EmailDraftProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    tones: _tones,
    tone: _tone,
    defaultTone: _defaultTone,
    onToneChange: _onToneChange,
    body: _body,
    defaultBody: _defaultBody,
    onBodyChange: _onBodyChange,
    recipient: _recipient,
    defaultRecipient: _defaultRecipient,
    onRecipientChange: _onRecipientChange,
    phase: _phase,
    defaultPhase: _defaultPhase,
    onPhaseChange: _onPhaseChange,
    onSend: _onSend,
    onUndoSend: _onUndoSend,
    onDiscard: _onDiscard,
    onUndoDiscard: _onUndoDiscard,
    onRemoveAttachment: _onRemoveAttachment,
    onRestoreAttachment: _onRestoreAttachment,
    labels: _labels,
    className: _className,
    onKeyDown: _onKeyDown,
    ...rest
  } = props;
  return rest;
}

export function EmailDraft<TSource = EmailDraftData>(props: EmailDraftProps<TSource>) {
  const draft = useAdaptedData(props);
  const status = resolveDataStatus(props.status, draft === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_EMAIL_DRAFT_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useEmailDraft({ ...props, draft });

  // ⌘/Ctrl + Enter 快捷发送：只响应卡片内部的按键，页面上多张草稿互不干扰
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || !props.onSend) return;
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      state.send();
    }
  };

  return (
    <DraftShell
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      data-status={status}
      data-phase={state.phase}
      className={props.className}
      onKeyDown={handleKeyDown}
      {...nativeSectionProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        {draft && <DraftContent draft={draft} state={state} props={props} labels={labels} />}
      </DataState>
    </DraftShell>
  );
}
