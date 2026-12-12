// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * EmailDraft：智能体起草、等待人工确认发送的邮件卡片。
 * 顶部订阅摘要（编号 + 金额 + amber 续费徽章）；收件人循环切换；
 * 附件 chip 可移除可撤回；正文点击行内编辑；三档语气切换换文案；
 * Send 后变形为绿色确认行，Discard 后折叠为可撤回的一行。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Paperclip, Pencil, RotateCcw, Send, Undo2, X } from "lucide-react";
import {
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useEffect,
  useId,
  useState,
} from "react";

export const emailDraftVariants = cva("w-full font-sans text-foreground");

export const EMAIL_DRAFT_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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

export interface EmailDraftProps extends Omit<ComponentProps<"section">, "title"> {
  /** 初始草稿 */
  draft: EmailDraftData;
  /** 可选语气列表；支持纯文案数组或携带正文的 EmailDraftTone 数组 */
  tones?: (string | EmailDraftTone)[];
  /** 点击发送时触发，携带当前编辑后的内容 */
  onSend?: (draft: EmailDraftData) => void;
  /** 点击丢弃时触发 */
  onDiscard?: () => void;
  /** 从丢弃状态恢复时触发 */
  onUndoDiscard?: () => void;
  /** 切换语气时触发（回传 tone 的 label） */
  onToneChange?: (tone: string) => void;
  /** 移除附件时触发 */
  onRemoveAttachment?: (attachmentId: string) => void;
  /** 切换收件人时触发 */
  onRecipientChange?: (recipient: EmailDraftRecipient) => void;
}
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
  onChange,
  onBlur,
}: {
  body: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) => {
  const bodyId = useId();
  return (
    <div className="px-4 py-3">
      <textarea
        id={bodyId}
        aria-label="邮件正文"
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户点击正文或编辑按钮进入编辑，焦点应直接进入
        autoFocus
        value={body}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        rows={Math.min(10, Math.max(4, body.split("\n").length + 1))}
        className={cn(
          "w-full resize-y rounded-xl border border-solid border-input bg-card px-3 py-2 text-[13px] leading-relaxed text-foreground dark:border-white/12 dark:bg-white/[0.03]",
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
  toneId: string;
  onStartEditing: () => void;
}) => (
  <div className="px-4 py-3">
    <button
      type="button"
      onClick={onStartEditing}
      className={cn(
        "block w-full cursor-text rounded-lg border-0 bg-transparent px-1 py-0.5 text-left transition-colors hover:bg-accent/50",
        "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
      )}
    >
      <span key={`${toneId}:${body.length}`} className="ed-fade-in block">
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
  onStartEditing,
  onChange,
  onBlur,
}: {
  body: string;
  editing: boolean;
  toneId: string;
  onStartEditing: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
}) => {
  if (editing) {
    return <BodyEditor body={body} onChange={onChange} onBlur={onBlur} />;
  }
  return <BodyPreview body={body} toneId={toneId} onStartEditing={onStartEditing} />;
};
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

const DraftShell = ({ className, children, ...props }: React.ComponentProps<"section">) => {
  const landmarkId = useId();
  return (
    <section
      data-slot="email-draft"
      aria-label={`邮件草稿 ${landmarkId}`}
      className={cn(emailDraftVariants(), className)}
      {...props}
    >
      <style>{EMAIL_DRAFT_KEYFRAMES}</style>
      {children}
    </section>
  );
};

/** 订阅摘要区：编号 + amber 续费徽章 + 金额，下方公司名 */
const DraftSummary = ({ draft }: { draft: EmailDraftData }) => {
  if (!draft.ref && !draft.company && !draft.amount) return null;
  return (
    <header className="flex items-start justify-between gap-3 border-b border-solid border-border/60 px-4 pt-3.5 pb-3 dark:border-white/8">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-foreground tabular-nums">
            {draft.ref}
          </span>
          {draft.renewsIn && (
            <span className="inline-flex items-center rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 tabular-nums dark:bg-amber-500/15 dark:text-amber-200">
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
}: {
  tones: EmailDraftTone[];
  activeToneId: string;
  editing: boolean;
  onToneChange: (toneId: string) => void;
  onToggleEditing: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 px-4 pb-2.5">
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 语气档位组；fieldset 会引入错误的表单语义
      role="group"
      aria-label="语气"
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
    <ToneEditButton editing={editing} onToggle={onToggleEditing} />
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
      "outline-none focus-visible:ring-2 focus-visible:ring-ring",
    )}
  >
    {editing ? (
      <Check aria-hidden="true" className="size-3.5" />
    ) : (
      <Pencil aria-hidden="true" className="size-3.5" />
    )}
  </button>
);

/** 底部行：发起者与就绪状态 + Discard / Send / ⌘ Enter */
const DraftFooter = ({
  agent,
  canSend,
  onDiscard,
  onSend,
}: {
  agent?: string;
  canSend: boolean;
  onDiscard: () => void;
  onSend: () => void;
}) => (
  <footer className="flex items-center justify-between gap-3 border-t border-solid border-border/60 px-4 py-2.5 dark:border-white/8">
    <p className="m-0 flex min-w-0 items-center gap-2 text-[11px]">
      {agent && <span className="truncate font-medium text-muted-foreground">{agent}</span>}
      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
        待审核
      </span>
    </p>
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={onDiscard}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          EMAIL_DRAFT_FOCUS_RING,
        )}
      >
        丢弃
      </button>
      <kbd className="hidden items-center gap-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
        ⌘ Enter
      </kbd>
      <button
        type="button"
        disabled={!canSend}
        onClick={onSend}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-foreground px-3.5 text-xs font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-40",
          EMAIL_DRAFT_FOCUS_RING,
        )}
      >
        <Send aria-hidden="true" className="size-3.5" />
        发送邮件
      </button>
    </div>
  </footer>
);

