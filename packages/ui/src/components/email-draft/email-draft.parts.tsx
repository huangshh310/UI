"use client";

/**
 * EmailDraft 的内部子部件：订阅摘要、收件人行、附件 chip、正文区、语气 pill 与页脚。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { Check, Pencil, Send, Undo2 } from "lucide-react";
import type { EmailDraftData, EmailDraftTone } from "./email-draft.types.js";
import {
  EMAIL_DRAFT_FOCUS_RING,
  EMAIL_DRAFT_KEYFRAMES,
  EMAIL_TONE_ACTIVE_CLASS,
  EMAIL_TONE_IDLE_CLASS,
  emailDraftVariants,
} from "./email-draft.variants.js";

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

export const DraftShell = ({ className, children, ...props }: React.ComponentProps<"section">) => {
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
export const DraftSummary = ({ draft }: { draft: EmailDraftData }) => {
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
export const ToneRow = ({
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
export const DraftFooter = ({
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
export const SentReceipt = ({
  recipientName,
  onUndo,
}: {
  recipientName?: string;
  onUndo: () => void;
}) => (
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
export const DiscardedBar = ({ onUndo }: { onUndo: () => void }) => (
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
