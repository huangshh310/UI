"use client";

/**
 * PromptInput 复合结构与工具栏子部件：Header、Footer、Tools、Submit 与默认工具栏。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, ListPlus, Loader2, Paperclip, Square } from "lucide-react";
import { createContext, useContext, type ReactNode } from "react";
import type {
  PromptInputFooterProps,
  PromptInputHeaderProps,
  PromptInputLabels,
  PromptInputSize,
  PromptInputStatus,
  PromptInputSubmitProps,
  PromptInputToolsProps,
  PromptModelOption,
  PromptSlashCommand,
} from "./prompt-input.types.js";
import { PROMPT_FOCUS_RING } from "./prompt-input.variants.js";

export const DEFAULT_PROMPT_INPUT_LABELS: PromptInputLabels = {
  inputAria: "指令输入框",
  placeholder: "输入你的问题，或键入 / 呼出快捷指令…",
  attach: "添加附件",
  send: "发送",
  submitting: "提交中",
  queue: "加入待发队列",
  stop: "停止生成",
  slashMenu: "快捷指令菜单",
  removeContext: (label) => `移除上下文 ${label}`,
  removeAttachment: (name) => `移除附件 ${name}`,
};

export interface PromptContextValue {
  text: string;
  status: PromptInputStatus;
  size: PromptInputSize;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  canSubmit: boolean;
  canQueue: boolean;
  hasSubmitAction: boolean;
  invalid: boolean;
  describedBy?: string;
  maxLength?: number;
  placeholder: string;
  ariaLabel: string;
  labels: PromptInputLabels;
  registerTextarea: (el: HTMLTextAreaElement | null) => void;
  updateText: (next: string) => void;
  submitOrQueue: () => void;
  onStop?: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export const PromptCtx = createContext<PromptContextValue>({
  text: "",
  status: "idle",
  size: "md",
  disabled: false,
  readOnly: false,
  required: false,
  canSubmit: false,
  canQueue: false,
  hasSubmitAction: false,
  invalid: false,
  placeholder: DEFAULT_PROMPT_INPUT_LABELS.placeholder,
  ariaLabel: DEFAULT_PROMPT_INPUT_LABELS.inputAria,
  labels: DEFAULT_PROMPT_INPUT_LABELS,
  registerTextarea: () => {},
  updateText: () => {},
  submitOrQueue: () => {},
  onKeyDown: () => {},
});

const ModelPills = ({
  models,
  selectedModel,
  disabled,
  onSelect,
}: {
  models: PromptModelOption[];
  selectedModel?: string;
  disabled?: boolean;
  onSelect?: (id: string) => void;
}) => (
  <div className="inline-flex items-center gap-0.5 rounded-full border border-solid border-border/75 bg-secondary/75 p-0.5 dark:border-white/10 dark:bg-white/7">
    {models.map(({ id, label }) => {
      const active = id === selectedModel;
      return (
        <button
          key={id}
          type="button"
          disabled={disabled}
          aria-pressed={active}
          onClick={() => onSelect?.(id)}
          className={cn(
            "h-7 cursor-pointer rounded-full border border-solid border-transparent px-2.5 font-sans text-xs font-medium transition-all duration-(--ui-duration-fast) disabled:pointer-events-none disabled:opacity-45",
            PROMPT_FOCUS_RING,
            active
              ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-card"
              : "bg-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      );
    })}
  </div>
);

export const PromptInputHeader = ({ className, ...props }: PromptInputHeaderProps) => (
  <div
    data-slot="prompt-input-header"
    className={cn("flex flex-wrap items-center gap-1.5 px-1.5 pb-1", className)}
    {...props}
  />
);

export const PromptInputFooter = ({ className, ...props }: PromptInputFooterProps) => (
  <div
    data-slot="prompt-input-footer"
    className={cn("mt-1 flex items-center justify-between gap-2 px-1", className)}
    {...props}
  />
);

export const PromptInputTools = ({ className, ...props }: PromptInputToolsProps) => (
  <div
    data-slot="prompt-input-tools"
    className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
    {...props}
  />
);

const resolveSubmitMeta = (ctx: PromptContextValue) => {
  const isQueue = ctx.status === "streaming" && ctx.canQueue;
  const isSubmitting = ctx.status === "submitting";
  const enabled = (ctx.canSubmit || isQueue) && !ctx.disabled && !ctx.readOnly && !isSubmitting;
  const label = isQueue ? ctx.labels.queue : isSubmitting ? ctx.labels.submitting : ctx.labels.send;
  return { isQueue, isSubmitting, enabled, label };
};

const SubmitGlyph = ({ isSubmitting, isQueue }: { isSubmitting: boolean; isQueue: boolean }) =>
  isSubmitting ? (
    <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
  ) : isQueue ? (
    <ListPlus aria-hidden="true" className="size-4" />
  ) : (
    <ArrowUp aria-hidden="true" className="size-4" />
  );

const StopButton = ({
  ctx,
  className,
  onClick,
  ...props
}: PromptInputSubmitProps & { ctx: PromptContextValue }) => (
  <button
    type="button"
    aria-label={ctx.labels.stop}
    disabled={ctx.disabled}
    data-slot="prompt-input-submit"
    onClick={(e) => {
      ctx.onStop?.();
      onClick?.(e);
    }}
    className={cn(
      "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent bg-primary text-primary-foreground shadow-xs transition-transform duration-(--ui-duration-fast) hover:opacity-90 active:scale-95 disabled:pointer-events-none disabled:opacity-45",
      PROMPT_FOCUS_RING,
      className,
    )}
    {...props}
  >
    <Square aria-hidden="true" className="size-3 fill-current" />
  </button>
);

export const PromptInputSubmit = ({ className, onClick, ...props }: PromptInputSubmitProps) => {
  const ctx = useContext(PromptCtx);

  if (ctx.status === "streaming" && !ctx.canQueue) {
    if (!ctx.onStop && !onClick) return null;
    return <StopButton ctx={ctx} className={className} onClick={onClick} {...props} />;
  }

  if (!ctx.hasSubmitAction && !onClick) return null;
  const meta = resolveSubmitMeta(ctx);

  return (
    <button
      type="button"
      aria-label={meta.label}
      aria-busy={meta.isSubmitting || undefined}
      disabled={!meta.enabled}
      data-slot="prompt-input-submit"
      onClick={(e) => {
        ctx.submitOrQueue();
        onClick?.(e);
      }}
      className={cn(
        "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent transition-all duration-(--ui-duration-fast)",
        PROMPT_FOCUS_RING,
        meta.enabled
          ? "bg-primary text-primary-foreground shadow-xs hover:opacity-90 active:scale-95"
          : "cursor-not-allowed bg-secondary text-muted-foreground/50",
        className,
      )}
      {...props}
    >
      <SubmitGlyph isSubmitting={meta.isSubmitting} isQueue={meta.isQueue} />
    </button>
  );
};

const counterToneClass = (length: number, maxLength: number) => {
  if (length >= maxLength) return "text-destructive";
  if (length >= maxLength * 0.9) return "text-palette-amber";
  return "text-muted-foreground";
};

interface DefaultToolbarProps {
  onAttach?: () => void;
  models: PromptModelOption[];
  selectedModel?: string;
  onModelChange?: (id: string) => void;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  maxLength?: number;
  length: number;
  disabled: boolean;
  labels: PromptInputLabels;
}

export const DefaultToolbar = (p: DefaultToolbarProps) => (
  <PromptInputFooter>
    <PromptInputTools>
      {p.onAttach && (
        <button
          type="button"
          aria-label={p.labels.attach}
          disabled={p.disabled}
          onClick={p.onAttach}
          className={cn(
            "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
            PROMPT_FOCUS_RING,
          )}
        >
          <Paperclip aria-hidden="true" className="size-4" />
        </button>
      )}
      {p.models.length > 0 && (
        <ModelPills
          models={p.models}
          selectedModel={p.selectedModel}
          disabled={p.disabled}
          onSelect={p.onModelChange}
        />
      )}
      {p.toolbarLeft}
    </PromptInputTools>
    <div className="flex shrink-0 items-center gap-2">
      {p.maxLength !== undefined && (
        <span
          className={cn(
            "font-mono text-[11px] tabular-nums",
            counterToneClass(p.length, p.maxLength),
          )}
        >
          {p.length}/{p.maxLength}
        </span>
      )}
      {p.toolbarRight}
      <PromptInputSubmit />
    </div>
  </PromptInputFooter>
);

export const matchSlashCommands = (text: string, commands: PromptSlashCommand[]) => {
  if (!text.startsWith("/") || text.includes(" ") || text.includes("\n") || commands.length === 0) {
    return [];
  }
  const keyword = text.slice(1).toLowerCase();
  return commands.filter(
    (c) =>
      c.command.toLowerCase().includes(keyword) || c.description.toLowerCase().includes(keyword),
  );
};

export const handleSlashKey = (
  event: React.KeyboardEvent<HTMLTextAreaElement>,
  matched: PromptSlashCommand[],
  safeIdx: number,
  setSlashIdx: React.Dispatch<React.SetStateAction<number>>,
  applySlash: (cmd: PromptSlashCommand) => void,
  dismissSlash: () => void,
): boolean => {
  if (matched.length === 0) return false;
  if (event.key === "Escape") {
    event.preventDefault();
    dismissSlash();
    return true;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const delta = event.key === "ArrowDown" ? 1 : -1;
    setSlashIdx((i) => (i + delta + matched.length) % matched.length);
    return true;
  }
  if (event.key === "Tab" || (event.key === "Enter" && !event.shiftKey)) {
    event.preventDefault();
    const picked = matched[safeIdx];
    if (picked) applySlash(picked);
    return true;
  }
  return false;
};