/** 发送后的绿色确认行 */
const SentReceipt = ({ recipientName, onUndo }: { recipientName?: string; onUndo: () => void }) => (
  <div className="rounded-2xl border border-solid border-border/75 bg-card p-2 shadow-sm dark:border-white/10">
    <output className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-emerald-600/20 bg-emerald-500/8 px-3.5 py-2.5 dark:border-emerald-400/25 dark:bg-emerald-500/10">
      <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-200">
        <span
          aria-hidden="true"
          className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-500/16 dark:bg-emerald-500/20"
        >
          <Check className="size-3" />
        </span>
        已发送{recipientName ? `给 ${recipientName}` : "邮件"}
      </span>
      <button
        type="button"
        onClick={onUndo}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-emerald-800 transition-colors hover:bg-emerald-500/12 dark:text-emerald-200",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <Undo2 aria-hidden="true" className="size-3" />
        撤回
      </button>
    </output>
  </div>
);

/** 丢弃后的折叠条 */
const DiscardedBar = ({ onUndo }: { onUndo: () => void }) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border/80 bg-muted/40 px-3.5 py-2 dark:border-white/12 dark:bg-white/[0.02]">
    <p className="m-0 text-xs text-muted-foreground">草稿已丢弃</p>
    <button
      type="button"
      onClick={onUndo}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        "outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <Undo2 aria-hidden="true" className="size-3" />
      撤回
    </button>
  </div>
);
const AttachmentChip = ({
  file,
  onRemove,
}: {
  file: EmailDraftAttachment;
  onRemove: (attachmentId: string) => void;
}) => (
  <span className="group inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-[11px] font-medium text-muted-foreground">
    <Paperclip aria-hidden="true" className="size-3" />
    <span className="max-w-36 truncate">{file.name}</span>
    {file.size && <span className="font-mono tabular-nums">{file.size}</span>}
    <button
      type="button"
      aria-label={`移除附件 ${file.name}`}
      onClick={() => onRemove(file.id)}
      className={cn(
        "inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground/70 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-foreground/10 hover:text-foreground focus-visible:opacity-100",
        "outline-none focus-visible:ring-1 focus-visible:ring-ring",
      )}
    >
      <X aria-hidden="true" className="size-2.5" />
    </button>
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

const RemovedLine = ({ name, onUndo }: { name: string; onUndo: () => void }) => (
  <div className="flex items-center gap-2 px-4 pb-2 text-[11px] text-muted-foreground">
    <span className="w-9 shrink-0" aria-hidden="true" />
    <span>
      已移除附件 <span className="font-medium text-foreground">{name}</span>
    </span>
    <button
      type="button"
      onClick={onUndo}
      className={cn(
        "inline-flex h-5 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        "outline-none focus-visible:ring-1 focus-visible:ring-ring",
      )}
    >
      <RotateCcw aria-hidden="true" className="size-2.5" />
      撤回
    </button>
  </div>
);

/** 收件人行：点击循环切换候选收件人，文本滑换动画；右侧为附件 chip */
const RecipientRow = ({
  recipient,
  recipientCount,
  attachments,
  removedAttachments,
  onCycle,
  onRemoveAttachment,
  onUndoRemoveAttachment,
}: {
  recipient?: EmailDraftRecipient;
  recipientCount: number;
  attachments: EmailDraftAttachment[];
  removedAttachments: string[];
  onCycle: () => void;
  onRemoveAttachment: (attachmentId: string) => void;
  onUndoRemoveAttachment: () => void;
}) => {
  const visible = attachments.filter((file) => !removedAttachments.includes(file.id));
  const removed = attachments.filter((file) => removedAttachments.includes(file.id));
  const lastRemoved = removed[removed.length - 1];
  return (
    <div className="border-b border-solid border-border/60 dark:border-white/8">
      <div className="flex items-center gap-3 px-4 py-2.5">
        <span className="w-9 shrink-0 text-xs text-muted-foreground">收件人</span>
        {recipient && (
          <RecipientButton
            recipient={recipient}
            recipientCount={recipientCount}
            onCycle={onCycle}
          />
        )}
        <span className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {visible.map((file) => (
            <AttachmentChip key={file.id} file={file} onRemove={onRemoveAttachment} />
          ))}
        </span>
      </div>
      {lastRemoved && <RemovedLine name={lastRemoved.name} onUndo={onUndoRemoveAttachment} />}
    </div>
  );
};
interface EmailDraftStateOptions {
  draft: EmailDraftData;
  tones: (string | EmailDraftTone)[];
  onSend?: (draft: EmailDraftData) => void;
  onDiscard?: () => void;
  onUndoDiscard?: () => void;
  onToneChange?: (tone: string) => void;
  onRemoveAttachment?: (attachmentId: string) => void;
  onRecipientChange?: (recipient: EmailDraftData["to"][number]) => void;
}

const normalizeTones = (tones: (string | EmailDraftTone)[]): EmailDraftTone[] =>
  tones.map((tone) => (typeof tone === "string" ? { id: tone, label: tone } : tone));

/** useEmailDraft 返回给卡片渲染层的状态与动作集合 */
interface EmailDraftState {
  body: string;
  setBody: Dispatch<SetStateAction<string>>;
  toneId: string;
  toneList: EmailDraftTone[];
  recipientIndex: number;
  editing: boolean;
  setEditing: Dispatch<SetStateAction<boolean>>;
  removedAttachments: string[];
  sent: boolean;
  setSent: Dispatch<SetStateAction<boolean>>;
  discarded: boolean;
  canSend: boolean;
  changeTone: (nextId: string) => void;
  cycleRecipient: () => void;
  removeAttachment: (attachmentId: string) => void;
  undoRemoveAttachment: () => void;
  send: () => void;
  discard: () => void;
  undoDiscard: () => void;
}

/** 正文与语气档位：换档时若档位自带文案则替换正文 */
const useToneState = (
  draft: EmailDraftData,
  toneList: EmailDraftTone[],
  onToneChange?: (tone: string) => void,
) => {
  const initialTone =
    toneList.find((tone) => tone.label === draft.tone || tone.id === draft.tone) ?? toneList[0];

  const [toneId, setToneId] = useState(initialTone?.id ?? "");
  const [body, setBody] = useState(initialTone?.body ?? draft.body);

  const changeTone = (nextId: string) => {
    const next = toneList.find((tone) => tone.id === nextId);
    if (!next || next.id === toneId) return;
    setToneId(next.id);
    if (next.body !== undefined) setBody(next.body);
    onToneChange?.(next.label);
  };

  return { toneId, body, setBody, changeTone };
};

/** 收件人循环：不少于两个候选时才允许点击切换 */
const useRecipientCycle = (
  draft: EmailDraftData,
  onRecipientChange?: (recipient: EmailDraftData["to"][number]) => void,
) => {
  const [recipientIndex, setRecipientIndex] = useState(0);

  const cycleRecipient = () => {
    if (draft.to.length < 2) return;
    const nextIndex = (recipientIndex + 1) % draft.to.length;
    setRecipientIndex(nextIndex);
    const recipient = draft.to[nextIndex];
    if (recipient) onRecipientChange?.(recipient);
  };

  return { recipientIndex, cycleRecipient };
};

/** 附件移除：维护被移除 id 列表，撤回时弹出最后一项 */
const useAttachmentRemoval = (onRemoveAttachment?: (attachmentId: string) => void) => {
  const [removedAttachments, setRemovedAttachments] = useState<string[]>([]);

  const removeAttachment = (attachmentId: string) => {
    setRemovedAttachments((prev) => (prev.includes(attachmentId) ? prev : [...prev, attachmentId]));
    onRemoveAttachment?.(attachmentId);
  };

  const undoRemoveAttachment = () => {
    setRemovedAttachments((prev) => prev.slice(0, -1));
  };

  return { removedAttachments, removeAttachment, undoRemoveAttachment };
};

/** 丢弃与恢复 */
const useDiscardState = (onDiscard?: () => void, onUndoDiscard?: () => void) => {
  const [discarded, setDiscarded] = useState(false);

  const discard = () => {
    setDiscarded(true);
    onDiscard?.();
  };

  const undoDiscard = () => {
    setDiscarded(false);
    onUndoDiscard?.();
  };

  return { discarded, discard, undoDiscard };
};

/** 发送负载：当前正文与语气、循环选中的收件人、剔除已移除的附件 */
const buildSendPayload = (
  draft: EmailDraftData,
  body: string,
  toneLabel: string | undefined,
  recipientIndex: number,
  removedAttachments: string[],
): EmailDraftData => {
  const recipient = draft.to[Math.min(recipientIndex, draft.to.length - 1)];
  return {
    ...draft,
    body,
    tone: toneLabel,
    to: recipient ? [recipient] : [],
    attachments: draft.attachments?.filter((file) => !removedAttachments.includes(file.id)),
  };
};

const useEmailDraft = ({
  draft,
  tones,
  onSend,
  onDiscard,
  onUndoDiscard,
  onToneChange,
  onRemoveAttachment,
  onRecipientChange,
}: EmailDraftStateOptions): EmailDraftState => {
  const toneList = normalizeTones(tones);
  const { toneId, body, setBody, changeTone } = useToneState(draft, toneList, onToneChange);
  const { recipientIndex, cycleRecipient } = useRecipientCycle(draft, onRecipientChange);
  const [editing, setEditing] = useState(false);
  const [sent, setSent] = useState(false);
  const { removedAttachments, removeAttachment, undoRemoveAttachment } =
    useAttachmentRemoval(onRemoveAttachment);
  const { discarded, discard, undoDiscard } = useDiscardState(onDiscard, onUndoDiscard);

  const activeTone = toneList.find((tone) => tone.id === toneId) ?? toneList[0];
  const canSend = draft.to.length > 0 && body.trim().length > 0 && !sent && !discarded;

  const send = () => {
    if (!canSend) return;
    onSend?.(buildSendPayload(draft, body, activeTone?.label, recipientIndex, removedAttachments));
    setSent(true);
  };

  return {
    body,
    setBody,
    toneId,
    toneList,
    recipientIndex,
    editing,
    setEditing,
    removedAttachments,
    sent,
    setSent,
    discarded,
    canSend,
    changeTone,
    cycleRecipient,
    removeAttachment,
    undoRemoveAttachment,
    send,
    discard,
    undoDiscard,
  };
};
const DEFAULT_TONES = ["亲切", "简洁", "正式"];

const SubjectLine = ({ subject }: { subject: string }) => (
  <p className="m-0 border-b border-solid border-border/60 px-4 pt-2.5 text-xs font-medium text-muted-foreground dark:border-white/8">
    主题：{subject}
  </p>
);

const DraftCard = ({
  draft,
  state,
  recipient,
}: {
  draft: EmailDraftProps["draft"];
  state: EmailDraftState;
  recipient: EmailDraftProps["draft"]["to"][number] | undefined;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm transition-opacity duration-300 motion-reduce:transition-none dark:border-white/10",
      state.discarded && "opacity-40",
    )}
  >
    <DraftSummary draft={draft} />
    <RecipientRow
      recipient={recipient}
      recipientCount={draft.to.length}
      attachments={draft.attachments ?? []}
      removedAttachments={state.removedAttachments}
      onCycle={state.cycleRecipient}
      onRemoveAttachment={state.removeAttachment}
      onUndoRemoveAttachment={state.undoRemoveAttachment}
    />
    {draft.subject.trim().length > 0 && <SubjectLine subject={draft.subject} />}
    <BodySection
      body={state.body}
      editing={state.editing}
      toneId={state.toneId}
      onStartEditing={() => state.setEditing(true)}
      onChange={state.setBody}
      onBlur={() => state.setEditing(false)}
    />
    <ControlRows draft={draft} state={state} />
  </div>
);

