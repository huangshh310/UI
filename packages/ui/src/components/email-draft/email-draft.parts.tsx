"use client";

/**
 * EmailDraft 的内部子部件：订阅摘要、收件人行、附件 chip、正文区、语气 pill 与页脚。
 */
import { cn } from "@matt-ui/utils";
import { Check, Pencil, Send } from "lucide-react";
import type {
  EmailDraftData,
  EmailDraftLabels,
  EmailDraftPhase,
  EmailDraftTone,
} from "./email-draft.types.js";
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

export const DraftShell = ({ className, children, ...props }: React.ComponentProps<"article">) => (
  <article data-slot="email-draft" className={cn(emailDraftVariants(), className)} {...props}>
    <style>{EMAIL_DRAFT_KEYFRAMES}</style>
    {children}
  </article>
);

/** 订阅摘要区：编号 + 警示色续费徽章 + 金额，下方公司名 */
export const DraftSummary = ({ draft }: { draft: EmailDraftData }) => {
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
export const ToneRow = ({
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
export const DraftFooter = ({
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