const ControlRows = ({
  draft,
  state,
}: {
  draft: EmailDraftProps["draft"];
  state: EmailDraftState;
}) => (
  <>
    <ToneRow
      tones={state.toneList}
      activeToneId={state.toneId}
      editing={state.editing}
      onToneChange={state.changeTone}
      onToggleEditing={() => state.setEditing((prev) => !prev)}
    />
    <DraftFooter
      agent={draft.agent}
      canSend={state.canSend}
      onDiscard={state.discard}
      onSend={state.send}
    />
  </>
);

export const EmailDraft = ({
  draft,
  tones = DEFAULT_TONES,
  onSend,
  onDiscard,
  onUndoDiscard,
  onToneChange,
  onRemoveAttachment,
  onRecipientChange,
  className,
  ...props
}: EmailDraftProps) => {
  const state = useEmailDraft({
    draft,
    tones,
    onSend,
    onDiscard,
    onUndoDiscard,
    onToneChange,
    onRemoveAttachment,
    onRecipientChange,
  });
  const recipient = draft.to[Math.min(state.recipientIndex, draft.to.length - 1)];

  // ⌘/Ctrl + Enter 快捷发送
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        state.send();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  if (state.sent) {
    return (
      <DraftShell className={className} {...props}>
        <SentReceipt recipientName={recipient?.name} onUndo={() => state.setSent(false)} />
      </DraftShell>
    );
  }

  return (
    <DraftShell className={className} {...props}>
      <CollapseWrap collapsed={state.discarded}>
        <DraftCard draft={draft} state={state} recipient={recipient} />
      </CollapseWrap>
      {state.discarded && <DiscardedBar onUndo={state.undoDiscard} />}
    </DraftShell>
  );
};

const CollapseWrap = ({
  collapsed,
  children,
}: {
  collapsed: boolean;
  children: React.ReactNode;
}) => (
  <div
    className="grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none"
    style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
  >
    <div className="min-h-0 overflow-hidden" inert={collapsed} aria-hidden={collapsed}>
      {children}
    </div>
  </div>
);
