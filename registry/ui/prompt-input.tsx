// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PromptInput：器物级多模态 AI 输入器（融合极简发丝质感与复合子部件自由拼装）。
 * 支持自适应多行、中文 IME 组合防误触、斜杠快捷指令、@ 上下文标签、流式待发入队与复合子部件自由拼装。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  Code2,
  FileText,
  Globe,
  Image as ImageIcon,
  Lightbulb,
  ListPlus,
  Loader2,
  Mic,
  Paperclip,
  Plus,
  Search,
  Square,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import {
  createContext,
  type CSSProperties,
  type ClipboardEvent,
  type ComponentProps,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export const PROMPT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const promptShellVariants = cva(
  "flex flex-col border border-solid text-card-foreground transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-foreground/30 focus-within:ring-1 focus-within:ring-foreground/15 focus-within:ring-inset",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-card shadow-xs shadow-xs hover:border-foreground/20 dark:hover:border-white/20",
        filled:
          "border-transparent bg-secondary/80 hover:bg-secondary focus-within:bg-card dark:bg-secondary dark:hover:bg-accent",
        elevated: "border-border bg-card shadow-md hover:shadow-sm",
      },
      size: {
        sm: "p-2",
        md: "p-2.5",
        lg: "p-3",
      },
      radius: {
        lg: "rounded-2xl",
        xl: "rounded-3xl",
      },
      invalid: {
        true: "border-destructive hover:border-destructive focus-within:border-destructive focus-within:ring-destructive dark:border-destructive dark:hover:border-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "xl",
      invalid: false,
    },
  },
);

export const promptTextareaVariants = cva(
  "max-h-[196px] w-full resize-none appearance-none border-0 bg-transparent font-sans leading-6 text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "min-h-[36px] px-2 py-1.5 text-xs",
        md: "min-h-[42px] px-2.5 py-2 text-sm",
        lg: "min-h-[48px] px-3 py-2.5 text-sm",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);
export interface PromptAttachment {
  id: string;
  name: string;
  size?: string;
  /** 附件类型提示，用于渲染区分图标或状态 */
  kind?: "file" | "image" | "code";
}

export interface PromptContextRef {
  id: string;
  /** 上下文引用标签（如 @tokens.css、@docs） */
  label: string;
}

export interface PromptSlashCommand {
  id: string;
  /** 斜杠命令名（不含前导斜杠，如 "review"） */
  command: string;
  /** 命令标题或简述 */
  description: string;
  /** 选中后回填的模板文本（省略时回填 `/command `） */
  template?: string;
}

export interface PromptModelOption {
  id: string;
  label: string;
}

export type PromptInputStatus = "idle" | "submitting" | "streaming" | "disabled";
export type PromptInputVariant = "default" | "filled" | "elevated";
export type PromptInputSize = "sm" | "md" | "lg";
export type PromptInputRadius = "lg" | "xl";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PromptInputLabels {
  /** 输入框默认无障碍名称（aria-label 优先） */
  inputAria: string;
  /** 输入框默认占位提示（placeholder 优先） */
  placeholder: string;
  /** 添加附件按钮的无障碍名称 */
  attach: string;
  /** 发送按钮的无障碍名称 */
  send: string;
  /** 提交中按钮的无障碍名称 */
  submitting: string;
  /** 流式追问入队按钮的无障碍名称 */
  queue: string;
  /** 停止生成按钮的无障碍名称 */
  stop: string;
  /** 斜杠指令菜单的无障碍名称 */
  slashMenu: string;
  /** 移除上下文标签按钮的无障碍名称 */
  removeContext: (label: string) => string;
  /** 移除附件芯片按钮的无障碍名称 */
  removeAttachment: (name: string) => string;
}

export interface PromptInputProps extends Omit<
  ComponentProps<"div">,
  "children" | "onSubmit" | "defaultValue"
> {
  /** 受控输入值 */
  value?: string;
  /** 非受控初始值 */
  defaultValue?: string;
  /** 内容变更回调 */
  onValueChange?: (value: string) => void;
  /** 提交回调（Enter 或点击发送按钮）；未提供且无 onQueue 时默认工具栏不渲染发送按钮 */
  onSubmit?: (value: string) => void;
  /** 生成中继续提交时进入排队栈的回调（传入后 streaming 状态下输入非空文本可加入队列） */
  onQueue?: (value: string) => void;
  /** 生成中点击停止按钮的回调；未提供时 streaming 无草稿态不渲染停止按钮 */
  onStop?: () => void;
  /** 当前运行状态 */
  status?: PromptInputStatus;
  /** 禁用输入与操作控件 */
  disabled?: boolean;
  /** 只读模式：可聚焦与复制内容，禁止编辑与提交 */
  readOnly?: boolean;
  /** 标记输入必填 */
  required?: boolean;
  /** 输入器外壳视觉风格 */
  variant?: PromptInputVariant;
  /** 内边距与输入区尺寸密度 */
  size?: PromptInputSize;
  /** 外壳圆角等级 */
  radius?: PromptInputRadius;
  /** 校验或请求失败错误提示 */
  error?: ReactNode;
  /** 输入框占位提示 */
  placeholder?: string;
  /** 最大字符数，传入时在工具栏显示字数统计 */
  maxLength?: number;
  /** 已附加文件列表 */
  attachments?: PromptAttachment[];
  /** 移除附件回调 */
  onRemoveAttachment?: (id: string) => void;
  /** 点击添加附件图标的回调 */
  onAttach?: () => void;
  /** 已关联的 @ 上下文引用胶囊 */
  contextRefs?: PromptContextRef[];
  /** 移除 @ 上下文引用回调 */
  onRemoveContextRef?: (id: string) => void;
  /** 输入 `/` 前缀时呼出的快捷指令列表 */
  slashCommands?: PromptSlashCommand[];
  /** 选中斜杠指令回调 */
  onSelectSlashCommand?: (cmd: PromptSlashCommand) => void;
  /** 可选模型/模式胶囊列表 */
  models?: PromptModelOption[];
  /** 受控当前选中的模型 ID */
  selectedModel?: string;
  /** 非受控初始选中的模型 ID */
  defaultSelectedModel?: string;
  /** 模型切换回调 */
  onModelChange?: (id: string) => void;
  /** 快捷提示词建议 */
  suggestions?: string[];
  /** 快捷提示词位置：底部或顶部 */
  suggestionsPosition?: "bottom" | "top";
  /** 点击快捷提示词时的回调 */
  onSelectSuggestion?: (text: string) => void;
  /** 底部工具栏左侧自定义插槽（可嵌入 ModelSelector、Context 等紧凑组件） */
  toolbarLeft?: ReactNode;
  /** 底部工具栏右侧附加插槽（位于发送按钮左侧，如语音输入按钮） */
  toolbarRight?: ReactNode;
  /** 卡片下方的键盘辅助说明 */
  hint?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<PromptInputLabels>;
  /** 复合子部件模式：传入 children 时按复合结构自由编排内部区域 */
  children?: ReactNode;
}

export interface PromptInputHeaderProps extends ComponentProps<"div"> {}
export interface PromptInputFooterProps extends ComponentProps<"div"> {}
export interface PromptInputToolsProps extends ComponentProps<"div"> {}
export interface PromptInputTextareaProps extends Omit<
  ComponentProps<"textarea">,
  "value" | "onChange"
> {}
export interface PromptInputSubmitProps extends ComponentProps<"button"> {}
const ATTACHMENT_ICON = {
  file: FileText,
  image: ImageIcon,
  code: Code2,
} as const;

const ContextChipItem = ({
  item,
  removeLabel,
  onRemove,
}: {
  item: PromptContextRef;
  removeLabel: string;
  onRemove?: (id: string) => void;
}) => (
  <span className="inline-flex h-6.5 items-center gap-1 rounded-lg border border-solid border-signal/25 bg-signal/8 px-2 font-mono text-[11px] font-medium text-foreground dark:border-signal/35 dark:bg-signal/12">
    <AtSign aria-hidden="true" className="size-3 text-signal" />
    <span className="max-w-32 truncate">{item.label}</span>
    {onRemove && (
      <button
        type="button"
        aria-label={removeLabel}
        onClick={() => onRemove(item.id)}
        className={cn(
          "inline-flex size-4 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent bg-transparent text-muted-foreground hover:text-foreground",
          PROMPT_FOCUS_RING,
        )}
      >
        <X aria-hidden="true" className="size-2.5" />
      </button>
    )}
  </span>
);

const AttachmentChipItem = ({
  item,
  removeLabel,
  onRemove,
}: {
  item: PromptAttachment;
  removeLabel: string;
  onRemove?: (id: string) => void;
}) => {
  const Icon = ATTACHMENT_ICON[item.kind ?? "file"] ?? Paperclip;
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-xl border border-solid border-border/80 bg-secondary/65 px-2.5 text-xs text-foreground dark:border-white/10 dark:bg-white/7">
      <Icon aria-hidden="true" className="size-3.5 shrink-0 text-signal" />
      <span className="max-w-36 truncate font-medium">{item.name}</span>
      {item.size && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {item.size}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={() => onRemove(item.id)}
          className={cn(
            "inline-flex size-4 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
            PROMPT_FOCUS_RING,
          )}
        >
          <X aria-hidden="true" className="size-3" />
        </button>
      )}
    </span>
  );
};

const HeaderChips = ({
  contextRefs,
  onRemoveContextRef,
  attachments,
  onRemoveAttachment,
  labels,
}: {
  contextRefs: PromptContextRef[];
  onRemoveContextRef?: (id: string) => void;
  attachments: PromptAttachment[];
  onRemoveAttachment?: (id: string) => void;
  labels: PromptInputLabels;
}) => (
  <div
    data-slot="prompt-input-chips"
    className="flex flex-wrap items-center gap-1.5 px-1.5 pt-0.5 pb-1.5"
  >
    {contextRefs.map((refItem) => (
      <ContextChipItem
        key={refItem.id}
        item={refItem}
        removeLabel={labels.removeContext(refItem.label)}
        onRemove={onRemoveContextRef}
      />
    ))}
    {attachments.map((item) => (
      <AttachmentChipItem
        key={item.id}
        item={item}
        removeLabel={labels.removeAttachment(item.name)}
        onRemove={onRemoveAttachment}
      />
    ))}
  </div>
);

const SlashMenu = ({
  commands,
  activeIdx,
  menuLabel,
  onPick,
}: {
  commands: PromptSlashCommand[];
  activeIdx: number;
  menuLabel: string;
  onPick: (cmd: PromptSlashCommand) => void;
}) => (
  <ul
    data-slot="prompt-input-slash-menu"
    aria-label={menuLabel}
    className="m-0 mb-1 flex list-none flex-col gap-0.5 rounded-2xl border border-solid border-border/80 bg-popover/96 p-1.5 text-popover-foreground backdrop-blur-xl shadow-lg dark:border-white/10 dark:bg-popover/95"
  >
    {commands.map((cmd, idx) => {
      const active = idx === activeIdx;
      return (
        <li key={cmd.id}>
          <button
            type="button"
            aria-pressed={active}
            onClick={() => onPick(cmd)}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-solid border-transparent px-2.5 py-1.5 text-left transition-colors duration-(--ui-duration-fast)",
              PROMPT_FOCUS_RING,
              active ? "bg-accent text-foreground" : "bg-transparent hover:bg-accent/60",
            )}
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
              <Terminal aria-hidden="true" className="size-3 text-signal" />
              <span>/{cmd.command}</span>
            </span>
            <span className="truncate font-sans text-xs text-muted-foreground">
              {cmd.description}
            </span>
          </button>
        </li>
      );
    })}
  </ul>
);

const SuggestionChips = ({
  suggestions,
  disabled,
  onPick,
}: {
  suggestions: string[];
  disabled?: boolean;
  onPick: (text: string) => void;
}) => (
  <div data-slot="prompt-input-suggestions" className="flex flex-wrap gap-1.5">
    {suggestions.map((text) => (
      <button
        key={text}
        type="button"
        disabled={disabled}
        onClick={() => onPick(text)}
        className={cn(
          "cursor-pointer rounded-full border border-solid border-border/80 bg-background px-3 py-1 font-sans text-xs font-medium text-muted-foreground shadow-xs transition-[border-color,color,background-color,transform] duration-(--ui-duration-fast) hover:-translate-y-0.5 hover:border-foreground/22 hover:bg-card hover:text-foreground disabled:pointer-events-none disabled:opacity-45 dark:border-white/12 dark:bg-card/75 dark:hover:border-white/22",
          PROMPT_FOCUS_RING,
        )}
      >
        {text}
      </button>
    ))}
  </div>
);
const DEFAULT_PROMPT_INPUT_LABELS: PromptInputLabels = {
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

interface PromptContextValue {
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

const PromptCtx = createContext<PromptContextValue>({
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

const DefaultToolbar = (p: DefaultToolbarProps) => (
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

const matchSlashCommands = (text: string, commands: PromptSlashCommand[]) => {
  if (!text.startsWith("/") || text.includes(" ") || text.includes("\n") || commands.length === 0) {
    return [];
  }
  const keyword = text.slice(1).toLowerCase();
  return commands.filter(
    (c) =>
      c.command.toLowerCase().includes(keyword) || c.description.toLowerCase().includes(keyword),
  );
};

const handleSlashKey = (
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
const WAVE_BARS = [4, 7, 10, 6, 12, 8, 5, 11, 14, 7, 9, 13, 6, 8, 11, 5, 9, 12, 7, 6];

function VoiceWaveBars() {
  return (
    <div aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
      {WAVE_BARS.map((height, idx) => (
        <span
          key={idx}
          className="w-[2px] shrink-0 rounded-full bg-muted-foreground/60 motion-safe:animate-pulse"
          style={{ height, animationDelay: `${(idx % 5) * 90}ms` }}
        />
      ))}
    </div>
  );
}

function PromptTrayVoiceBar({
  seconds,
  labels,
  onDiscard,
  onAttach,
}: {
  seconds: number;
  labels: PromptTrayLabels;
  onDiscard: () => void;
  onAttach: () => void;
}) {
  return (
    <div data-slot="prompt-tray-voice-bar" className={ptToolbar}>
      <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-1">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full bg-destructive motion-safe:animate-pulse"
        />
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {ptFormatClock(seconds)}
        </span>
        <VoiceWaveBars />
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={labels.voiceDiscard}
          className={ptIconBtn}
          onClick={onDiscard}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.voiceAttach}
          className={ptSendBtn}
          onClick={onAttach}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface PromptTrayToolbarProps {
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  plusOpen: boolean;
  plusMenuId: string;
  modelOpen: boolean;
  modelMenuId: string;
  voiceEnabled: boolean;
  activeMode: PromptTrayMode | undefined;
  activeModel: PromptTrayModel | undefined;
  web: boolean;
  think: boolean;
  busy: boolean;
  disabled: boolean;
  canSend: boolean;
  charCount: number;
  limit: number | undefined;
  labels: PromptTrayLabels;
  onTogglePlus: () => void;
  onStartVoice: () => void;
  onClearMode: () => void;
  onDisableWeb: () => void;
  onDisableThink: () => void;
  onToggleModel: () => void;
  onSend: () => void;
  onStop: () => void;
}

function ActiveModeChip({
  mode,
  ariaLabel,
  onClear,
}: {
  mode: PromptTrayMode;
  ariaLabel: string;
  onClear: () => void;
}) {
  return (
    <button type="button" aria-label={ariaLabel} className={ptModePill} onClick={onClear}>
      {mode.icon && (
        <span
          aria-hidden="true"
          className="inline-flex h-3.5 w-3.5 items-center justify-center"
          style={mode.color ? { color: mode.color } : undefined}
        >
          {mode.icon}
        </span>
      )}
      <span>{mode.label}</span>
    </button>
  );
}

function ActiveSwitchToggles(props: PromptTrayToolbarProps) {
  return (
    <>
      {props.web && (
        <button
          type="button"
          aria-label={props.labels.webSearchOnAria}
          className={ptIconBtnActive}
          onClick={props.onDisableWeb}
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {props.think && (
        <button
          type="button"
          aria-label={props.labels.extendedThinkingOnAria}
          className={ptIconBtnActive}
          onClick={props.onDisableThink}
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
}

function ToolbarLeftActions({ plusBtnRef, ...props }: PromptTrayToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <button
        ref={plusBtnRef}
        type="button"
        aria-label={props.labels.plusButton}
        aria-expanded={props.plusOpen}
        aria-controls={props.plusOpen ? props.plusMenuId : undefined}
        disabled={props.disabled}
        className={props.plusOpen ? ptIconBtnActive : ptIconBtn}
        onClick={props.onTogglePlus}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
      {props.voiceEnabled && (
        <button
          type="button"
          aria-label={props.labels.voiceButton}
          disabled={props.disabled || props.busy}
          className={ptIconBtn}
          onClick={props.onStartVoice}
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {props.activeMode && (
        <ActiveModeChip
          mode={props.activeMode}
          ariaLabel={props.labels.modeActiveAria(props.activeMode.label)}
          onClear={props.onClearMode}
        />
      )}
      <ActiveSwitchToggles plusBtnRef={plusBtnRef} {...props} />
    </div>
  );
}

function ModelTriggerButton({ modelBtnRef, ...props }: PromptTrayToolbarProps) {
  if (!props.activeModel) return null;
  return (
    <button
      ref={modelBtnRef}
      type="button"
      aria-label={props.labels.modelPickerAria(props.activeModel.name)}
      aria-haspopup="menu"
      aria-expanded={props.modelOpen}
      aria-controls={props.modelOpen ? props.modelMenuId : undefined}
      disabled={props.disabled}
      className={cn(ptModelBtn, props.modelOpen && "bg-muted")}
      onClick={props.onToggleModel}
    >
      {props.activeModel.icon && (
        <span aria-hidden="true" className="inline-flex h-4 w-4 items-center justify-center">
          {props.activeModel.icon}
        </span>
      )}
      <span>{props.activeModel.short ?? props.activeModel.name}</span>
      <ChevronDown
        className={cn(
          "h-3.5 w-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          props.modelOpen && "rotate-180",
        )}
        aria-hidden="true"
      />
    </button>
  );
}

function SendOrStopButton(props: PromptTrayToolbarProps) {
  if (props.busy) {
    return (
      <button
        type="button"
        aria-label={props.labels.stopButton}
        className={ptSendBtn}
        onClick={props.onStop}
      >
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={props.labels.sendButton}
      disabled={!props.canSend}
      className={ptSendBtn}
      onClick={props.onSend}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function PromptTrayToolbar(props: PromptTrayToolbarProps) {
  const showCounter = props.limit !== undefined && props.charCount >= props.limit * 0.9;
  const overLimit = props.limit !== undefined && props.charCount > props.limit;

  return (
    <div data-slot="prompt-tray-toolbar" className={ptToolbar}>
      <ToolbarLeftActions {...props} />
      <div className="flex items-center gap-1.5">
        {showCounter && props.limit !== undefined && (
          <span
            className={cn(
              "font-mono text-[11px] tabular-nums",
              overLimit ? "font-medium text-destructive" : "text-muted-foreground",
            )}
          >
            {props.charCount} / {props.limit}
          </span>
        )}
        <ModelTriggerButton {...props} />
        <SendOrStopButton {...props} />
      </div>
    </div>
  );
}
const EMPTY_FILES: readonly PromptTrayFile[] = [];

interface PromptTrayController {
  value: string;
  files: readonly PromptTrayFile[];
  modelId: string;
  modeId: string | null;
  web: boolean;
  think: boolean;
  setValue: (next: string) => void;
  setModelId: (next: string) => void;
  setModeId: (next: string | null) => void;
  setWeb: (next: boolean) => void;
  setThink: (next: boolean) => void;
  attachFiles: (incoming: readonly PromptTrayFile[]) => void;
  removeFile: (fileId: string) => void;
  sendNow: () => void;
  stopNow: () => void;
}

function usePtField<T>(
  controlled: T | undefined,
  initial: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [inner, setInner] = useState<T>(initial);
  const current = controlled !== undefined ? controlled : inner;
  const ref = useRef<T>(current);

  useEffect(() => {
    ref.current = current;
  }, [current]);

  const set = useCallback(
    (next: T) => {
      ref.current = next;
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );

  return { value: current, ref, set };
}

function usePtFileActions(
  filesField: ReturnType<typeof usePtField<readonly PromptTrayFile[]>>,
  onAttach: PromptTrayProps["onAttach"],
) {
  const { ref, set } = filesField;

  const removeFile = useCallback(
    (fileId: string) => {
      set(ref.current.filter((item) => item.id !== fileId));
    },
    [ref, set],
  );

  const attachFiles = useCallback(
    (incoming: readonly PromptTrayFile[]) => {
      if (incoming.length === 0) return;
      const prepared = incoming.map((item) => (onAttach ? { ...item, loading: true } : item));
      set([...ref.current, ...prepared]);
      if (!onAttach) return;

      for (const item of prepared) {
        Promise.resolve(onAttach(item))
          .then(() => {
            set(ref.current.map((cur) => (cur.id === item.id ? { ...cur, loading: false } : cur)));
          })
          .catch(() => {
            set(ref.current.filter((cur) => cur.id !== item.id));
          });
      }
    },
    [onAttach, ref, set],
  );

  return { attachFiles, removeFile };
}

function usePromptTrayState(props: PromptTrayProps): PromptTrayController {
  const val = usePtField(props.value, props.defaultValue ?? "", props.onValueChange);
  const fls = usePtField(props.files, props.defaultFiles ?? EMPTY_FILES, props.onFilesChange);
  const mdl = usePtField(
    props.model,
    props.defaultModel ?? props.models?.[0]?.id ?? "",
    props.onModelChange,
  );
  const mod = usePtField(props.mode, props.defaultMode ?? null, props.onModeChange);
  const web = usePtField(props.web, props.defaultWeb ?? false, props.onWebChange);
  const thk = usePtField(props.think, props.defaultThink ?? false, props.onThinkChange);
  const { attachFiles, removeFile } = usePtFileActions(fls, props.onAttach);

  const sendNow = useCallback(() => {
    const text = val.ref.current;
    const attached = fls.ref.current;
    const over = props.limit !== undefined && text.length > props.limit;
    if (props.busy || props.disabled || over) return;
    if (text.trim().length === 0 && attached.length === 0) return;

    props.onSend?.({
      text,
      files: attached,
      mode: mod.ref.current,
      model: mdl.ref.current,
      web: web.ref.current,
      think: thk.ref.current,
    });
    val.set("");
    fls.set(EMPTY_FILES);
  }, [fls, mdl.ref, mod.ref, props, thk.ref, val, web.ref]);

  const stopNow = useCallback(() => props.onStop?.(), [props]);

  return {
    value: val.value,
    files: fls.value,
    modelId: mdl.value,
    modeId: mod.value,
    web: web.value,
    think: thk.value,
    setValue: val.set,
    setModelId: mdl.set,
    setModeId: mod.set,
    setWeb: web.set,
    setThink: thk.set,
    attachFiles,
    removeFile,
    sendNow,
    stopNow,
  };
}

function usePromptTrayHandle(
  handleRef: Ref<PromptTrayHandle | null> | undefined,
  ctrl: PromptTrayController,
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  useImperativeHandle(
    handleRef,
    () => ({
      type: (text) => ctrl.setValue(text),
      attach: (files) => ctrl.attachFiles(files),
      mode: (id) => ctrl.setModeId(id),
      send: () => ctrl.sendNow(),
      stop: () => ctrl.stopNow(),
      focus: () => textareaRef.current?.focus(),
    }),
    [ctrl, textareaRef],
  );
}

/** 语音录制秒表（仅在 recording 为 true 时递增） */
function usePtVoiceTimer(recording: boolean): number {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => {
      window.clearInterval(id);
      setSeconds(0);
    };
  }, [recording]);

  return recording ? seconds : 0;
}

/** 深度思考耗时计时器（仅在 busy && think 时以 0.1s 精度递增） */
function usePtThinkingTimer(active: boolean): number {
  const [tenths, setTenths] = useState(0);

  useEffect(() => {
    if (!active) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      setTenths(Math.floor((Date.now() - startedAt) / 100));
    }, 100);
    return () => {
      window.clearInterval(id);
      setTenths(0);
    };
  }, [active]);

  return active ? tenths / 10 : 0;
}

function usePtClickOutside(
  containerRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
  active: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!active) return;
    const handlePointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const inRoot = containerRef.current?.contains(target) ?? false;
      const inPopover = popoverRef.current?.contains(target) ?? false;
      if (!inRoot && !inPopover) onClose();
    };
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [active, containerRef, onClose, popoverRef]);
}

interface PtFloatingPos {
  left: number;
  top?: number;
  bottom?: number;
}

function computeFloatingPos(
  anchor: HTMLElement,
  align: "left" | "right",
  width: number,
  estimatedHeight: number,
): PtFloatingPos {
  const rect = anchor.getBoundingClientRect();
  const gap = 6;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rawLeft = align === "right" ? rect.right - width : rect.left;
  const left = Math.max(8, Math.min(rawLeft, vw - width - 8));
  const spaceBelow = vh - rect.bottom - gap;
  const spaceAbove = rect.top - gap;
  if (spaceBelow < estimatedHeight && spaceAbove > spaceBelow) {
    return { left, bottom: Math.max(8, vh - rect.top + gap) };
  }
  return { left, top: rect.bottom + gap };
}

function usePtFloatingPosition(
  anchorRef: RefObject<HTMLElement | null>,
  open: boolean,
  align: "left" | "right",
  width: number,
  estimatedHeight: number,
): PtFloatingPos | null {
  const [pos, setPos] = useState<PtFloatingPos | null>(null);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      setPos(computeFloatingPos(anchor, align, width, estimatedHeight));
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      setPos(null);
    };
  }, [align, anchorRef, estimatedHeight, open, width]);

  return open ? pos : null;
}
function ptBrowserFilesToTrayFiles(list: FileList | readonly File[]): PromptTrayFile[] {
  const result: PromptTrayFile[] = [];
  for (const file of Array.from(list)) {
    result.push({
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      kind: file.type.startsWith("image/") ? "image" : "file",
      file,
    });
  }
  return result;
}

interface PtKeyHandlerContext {
  value: string;
  hasModels: boolean;
  plusOpen: boolean;
  modelOpen: boolean;
  recording: boolean;
  busy: boolean;
  closeMenus: () => void;
  setRecording: (value: boolean) => void;
  toggleModelMenu: () => void;
  openPlusMenu: () => void;
  triggerFiles: () => void;
  attachVoice: () => void;
  send: () => void;
  stop: () => void;
}

function handleEscapeKey(ctx: PtKeyHandlerContext) {
  if (ctx.plusOpen || ctx.modelOpen) ctx.closeMenus();
  else if (ctx.recording) ctx.setRecording(false);
  else if (ctx.busy) ctx.stop();
}

function handleShortcutKey(event: KeyboardEvent<HTMLTextAreaElement>, ctx: PtKeyHandlerContext) {
  if (event.key === "/" && ctx.hasModels) {
    event.preventDefault();
    ctx.toggleModelMenu();
    return true;
  }
  if (event.key.toLowerCase() === "u") {
    event.preventDefault();
    ctx.triggerFiles();
    return true;
  }
  return false;
}

function handleSubmitOrSlash(event: KeyboardEvent<HTMLTextAreaElement>, ctx: PtKeyHandlerContext) {
  if (event.key === "/" && ctx.value.length === 0 && !ctx.plusOpen) {
    event.preventDefault();
    ctx.openPlusMenu();
    return;
  }
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
  event.preventDefault();
  if (ctx.recording) ctx.attachVoice();
  else ctx.send();
}

function ptHandleComposerKeyDown(
  event: KeyboardEvent<HTMLTextAreaElement>,
  ctx: PtKeyHandlerContext,
) {
  if (event.key === "Escape") {
    handleEscapeKey(ctx);
    return;
  }
  if ((event.metaKey || event.ctrlKey) && handleShortcutKey(event, ctx)) return;
  handleSubmitOrSlash(event, ctx);
}

function ptHandleComposerPaste(
  event: ClipboardEvent<HTMLTextAreaElement>,
  labels: PromptTrayLabels,
  attachFiles: (files: readonly PromptTrayFile[]) => void,
) {
  const pastedFiles = event.clipboardData.files;
  if (pastedFiles.length > 0) {
    event.preventDefault();
    attachFiles(ptBrowserFilesToTrayFiles(pastedFiles));
    return;
  }
  const plain = event.clipboardData.getData("text/plain");
  const check = ptShouldFoldPaste(plain);
  if (!check.fold) return;
  event.preventDefault();
  attachFiles([
    {
      id: `paste-${Date.now()}`,
      name: labels.pastedTextName(check.lines),
      size: plain.length,
      kind: "paste",
      text: plain,
    },
  ]);
}
interface SwitchRowProps {
  icon: "web" | "think";
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function MenuSwitchRow({ icon, label, checked, onToggle }: SwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={ptMenuItem}
      onClick={onToggle}
    >
      <span className="flex min-w-0 items-center gap-2">
        {icon === "web" ? (
          <Globe
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0",
              checked ? "text-trail-strong" : "text-muted-foreground",
            )}
          />
        ) : (
          <Lightbulb
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0",
              checked ? "text-trail-strong" : "text-muted-foreground",
            )}
          />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span aria-hidden="true" className={checked ? ptSwitchTrackOn : ptSwitchTrackOff}>
        <span
          className={cn(
            "inline-block h-3 w-3 rounded-full bg-card shadow-2xs transition-transform",
            checked ? "translate-x-3.5" : "translate-x-0.5",
          )}
        />
      </span>
    </button>
  );
}

interface ModeOptionsProps {
  modes: readonly PromptTrayMode[];
  activeModeId: string | null;
  onSelectMode: (modeId: string) => void;
}

function ModeOptionsList({ modes, activeModeId, onSelectMode }: ModeOptionsProps) {
  if (modes.length === 0) return null;
  return (
    <div className="flex flex-col gap-0.5">
      {modes.map((mode) => (
        <button
          key={mode.id}
          type="button"
          className={cn(ptMenuItem, activeModeId === mode.id && "bg-muted")}
          onClick={() => onSelectMode(mode.id)}
        >
          <span className="flex min-w-0 items-center gap-2">
            {mode.icon && (
              <span
                aria-hidden="true"
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
                style={mode.color ? { color: mode.color } : undefined}
              >
                {mode.icon}
              </span>
            )}
            <span className="shrink-0 font-medium">{mode.label}</span>
            {mode.note && (
              <span className="truncate text-xs text-muted-foreground">{mode.note}</span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

function ptToFloatingStyle(pos: PtFloatingPos | null): CSSProperties {
  if (!pos) return { left: -9999, top: -9999, opacity: 0, pointerEvents: "none" };
  return {
    left: pos.left,
    top: pos.top,
    bottom: pos.bottom,
  };
}

function ptRenderInPortal(node: ReactNode): ReactNode {
  if (typeof document === "undefined") return null;
  return createPortal(node, document.body);
}

interface PromptTrayPlusMenuProps {
  id: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  modes: readonly PromptTrayMode[];
  activeModeId: string | null;
  web: boolean;
  think: boolean;
  labels: PromptTrayLabels;
  onSelectMode: (modeId: string) => void;
  onTriggerFiles: () => void;
  onToggleWeb: () => void;
  onToggleThink: () => void;
  onClose: () => void;
}

interface PlusUtilitiesProps {
  query: string;
  web: boolean;
  think: boolean;
  hasModesAbove: boolean;
  labels: PromptTrayLabels;
  onTriggerFiles: () => void;
  onToggleWeb: () => void;
  onToggleThink: () => void;
}

function PlusMenuUtilities(props: PlusUtilitiesProps) {
  const showFiles = ptMatchesQuery(props.query, props.labels.filesAction, "files", "upload");
  const showWeb = ptMatchesQuery(props.query, props.labels.webSearchLabel, "web", "search");
  const showThink = ptMatchesQuery(
    props.query,
    props.labels.extendedThinkingLabel,
    "think",
    "extended",
  );
  if (!showFiles && !showWeb && !showThink) return null;

  return (
    <>
      {props.hasModesAbove && <hr className="my-1 border-0 border-t border-border/70" />}
      {showFiles && (
        <button type="button" className={ptMenuItem} onClick={props.onTriggerFiles}>
          <span className="flex items-center gap-2">
            <Paperclip className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>{props.labels.filesAction}</span>
          </span>
          <kbd className="font-mono text-[11px] text-muted-foreground">
            {props.labels.filesShortcut}
          </kbd>
        </button>
      )}
      {showWeb && (
        <MenuSwitchRow
          icon="web"
          label={props.labels.webSearchLabel}
          checked={props.web}
          onToggle={props.onToggleWeb}
        />
      )}
      {showThink && (
        <MenuSwitchRow
          icon="think"
          label={props.labels.extendedThinkingLabel}
          checked={props.think}
          onToggle={props.onToggleThink}
        />
      )}
    </>
  );
}

function PlusMenuSearch({
  query,
  placeholder,
  onChange,
  onClose,
}: {
  query: string;
  placeholder: string;
  onChange: (value: string) => void;
  onClose: () => void;
}) {
  const searchRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => searchRef.current?.focus(), []);
  return (
    <div className="mb-1 flex items-center gap-2 border-b border-border/70 px-2 pb-1.5">
      <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        ref={searchRef}
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onClose();
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
    </div>
  );
}

function PromptTrayPlusMenu({ anchorRef, popoverRef, ...props }: PromptTrayPlusMenuProps) {
  const [query, setQuery] = useState("");
  const pos = usePtFloatingPosition(anchorRef, true, "left", 272, 280);
  const filteredModes = ptFilterModes(props.modes, query);
  const hasUtility =
    ptMatchesQuery(query, props.labels.filesAction, "files", "upload") ||
    ptMatchesQuery(query, props.labels.webSearchLabel, "web", "search") ||
    ptMatchesQuery(query, props.labels.extendedThinkingLabel, "think", "extended");

  return ptRenderInPortal(
    <div
      ref={popoverRef}
      id={props.id}
      data-slot="prompt-tray-plus-menu"
      aria-label={props.labels.plusMenuLabel}
      className={ptPopover}
      style={ptToFloatingStyle(pos)}
    >
      <PlusMenuSearch
        query={query}
        placeholder={props.labels.searchPlaceholder}
        onChange={setQuery}
        onClose={props.onClose}
      />
      <ModeOptionsList
        modes={filteredModes}
        activeModeId={props.activeModeId}
        onSelectMode={props.onSelectMode}
      />
      <PlusMenuUtilities
        query={query}
        web={props.web}
        think={props.think}
        hasModesAbove={filteredModes.length > 0}
        labels={props.labels}
        onTriggerFiles={props.onTriggerFiles}
        onToggleWeb={props.onToggleWeb}
        onToggleThink={props.onToggleThink}
      />
      {filteredModes.length === 0 && !hasUtility && (
        <p className="m-0 px-2.5 py-2 text-center text-xs text-muted-foreground">
          {props.labels.noSearchResults}
        </p>
      )}
    </div>,
  );
}
const PT_PASTE_CHAR_LIMIT = 1500;
const PT_PASTE_LINE_LIMIT = 30;

export const DEFAULT_PROMPT_TRAY_LABELS: PromptTrayLabels = {
  composerLabel: "提示词输入",
  placeholder: "输入问题，或键入 / 打开快捷操作",
  plusButton: "打开模式、文件与选项",
  plusMenuLabel: "添加到消息",
  searchPlaceholder: "搜索模式与选项…",
  noSearchResults: "无匹配选项",
  filesAction: "添加文件",
  filesShortcut: "⌘U",
  webSearchLabel: "联网搜索",
  webSearchOnAria: "联网搜索已开启，点击关闭",
  extendedThinkingLabel: "深度思考",
  extendedThinkingOnAria: "深度思考已开启，点击关闭",
  voiceButton: "录制语音备忘",
  voiceDiscard: "放弃语音",
  voiceAttach: "附加语音备忘",
  voiceNoteName: "语音备忘",
  modelPickerAria: (modelName) => `当前模型：${modelName}`,
  modeActiveAria: (modeLabel) => `${modeLabel}模式，点击清除`,
  sendButton: "发送",
  stopButton: "停止生成",
  removeFileAria: (fileName) => `移除 ${fileName}`,
  pastedTextName: (lines) => `粘贴文本 · ${lines} 行`,
  thinkingText: (modelName) => `${modelName} 正在思考`,
  shelfAriaLabel: "已附加文件托盘",
};

interface PtExtensionBadge {
  label: string;
  tone: PtBadgeTone;
}

const CODE_EXTS = new Set([
  "ts",
  "tsx",
  "js",
  "jsx",
  "py",
  "rs",
  "go",
  "json",
  "md",
  "css",
  "html",
]);
const SHEET_EXTS = new Set(["csv", "xls", "xlsx", "tsv"]);
const DOC_EXTS = new Set(["doc", "docx", "rtf", "pages"]);
const ZIP_EXTS = new Set(["zip", "tar", "gz", "7z", "rar"]);

function ptClassifyFileBadge(file: PromptTrayFile): PtExtensionBadge {
  if (file.kind === "paste") return { label: "TXT", tone: "txt" };
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return { label: "PDF", tone: "pdf" };
  if (SHEET_EXTS.has(ext)) return { label: ext.toUpperCase().slice(0, 3), tone: "sheet" };
  if (DOC_EXTS.has(ext)) return { label: "DOC", tone: "doc" };
  if (CODE_EXTS.has(ext)) return { label: ext.toUpperCase().slice(0, 3), tone: "code" };
  if (ZIP_EXTS.has(ext)) return { label: "ZIP", tone: "zip" };
  return { label: (ext || "FILE").toUpperCase().slice(0, 3), tone: "txt" };
}

function ptFormatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ptFormatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function ptFileTooltip(file: PromptTrayFile): string {
  if (file.kind === "voice") {
    return `${file.name} · ${Math.max(1, Math.round(file.duration ?? 0))}s`;
  }
  const badge = ptClassifyFileBadge(file);
  if (file.size <= 0) return `${file.name} (${badge.label})`;
  return `${file.name} · ${badge.label}, ${ptFormatBytes(file.size)}`;
}

function ptShouldFoldPaste(text: string): { fold: boolean; lines: number } {
  const lines = text.split(/\r?\n/).length;
  return {
    fold: text.length > PT_PASTE_CHAR_LIMIT || lines > PT_PASTE_LINE_LIMIT,
    lines,
  };
}

interface PtModelGroup {
  group: string;
  items: readonly PromptTrayModel[];
}

function ptGroupModels(models: readonly PromptTrayModel[]): readonly PtModelGroup[] {
  const groups: PtModelGroup[] = [];
  const byName = new Map<string, PromptTrayModel[]>();
  for (const item of models) {
    const key = item.group ?? "";
    const existing = byName.get(key);
    if (existing) {
      existing.push(item);
    } else {
      const list = [item];
      byName.set(key, list);
      groups.push({ group: key, items: list });
    }
  }
  return groups;
}

function ptMatchesQuery(query: string, ...fields: (string | undefined)[]): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return fields.some((field) => field?.toLowerCase().includes(normalized));
}

function ptFilterModes(modes: readonly PromptTrayMode[], query: string): readonly PromptTrayMode[] {
  return modes.filter((mode) => ptMatchesQuery(query, mode.label, mode.note, mode.id));
}
function ModelMenuItem({
  model,
  selected,
  onSelect,
}: {
  model: PromptTrayModel;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      className={cn(ptMenuItem, selected && "bg-muted font-medium")}
      onClick={onSelect}
    >
      <span className="flex min-w-0 items-center gap-2">
        {model.icon && (
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
          >
            {model.icon}
          </span>
        )}
        <span className="truncate">{model.name}</span>
      </span>
      {selected && <Check className="h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />}
    </button>
  );
}

interface ModelMenuProps {
  id: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  models: readonly PromptTrayModel[];
  activeModelId: string;
  onSelect: (modelId: string) => void;
}

function PromptTrayModelMenu({
  id,
  anchorRef,
  popoverRef,
  models,
  activeModelId,
  onSelect,
}: ModelMenuProps) {
  const groups = ptGroupModels(models);
  const pos = usePtFloatingPosition(anchorRef, true, "right", 228, 260);

  return ptRenderInPortal(
    <div
      ref={popoverRef}
      id={id}
      role="menu"
      data-slot="prompt-tray-model-menu"
      className={ptModelPopover}
      style={ptToFloatingStyle(pos)}
    >
      {groups.map((group, groupIdx) => (
        <div key={group.group || `g-${groupIdx}`}>
          {groupIdx > 0 && <hr className="my-1 border-0 border-t border-border/70" />}
          {group.items.map((model) => (
            <ModelMenuItem
              key={model.id}
              model={model}
              selected={model.id === activeModelId}
              onSelect={() => onSelect(model.id)}
            />
          ))}
        </div>
      ))}
    </div>,
  );
}

interface PromptTrayPopoversProps {
  plusOpen: boolean;
  modelOpen: boolean;
  plusMenuId: string;
  modelMenuId: string;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  modes: readonly PromptTrayMode[];
  models: readonly PromptTrayModel[];
  activeModelId: string;
  ctrl: PromptTrayController;
  labels: PromptTrayLabels;
  onCloseMenus: () => void;
  onTriggerFiles: () => void;
  onFocusTextarea: () => void;
}

function PromptTrayPopovers({
  plusBtnRef,
  modelBtnRef,
  popoverRef,
  ...p
}: PromptTrayPopoversProps) {
  const finish = () => {
    p.onCloseMenus();
    p.onFocusTextarea();
  };

  if (p.plusOpen) {
    return (
      <PromptTrayPlusMenu
        id={p.plusMenuId}
        anchorRef={plusBtnRef}
        popoverRef={popoverRef}
        modes={p.modes}
        activeModeId={p.ctrl.modeId}
        web={p.ctrl.web}
        think={p.ctrl.think}
        labels={p.labels}
        onSelectMode={(modeId) => {
          p.ctrl.setModeId(modeId);
          finish();
        }}
        onTriggerFiles={() => {
          p.onCloseMenus();
          p.onTriggerFiles();
        }}
        onToggleWeb={() => p.ctrl.setWeb(!p.ctrl.web)}
        onToggleThink={() => p.ctrl.setThink(!p.ctrl.think)}
        onClose={finish}
      />
    );
  }
  if (!p.modelOpen || p.models.length === 0) return null;
  return (
    <PromptTrayModelMenu
      id={p.modelMenuId}
      anchorRef={modelBtnRef}
      popoverRef={popoverRef}
      models={p.models}
      activeModelId={p.activeModelId}
      onSelect={(modelId) => {
        p.ctrl.setModelId(modelId);
        finish();
      }}
    />
  );
}
interface PromptTraySheetProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  ctrl: PromptTrayController;
  labels: PromptTrayLabels;
  placeholder: string;
  busy: boolean;
  disabled: boolean;
  canSend: boolean;
  recording: boolean;
  voiceSeconds: number;
  voiceEnabled: boolean;
  plusOpen: boolean;
  modelOpen: boolean;
  plusMenuId: string;
  modelMenuId: string;
  activeMode: PromptTrayMode | undefined;
  activeModel: PromptTrayModel | undefined;
  hasModels: boolean;
  limit: number | undefined;
  closeMenus: () => void;
  setRecording: (v: boolean) => void;
  onTogglePlus: () => void;
  onToggleModel: () => void;
  onTriggerFiles: () => void;
  onAttachVoice: () => void;
  onFocusTextarea: () => void;
}

function PromptTraySheetFooter({ plusBtnRef, modelBtnRef, ...p }: PromptTraySheetProps) {
  if (p.recording) {
    return (
      <PromptTrayVoiceBar
        seconds={p.voiceSeconds}
        labels={p.labels}
        onDiscard={() => {
          p.setRecording(false);
          p.onFocusTextarea();
        }}
        onAttach={p.onAttachVoice}
      />
    );
  }
  return (
    <PromptTrayToolbar
      plusBtnRef={plusBtnRef}
      modelBtnRef={modelBtnRef}
      plusOpen={p.plusOpen}
      plusMenuId={p.plusMenuId}
      modelOpen={p.modelOpen}
      modelMenuId={p.modelMenuId}
      voiceEnabled={p.voiceEnabled}
      activeMode={p.activeMode}
      activeModel={p.activeModel}
      web={p.ctrl.web}
      think={p.ctrl.think}
      busy={p.busy}
      disabled={p.disabled}
      canSend={p.canSend}
      charCount={p.ctrl.value.length}
      limit={p.limit}
      labels={p.labels}
      onTogglePlus={p.onTogglePlus}
      onStartVoice={() => {
        p.closeMenus();
        p.setRecording(true);
      }}
      onClearMode={() => p.ctrl.setModeId(null)}
      onDisableWeb={() => p.ctrl.setWeb(false)}
      onDisableThink={() => p.ctrl.setThink(false)}
      onToggleModel={p.onToggleModel}
      onSend={p.ctrl.sendNow}
      onStop={p.ctrl.stopNow}
    />
  );
}

function PromptTraySheet({ textareaRef, ...p }: PromptTraySheetProps) {
  return (
    <div data-slot="prompt-tray-sheet" className={ptSheet}>
      <textarea
        ref={textareaRef}
        rows={2}
        value={p.ctrl.value}
        disabled={p.disabled || p.busy}
        placeholder={p.placeholder}
        aria-label={p.labels.composerLabel}
        className={ptTextarea}
        onChange={(e) => p.ctrl.setValue(e.target.value)}
        onKeyDown={(e) =>
          ptHandleComposerKeyDown(e, {
            value: p.ctrl.value,
            hasModels: p.hasModels,
            plusOpen: p.plusOpen,
            modelOpen: p.modelOpen,
            recording: p.recording,
            busy: p.busy,
            closeMenus: p.closeMenus,
            setRecording: p.setRecording,
            toggleModelMenu: p.onToggleModel,
            openPlusMenu: p.onTogglePlus,
            triggerFiles: p.onTriggerFiles,
            attachVoice: p.onAttachVoice,
            send: p.ctrl.sendNow,
            stop: p.ctrl.stopNow,
          })
        }
        onPaste={(e) => ptHandleComposerPaste(e, p.labels, p.ctrl.attachFiles)}
      />
      <PromptTraySheetFooter textareaRef={textareaRef} {...p} />
    </div>
  );
}

interface PromptTrayFrameProps {
  props: PromptTrayProps;
  ctrl: PromptTrayController;
  labels: PromptTrayLabels;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  plusMenuId: string;
  modelMenuId: string;
  plusOpen: boolean;
  modelOpen: boolean;
  recording: boolean;
  dragOver: boolean;
  voiceSeconds: number;
  thinkingSeconds: number;
  activeModel: PromptTrayModel | undefined;
  activeMode: PromptTrayMode | undefined;
  hasModels: boolean;
  closeMenus: () => void;
  setRecording: (v: boolean) => void;
  onTogglePlus: () => void;
  onToggleModel: () => void;
  onTriggerFiles: () => void;
  onAttachVoice: () => void;
  onFocusTextarea: () => void;
}

function resolveCanSend(props: PromptTrayProps, value: string, fileCount: number): boolean {
  if (props.busy || props.disabled) return false;
  if (props.limit !== undefined && value.length > props.limit) return false;
  return value.trim().length > 0 || fileCount > 0;
}

function toSheetProps(f: PromptTrayFrameProps): PromptTraySheetProps {
  return {
    textareaRef: f.textareaRef,
    plusBtnRef: f.plusBtnRef,
    modelBtnRef: f.modelBtnRef,
    ctrl: f.ctrl,
    labels: f.labels,
    placeholder: f.activeMode?.placeholder ?? f.props.placeholder ?? f.labels.placeholder,
    busy: Boolean(f.props.busy),
    disabled: Boolean(f.props.disabled),
    canSend: resolveCanSend(f.props, f.ctrl.value, f.ctrl.files.length),
    recording: f.recording,
    voiceSeconds: f.voiceSeconds,
    voiceEnabled: f.props.voice !== false,
    plusOpen: f.plusOpen,
    modelOpen: f.modelOpen,
    plusMenuId: f.plusMenuId,
    modelMenuId: f.modelMenuId,
    activeMode: f.activeMode,
    activeModel: f.activeModel,
    hasModels: f.hasModels,
    limit: f.props.limit,
    closeMenus: f.closeMenus,
    setRecording: f.setRecording,
    onTogglePlus: f.onTogglePlus,
    onToggleModel: f.onToggleModel,
    onTriggerFiles: f.onTriggerFiles,
    onAttachVoice: f.onAttachVoice,
    onFocusTextarea: f.onFocusTextarea,
  };
}

function PromptTrayFrame(f: PromptTrayFrameProps) {
  const frameClass = cn(
    ptTrayBase,
    f.ctrl.files.length > 0 ? ptTrayWithFiles : ptTrayEmpty,
    f.dragOver && ptTrayDragActive,
  );

  return (
    <div className={frameClass}>
      <PromptTrayShelf
        files={f.ctrl.files}
        labels={f.labels}
        onRemove={f.ctrl.removeFile}
        onFocusComposer={f.onFocusTextarea}
      />
      <PromptTraySheet {...toSheetProps(f)} />
      {f.props.busy && (
        <PromptTrayThinkingRow
          modelLabel={f.activeModel?.short ?? f.activeModel?.name ?? "AI"}
          showTimer={f.ctrl.think}
          elapsedSeconds={f.thinkingSeconds}
          labels={f.labels}
        />
      )}
    </div>
  );
}

function HiddenFileInput({
  inputRef,
  onFiles,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onFiles: (files: ReturnType<typeof ptBrowserFilesToTrayFiles>) => void;
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      multiple
      tabIndex={-1}
      aria-hidden="true"
      className="hidden"
      onChange={(e) => {
        if (e.target.files?.length) onFiles(ptBrowserFilesToTrayFiles(e.target.files));
        e.target.value = "";
      }}
    />
  );
}
function ImageFileGlyph({ url }: { url?: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt=""
        aria-hidden="true"
        className="h-[18px] w-[18px] shrink-0 rounded-[4px] border border-border/80 object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[18px] w-[18px] shrink-0 flex-col justify-between overflow-hidden rounded-[4px] border border-border/80 bg-muted/70 p-[2px]"
    >
      <span className="h-[4px] w-full rounded-[1px] bg-border" />
      <ImageIcon className="mx-auto h-2.5 w-2.5 text-muted-foreground" />
    </span>
  );
}

function PromptTrayFileGlyph({ file }: { file: PromptTrayFile }) {
  if (file.kind === "image") return <ImageFileGlyph url={file.url} />;

  if (file.kind === "voice") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center gap-[1.5px] rounded-[4px] bg-trail-soft text-trail-strong"
      >
        <span className="h-1.5 w-[2px] rounded-full bg-current" />
        <span className="h-3 w-[2px] rounded-full bg-current" />
        <span className="h-2 w-[2px] rounded-full bg-current" />
      </span>
    );
  }

  const badge = ptClassifyFileBadge(file);
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[18px] w-[16px] shrink-0 items-end justify-center overflow-hidden rounded-[3px] border border-border/80 bg-card shadow-2xs"
    >
      <span className="absolute top-0 right-0 h-[4px] w-[4px] rounded-bl-[2px] bg-border/80" />
      <span
        className={cn(
          "mb-[2px] rounded-[2px] px-[2px] py-[1px] font-mono text-[6px] leading-none font-bold tracking-tight",
          ptBadgeColorClass(badge.tone),
        )}
      >
        {badge.label}
      </span>
    </span>
  );
}

interface PillItemProps {
  file: PromptTrayFile;
  index: number;
  removeLabel: string;
  onRemove: () => void;
  onRegister: (index: number, el: HTMLButtonElement | null) => void;
  onNavigate: (index: number, event: KeyboardEvent<HTMLButtonElement>) => void;
}

function PromptTrayFilePill({
  file,
  index,
  removeLabel,
  onRemove,
  onRegister,
  onNavigate,
}: PillItemProps) {
  return (
    <li className={ptPill} title={ptFileTooltip(file)} data-slot="prompt-tray-file">
      <button
        ref={(el) => onRegister(index, el)}
        type="button"
        className="flex min-w-0 flex-1 items-center gap-1.5 text-left focus:outline-none"
        onKeyDown={(event) => onNavigate(index, event)}
      >
        <PromptTrayFileGlyph file={file} />
        <span className="truncate text-[12.5px] font-medium text-foreground">{file.name}</span>
      </button>
      <button type="button" aria-label={removeLabel} className={ptPillRemove} onClick={onRemove}>
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
      {file.loading && (
        <span
          aria-hidden="true"
          data-slot="prompt-tray-file-loading"
          className="absolute right-1.5 bottom-0 left-1.5 h-[2px] rounded-full bg-trail motion-safe:animate-pulse"
        />
      )}
    </li>
  );
}

interface PromptTrayShelfProps {
  files: readonly PromptTrayFile[];
  labels: PromptTrayLabels;
  onRemove: (fileId: string) => void;
  onFocusComposer: () => void;
}

interface PillKeyContext {
  index: number;
  files: readonly PromptTrayFile[];
  pillMap: Map<number, HTMLButtonElement>;
  onRemove: (fileId: string) => void;
  onFocusComposer: () => void;
}

function removePillAt(ctx: PillKeyContext) {
  const target = ctx.files[ctx.index];
  if (!target) return;
  ctx.onRemove(target.id);
  if (ctx.files.length <= 1) ctx.onFocusComposer();
  else ctx.pillMap.get(Math.max(0, ctx.index - 1))?.focus();
}

function handlePillKeyDown(event: KeyboardEvent<HTMLButtonElement>, ctx: PillKeyContext) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    ctx.pillMap.get(Math.min(ctx.files.length - 1, ctx.index + 1))?.focus();
    return;
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    ctx.pillMap.get(Math.max(0, ctx.index - 1))?.focus();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "Escape") {
    event.preventDefault();
    ctx.onFocusComposer();
    return;
  }
  if (event.key === "Backspace" || event.key === "Delete") {
    event.preventDefault();
    removePillAt(ctx);
  }
}

function PromptTrayShelf({ files, labels, onRemove, onFocusComposer }: PromptTrayShelfProps) {
  const pillRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const register = (index: number, el: HTMLButtonElement | null) => {
    if (el) pillRefs.current.set(index, el);
    else pillRefs.current.delete(index);
  };

  return (
    <div
      data-slot="prompt-tray-shelf"
      className={cn(ptShelfOuter, files.length > 0 ? ptShelfOpen : ptShelfClosed)}
    >
      <div className="min-h-0 overflow-hidden">
        {files.length > 0 && (
          <ul
            aria-label={labels.shelfAriaLabel}
            className="m-0 flex list-none items-center gap-1 overflow-x-auto px-0 pt-0 pb-1"
          >
            {files.map((file, index) => (
              <PromptTrayFilePill
                key={file.id}
                file={file}
                index={index}
                removeLabel={labels.removeFileAria(file.name)}
                onRemove={() => onRemove(file.id)}
                onRegister={register}
                onNavigate={(idx, e) =>
                  handlePillKeyDown(e, {
                    index: idx,
                    files,
                    pillMap: pillRefs.current,
                    onRemove,
                    onFocusComposer,
                  })
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const DOT_MATRIX = [0, 1, 2, 3, 4, 5, 6, 7, 8];

function PromptTrayThinkingRow({
  modelLabel,
  showTimer,
  elapsedSeconds,
  labels,
}: {
  modelLabel: string;
  showTimer: boolean;
  elapsedSeconds: number;
  labels: PromptTrayLabels;
}) {
  return (
    <output data-slot="prompt-tray-thinking" className={ptThinkingRow}>
      <span aria-hidden="true" className="grid h-3.5 w-3.5 shrink-0 grid-cols-3 gap-[2px] p-[1px]">
        {DOT_MATRIX.map((idx) => (
          <span
            key={idx}
            className="h-[2.5px] w-[2.5px] rounded-full bg-muted-foreground/75 motion-safe:animate-pulse"
            style={{ animationDelay: `${(idx % 4) * 140}ms` }}
          />
        ))}
      </span>
      <span className="font-medium text-foreground">{labels.thinkingText(modelLabel)}</span>
      {showTimer && (
        <span data-testid="prompt-tray-thinking-timer" className="font-mono tabular-nums">
          · {elapsedSeconds.toFixed(1)}s
        </span>
      )}
    </output>
  );
}
const EMPTY_MODELS: readonly PromptTrayModel[] = [];
const EMPTY_MODES: readonly PromptTrayMode[] = [];

function nativePtDivProps(props: PromptTrayProps) {
  const {
    handleRef: _handleRef,
    models: _models,
    model: _model,
    defaultModel: _defaultModel,
    onModelChange: _onModelChange,
    modes: _modes,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    files: _files,
    defaultFiles: _defaultFiles,
    onFilesChange: _onFilesChange,
    web: _web,
    defaultWeb: _defaultWeb,
    onWebChange: _onWebChange,
    think: _think,
    defaultThink: _defaultThink,
    onThinkChange: _onThinkChange,
    placeholder: _placeholder,
    limit: _limit,
    busy: _busy,
    disabled: _disabled,
    voice: _voice,
    onSend: _onSend,
    onStop: _onStop,
    onAttach: _onAttach,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useAutoResizeTextarea(ref: RefObject<HTMLTextAreaElement | null>, value: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = value.length === 0 ? "52px" : "auto";
    el.style.height = `${Math.min(220, Math.max(52, el.scrollHeight))}px`;
  }, [ref, value]);
}

function usePromptTrayMenus(
  rootRef: RefObject<HTMLDivElement | null>,
  popoverRef: RefObject<HTMLDivElement | null>,
) {
  const [plusOpen, setPlusOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const closeMenus = useCallback(() => {
    setPlusOpen(false);
    setModelOpen(false);
  }, []);
  const togglePlus = useCallback(() => {
    setModelOpen(false);
    setPlusOpen((open) => !open);
  }, []);
  const toggleModel = useCallback(() => {
    setPlusOpen(false);
    setModelOpen((open) => !open);
  }, []);
  usePtClickOutside(rootRef, popoverRef, plusOpen || modelOpen, closeMenus);
  return { plusOpen, modelOpen, closeMenus, togglePlus, toggleModel };
}

function usePromptTrayUi(
  props: PromptTrayProps,
  rootRef: RefObject<HTMLDivElement | null>,
  popoverRef: RefObject<HTMLDivElement | null>,
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const models = props.models ?? EMPTY_MODELS;
  const modes = props.modes ?? EMPTY_MODES;
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_TRAY_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = usePromptTrayState(props);
  const menus = usePromptTrayMenus(rootRef, popoverRef);
  const [recording, setRecording] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  usePromptTrayHandle(props.handleRef, ctrl, textareaRef);
  useAutoResizeTextarea(textareaRef, ctrl.value);
  const voiceSeconds = usePtVoiceTimer(recording);
  const thinkingSeconds = usePtThinkingTimer(Boolean(props.busy) && ctrl.think);
  const focusTextarea = useCallback(() => textareaRef.current?.focus(), [textareaRef]);
  const attachVoice = useCallback(() => {
    ctrl.attachFiles([buildVoiceFile(labels.voiceNoteName, voiceSeconds)]);
    setRecording(false);
    focusTextarea();
  }, [ctrl, focusTextarea, labels.voiceNoteName, voiceSeconds]);

  return {
    models,
    modes,
    labels,
    ctrl,
    ...menus,
    recording,
    setRecording,
    dragOver,
    setDragOver,
    voiceSeconds,
    thinkingSeconds,
    focusTextarea,
    attachVoice,
  };
}

function createDropHandlers(
  disabled: boolean,
  setDragOver: (v: boolean) => void,
  attachFiles: (files: ReturnType<typeof ptBrowserFilesToTrayFiles>) => void,
) {
  return {
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!disabled) setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      if (!disabled && e.dataTransfer.files.length > 0) {
        attachFiles(ptBrowserFilesToTrayFiles(e.dataTransfer.files));
      }
    },
  };
}

function buildVoiceFile(name: string, seconds: number) {
  return {
    id: `voice-${Date.now()}`,
    name,
    size: 0,
    kind: "voice" as const,
    duration: Math.max(1, seconds),
  };
}

interface TrayBodyProps {
  ui: ReturnType<typeof usePromptTrayUi>;
  props: PromptTrayProps;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
}

function PromptTrayBody({
  ui,
  props,
  textareaRef,
  fileInputRef,
  plusBtnRef,
  modelBtnRef,
  popoverRef,
}: TrayBodyProps) {
  const plusMenuId = useId();
  const modelMenuId = useId();
  const activeModel = ui.models.find((m) => m.id === ui.ctrl.modelId) ?? ui.models[0];
  const activeMode = ui.modes.find((m) => m.id === ui.ctrl.modeId);
  const triggerFiles = () => fileInputRef.current?.click();

  return (
    <>
      <HiddenFileInput inputRef={fileInputRef} onFiles={ui.ctrl.attachFiles} />
      <PromptTrayFrame
        {...ui}
        props={props}
        textareaRef={textareaRef}
        plusBtnRef={plusBtnRef}
        modelBtnRef={modelBtnRef}
        plusMenuId={plusMenuId}
        modelMenuId={modelMenuId}
        activeModel={activeModel}
        activeMode={activeMode}
        hasModels={ui.models.length > 0}
        onTogglePlus={ui.togglePlus}
        onToggleModel={ui.toggleModel}
        onTriggerFiles={triggerFiles}
        onAttachVoice={ui.attachVoice}
        onFocusTextarea={ui.focusTextarea}
      />
      <PromptTrayPopovers
        {...ui}
        plusBtnRef={plusBtnRef}
        modelBtnRef={modelBtnRef}
        popoverRef={popoverRef}
        plusMenuId={plusMenuId}
        modelMenuId={modelMenuId}
        activeModelId={activeModel?.id ?? ""}
        onCloseMenus={ui.closeMenus}
        onTriggerFiles={triggerFiles}
        onFocusTextarea={ui.focusTextarea}
      />
    </>
  );
}

export function PromptTray(props: PromptTrayProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const plusBtnRef = useRef<HTMLButtonElement | null>(null);
  const modelBtnRef = useRef<HTMLButtonElement | null>(null);
  const ui = usePromptTrayUi(props, rootRef, popoverRef, textareaRef);
  const dropHandlers = createDropHandlers(
    Boolean(props.disabled),
    ui.setDragOver,
    ui.ctrl.attachFiles,
  );

  return (
    <div
      ref={rootRef}
      data-slot="prompt-tray"
      data-files={ui.ctrl.files.length > 0 ? "true" : undefined}
      data-busy={props.busy ? "true" : undefined}
      className={cn(ptRoot, props.className)}
      {...dropHandlers}
      {...nativePtDivProps(props)}
    >
      <PromptTrayBody
        ui={ui}
        props={props}
        textareaRef={textareaRef}
        fileInputRef={fileInputRef}
        plusBtnRef={plusBtnRef}
        modelBtnRef={modelBtnRef}
        popoverRef={popoverRef}
      />
    </div>
  );
}
/** 托盘附件类型 */
type PromptTrayFileKind = "file" | "image" | "voice" | "paste";

/** 托盘上的单个附件条目 */
interface PromptTrayFile {
  id: string;
  name: string;
  size: number;
  kind: PromptTrayFileKind;
  url?: string;
  file?: File;
  text?: string;
  duration?: number;
  loading?: boolean;
}

/** 模型选择器中的模型条目 */
interface PromptTrayModel {
  id: string;
  name: string;
  short?: string;
  icon?: ReactNode;
  group?: string;
}

/** `+` 菜单中的工作模式条目 */
interface PromptTrayMode {
  id: string;
  label: string;
  note?: string;
  /** 模式色调（支持 CSS 颜色或 --ui-* Token，如 "var(--ui-trail-strong)"） */
  color?: string;
  placeholder?: string;
  icon?: ReactNode;
}

/** 发送时交付给消费方的完整消息载荷 */
interface PromptTrayMessage {
  text: string;
  files: readonly PromptTrayFile[];
  mode: string | null;
  model: string;
  web: boolean;
  think: boolean;
}

/** 命令式控制句柄 */
interface PromptTrayHandle {
  type: (text: string) => void;
  attach: (files: readonly PromptTrayFile[]) => void;
  mode: (id: string | null) => void;
  send: () => void;
  stop: () => void;
  focus: () => void;
}

/** 组件内部全部可见文案（支持国际化覆盖） */
interface PromptTrayLabels {
  composerLabel: string;
  placeholder: string;
  plusButton: string;
  plusMenuLabel: string;
  searchPlaceholder: string;
  noSearchResults: string;
  filesAction: string;
  filesShortcut: string;
  webSearchLabel: string;
  webSearchOnAria: string;
  extendedThinkingLabel: string;
  extendedThinkingOnAria: string;
  voiceButton: string;
  voiceDiscard: string;
  voiceAttach: string;
  voiceNoteName: string;
  modelPickerAria: (modelName: string) => string;
  modeActiveAria: (modeLabel: string) => string;
  sendButton: string;
  stopButton: string;
  removeFileAria: (fileName: string) => string;
  pastedTextName: (lines: number) => string;
  thinkingText: (modelName: string) => string;
  shelfAriaLabel: string;
}

interface PromptTrayProps extends Omit<ComponentProps<"div">, "onSubmit"> {
  handleRef?: Ref<PromptTrayHandle | null>;
  models?: readonly PromptTrayModel[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (modelId: string) => void;
  modes?: readonly PromptTrayMode[];
  mode?: string | null;
  defaultMode?: string | null;
  onModeChange?: (modeId: string | null) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  files?: readonly PromptTrayFile[];
  defaultFiles?: readonly PromptTrayFile[];
  onFilesChange?: (files: readonly PromptTrayFile[]) => void;
  web?: boolean;
  defaultWeb?: boolean;
  onWebChange?: (enabled: boolean) => void;
  think?: boolean;
  defaultThink?: boolean;
  onThinkChange?: (enabled: boolean) => void;
  placeholder?: string;
  limit?: number;
  busy?: boolean;
  disabled?: boolean;
  voice?: boolean;
  onSend?: (message: PromptTrayMessage) => void;
  onStop?: () => void;
  onAttach?: (file: PromptTrayFile) => void | Promise<void>;
  labels?: Partial<PromptTrayLabels>;
}
const ptRoot = "relative w-full text-[13px] leading-[1.45] text-foreground";

const ptTrayBase =
  "relative border border-border/80 bg-muted/65 p-1 transition-[border-radius] duration-(--ui-duration-normal) motion-reduce:transition-none";

const ptTrayEmpty = "rounded-[20px]";

const ptTrayWithFiles = "rounded-t-[14px] rounded-b-[20px]";

const ptTrayDragActive = "border-trail bg-trail-soft/45";

const ptShelfOuter =
  "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none";

const ptShelfOpen = "grid-rows-[1fr] opacity-100";

const ptShelfClosed = "grid-rows-[0fr] opacity-0";

const ptPill =
  "group relative flex h-8 max-w-[224px] shrink-0 items-center gap-1.5 overflow-hidden rounded-[10px] border border-border/80 bg-card pr-1 pl-2 text-left shadow-2xs transition-colors hover:border-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

const ptPillRemove =
  "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

const ptSheet =
  "relative flex flex-col rounded-[16px] border border-border/80 bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors focus-within:border-border";

const ptTextarea =
  "max-h-[220px] min-h-[52px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-[13.5px] leading-[22px] text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

const ptToolbar = "flex flex-wrap items-center justify-between gap-2 px-2.5 pt-1.5 pb-2";

const ptIconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

const ptIconBtnActive =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg bg-trail-soft/70 text-trail-strong transition-colors hover:bg-trail-soft focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

const ptModePill =
  "inline-flex h-7 items-center gap-1.5 rounded-lg border border-border/70 bg-muted/60 px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

const ptModelBtn =
  "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

const ptSendBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-foreground text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const ptPopover =
  "fixed z-[var(--ui-z-popover)] w-[272px] max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg";

const ptModelPopover =
  "fixed z-[var(--ui-z-popover)] w-[228px] max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg";

const ptMenuItem =
  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

const ptSwitchTrackOff =
  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full bg-border transition-colors";

const ptSwitchTrackOn =
  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full bg-trail-strong transition-colors";

const ptThinkingRow = "flex items-center gap-2 px-3 pt-2 pb-1 text-xs text-muted-foreground";

type PtBadgeTone = "pdf" | "doc" | "sheet" | "code" | "zip" | "txt";

function ptBadgeColorClass(tone: PtBadgeTone): string {
  switch (tone) {
    case "pdf":
      return "bg-destructive-soft text-destructive";
    case "doc":
      return "bg-trail-soft text-trail-strong";
    case "sheet":
      return "bg-success-soft text-success";
    case "code":
      return "bg-info-soft text-info";
    default:
      return "bg-muted text-muted-foreground";
  }
}
const isExternalMenuHandlingKey = (event: KeyboardEvent<HTMLTextAreaElement>): boolean =>
  event.nativeEvent.isComposing ||
  event.defaultPrevented ||
  event.nativeEvent.defaultPrevented ||
  event.currentTarget.getAttribute("aria-expanded") === "true";

const dispatchPromptAction = (
  props: PromptInputProps,
  trimmed: string,
  canQueue: boolean,
  canSubmit: boolean,
  clearInner: () => void,
) => {
  if (canQueue) {
    props.onQueue?.(trimmed);
    if (props.value === undefined) clearInner();
    return;
  }
  if (!canSubmit) return;
  props.onSubmit?.(trimmed);
  if (props.value === undefined) clearInner();
};

const resolveSlashState = (
  editable: boolean,
  text: string,
  commands: PromptSlashCommand[] | undefined,
  dismissedSlashText: string | null,
  slashIdx: number,
) => {
  if (!editable || dismissedSlashText === text) return { matchedSlash: [], safeSlashIdx: 0 };
  const matchedSlash = matchSlashCommands(text, commands ?? []);
  const safeSlashIdx = matchedSlash.length > 0 ? slashIdx % matchedSlash.length : 0;
  return { matchedSlash, safeSlashIdx };
};

const resolveSubmitFlags = (
  props: PromptInputProps,
  editable: boolean,
  hasText: boolean,
  status: NonNullable<PromptInputProps["status"]>,
) => ({
  canSubmit: editable && hasText && status === "idle" && Boolean(props.onSubmit),
  canQueue: editable && hasText && status === "streaming" && Boolean(props.onQueue),
  hasSubmitAction: Boolean(props.onSubmit || props.onQueue),
});

const derivePromptState = (
  props: PromptInputProps,
  inner: string,
  slashIdx: number,
  dismissedSlashText: string | null,
) => {
  const text = props.value ?? inner;
  const status = props.status ?? "idle";
  const disabled = Boolean(props.disabled) || status === "disabled";
  const readOnly = Boolean(props.readOnly);
  const editable = !disabled && !readOnly;
  const trimmed = text.trim();
  const slash = resolveSlashState(
    editable,
    text,
    props.slashCommands,
    dismissedSlashText,
    slashIdx,
  );
  return {
    text,
    status,
    disabled,
    readOnly,
    trimmed,
    ...resolveSubmitFlags(props, editable, trimmed.length > 0, status),
    ...slash,
  };
};

const useSelectedModel = (props: PromptInputProps) => {
  const [innerModel, setInnerModel] = useState(props.defaultSelectedModel ?? props.models?.[0]?.id);
  const selectedModel = props.selectedModel ?? innerModel;
  const selectModel = (id: string) => {
    if (props.selectedModel === undefined) setInnerModel(id);
    props.onModelChange?.(id);
  };
  return { selectedModel, selectModel };
};

const usePromptController = (props: PromptInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [inner, setInner] = useState(props.defaultValue ?? "");
  const [slashIdx, setSlashIdx] = useState(0);
  const [dismissedSlashText, setDismissedSlashText] = useState<string | null>(null);
  const s = derivePromptState(props, inner, slashIdx, dismissedSlashText);
  const modelState = useSelectedModel(props);

  const updateText = (next: string) => {
    if (s.disabled || s.readOnly) return;
    if (props.value === undefined) setInner(next);
    setSlashIdx(0);
    setDismissedSlashText(null);
    props.onValueChange?.(next);
  };
  const applySlash = (cmd: PromptSlashCommand) => {
    updateText(cmd.template ?? `/${cmd.command} `);
    props.onSelectSlashCommand?.(cmd);
    textareaRef.current?.focus();
  };
  const submitOrQueue = () =>
    dispatchPromptAction(props, s.trimmed, s.canQueue, s.canSubmit, () => setInner(""));
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isExternalMenuHandlingKey(event)) return;
    const handled = handleSlashKey(
      event,
      s.matchedSlash,
      s.safeSlashIdx,
      setSlashIdx,
      applySlash,
      () => setDismissedSlashText(s.text),
    );
    if (!handled && event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitOrQueue();
    }
  };
  const registerTextarea = useCallback((node: HTMLTextAreaElement | null) => {
    textareaRef.current = node;
  }, []);
  return {
    ...s,
    ...modelState,
    registerTextarea,
    focusInput: () => textareaRef.current?.focus(),
    updateText,
    applySlash,
    submitOrQueue,
    onKeyDown,
  };
};

const usePromptContextValue = (
  props: PromptInputProps,
  c: ReturnType<typeof usePromptController>,
  size: PromptInputSize,
  invalid: boolean,
  labels: PromptInputLabels,
  describedBy?: string,
) => {
  const { maxLength, placeholder, onStop, required } = props;
  const ariaLabel = props["aria-label"] ?? labels.inputAria;
  const resolvedPlaceholder = placeholder ?? labels.placeholder;
  return useMemo(
    () => ({
      text: c.text,
      status: c.status,
      size,
      disabled: c.disabled,
      readOnly: c.readOnly,
      required: Boolean(required),
      canSubmit: c.canSubmit,
      canQueue: c.canQueue,
      hasSubmitAction: c.hasSubmitAction,
      invalid,
      describedBy,
      maxLength,
      placeholder: resolvedPlaceholder,
      ariaLabel,
      labels,
      registerTextarea: c.registerTextarea,
      updateText: c.updateText,
      submitOrQueue: c.submitOrQueue,
      onStop,
      onKeyDown: c.onKeyDown,
    }),
    [
      c,
      size,
      required,
      invalid,
      describedBy,
      maxLength,
      resolvedPlaceholder,
      ariaLabel,
      labels,
      onStop,
    ],
  );
};
const MIN_HEIGHT_BY_SIZE: Record<PromptInputSize, number> = {
  sm: 36,
  md: 42,
  lg: 48,
};

function extractRootProps(props: PromptInputProps) {
  const {
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    onSubmit: _os,
    onQueue: _oq,
    onStop: _ost,
    status: _st,
    disabled: _dis,
    readOnly: _ro,
    required: _req,
    variant: _var,
    size: _sz,
    radius: _rad,
    error: _err,
    placeholder: _ph,
    maxLength: _ml,
    attachments: _att,
    onRemoveAttachment: _ora,
    onAttach: _oa,
    contextRefs: _cr,
    onRemoveContextRef: _orcr,
    slashCommands: _sc,
    onSelectSlashCommand: _ossc,
    models: _m,
    selectedModel: _sm,
    defaultSelectedModel: _dsm,
    onModelChange: _omc,
    suggestions: _sug,
    suggestionsPosition: _sp,
    onSelectSuggestion: _oss,
    toolbarLeft: _tl,
    toolbarRight: _tr,
    hint: _h,
    labels: _lb,
    children: _ch,
    className: _cn,
    "aria-label": _al,
    ...rest
  } = props;
  return rest;
}

const syncTextareaHeight = (
  el: HTMLTextAreaElement | null,
  value: string,
  size: PromptInputSize,
) => {
  if (!el) return;
  const minHeight = MIN_HEIGHT_BY_SIZE[size];
  el.style.height = "auto";
  const nextHeight = value.length > 0 ? Math.min(el.scrollHeight, 196) : minHeight;
  el.style.height = `${Math.max(minHeight, nextHeight)}px`;
};

export const PromptInputTextarea = ({
  placeholder,
  maxLength,
  disabled,
  readOnly,
  required,
  className,
  onKeyDown,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: PromptInputTextareaProps) => {
  const ctx = useContext(PromptCtx);
  const localRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    syncTextareaHeight(localRef.current, ctx.text, ctx.size);
  }, [ctx.text, ctx.size]);

  const setRefs = useCallback(
    (node: HTMLTextAreaElement | null) => {
      localRef.current = node;
      ctx.registerTextarea(node);
    },
    [ctx],
  );

  const describedBy = [ariaDescribedBy, ctx.describedBy].filter(Boolean).join(" ") || undefined;

  return (
    <textarea
      ref={setRefs}
      rows={1}
      value={ctx.text}
      maxLength={maxLength ?? ctx.maxLength}
      disabled={disabled ?? ctx.disabled}
      readOnly={readOnly ?? ctx.readOnly}
      required={required ?? ctx.required}
      placeholder={placeholder ?? ctx.placeholder}
      aria-label={ariaLabel ?? ctx.ariaLabel}
      aria-invalid={ariaInvalid ?? (ctx.invalid || undefined)}
      aria-describedby={describedBy}
      data-slot="prompt-input-textarea"
      onChange={(event) => ctx.updateText(event.target.value)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) ctx.onKeyDown(event);
      }}
      className={cn(promptTextareaVariants({ size: ctx.size }), className)}
      {...props}
    />
  );
};

const DefaultComposerBody = ({
  props,
  length,
  disabled,
  selectedModel,
  onModelChange,
  labels,
}: {
  props: PromptInputProps;
  length: number;
  disabled: boolean;
  selectedModel?: string;
  onModelChange: (id: string) => void;
  labels: PromptInputLabels;
}) => {
  const attachments = props.attachments ?? [];
  const contextRefs = props.contextRefs ?? [];

  return (
    <>
      {(attachments.length > 0 || contextRefs.length > 0) && (
        <HeaderChips
          contextRefs={contextRefs}
          onRemoveContextRef={props.onRemoveContextRef}
          attachments={attachments}
          onRemoveAttachment={props.onRemoveAttachment}
          labels={labels}
        />
      )}
      <PromptInputTextarea />
      <DefaultToolbar
        onAttach={props.onAttach}
        models={props.models ?? []}
        selectedModel={selectedModel}
        onModelChange={onModelChange}
        toolbarLeft={props.toolbarLeft}
        toolbarRight={props.toolbarRight}
        maxLength={props.maxLength}
        length={length}
        disabled={disabled}
        labels={labels}
      />
    </>
  );
};

const PromptFeedback = ({
  id,
  error,
  hint,
}: {
  id: string;
  error?: ReactNode;
  hint?: ReactNode;
}) => {
  if (error) {
    return (
      <p
        id={id}
        role="alert"
        data-slot="prompt-input-error"
        className="m-0 px-1.5 text-xs font-medium text-destructive"
      >
        {error}
      </p>
    );
  }
  return hint ? (
    <p
      id={id}
      data-slot="prompt-input-hint"
      className="m-0 px-1.5 text-[11px] text-muted-foreground"
    >
      {hint}
    </p>
  ) : null;
};

const resolvePromptOptions = (props: PromptInputProps) => ({
  suggestions: props.suggestions ?? [],
  suggestionsPos: props.suggestionsPosition ?? ("bottom" as const),
  variant: props.variant ?? ("default" as const),
  size: props.size ?? ("md" as const),
  radius: props.radius ?? ("xl" as const),
});

const PromptShellContent = ({
  props,
  c,
  opts,
  invalid,
  labels,
}: {
  props: PromptInputProps;
  c: ReturnType<typeof usePromptController>;
  opts: ReturnType<typeof resolvePromptOptions>;
  invalid: boolean;
  labels: PromptInputLabels;
}) => (
  <div
    data-slot="prompt-input-shell"
    className={promptShellVariants({
      variant: opts.variant,
      size: opts.size,
      radius: opts.radius,
      invalid,
    })}
  >
    {props.children ?? (
      <DefaultComposerBody
        props={props}
        length={c.text.length}
        disabled={c.disabled}
        selectedModel={c.selectedModel}
        onModelChange={c.selectModel}
        labels={labels}
      />
    )}
  </div>
);

export const PromptInput = (props: PromptInputProps) => {
  const feedbackId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_INPUT_LABELS, ...props.labels }),
    [props.labels],
  );
  const c = usePromptController(props);
  const opts = resolvePromptOptions(props);
  const invalid = Boolean(props.error);
  const describedBy = props.error || props.hint ? feedbackId : undefined;
  const ctxValue = usePromptContextValue(props, c, opts.size, invalid, labels, describedBy);
  const locked = c.disabled || c.readOnly;
  const pickSuggestion = (item: string) => {
    if (locked) return;
    c.updateText(item);
    props.onSelectSuggestion?.(item);
    c.focusInput();
  };
  const suggestions =
    opts.suggestions.length > 0 ? (
      <SuggestionChips suggestions={opts.suggestions} disabled={locked} onPick={pickSuggestion} />
    ) : null;

  return (
    <PromptCtx.Provider value={ctxValue}>
      <div
        data-slot="prompt-input"
        data-status={c.status}
        data-variant={opts.variant}
        data-disabled={c.disabled || undefined}
        data-readonly={c.readOnly || undefined}
        className={cn("flex w-full max-w-2xl flex-col gap-2 font-sans", props.className)}
        {...extractRootProps(props)}
      >
        {opts.suggestionsPos === "top" && suggestions}
        {c.matchedSlash.length > 0 && (
          <SlashMenu
            commands={c.matchedSlash}
            activeIdx={c.safeSlashIdx}
            menuLabel={labels.slashMenu}
            onPick={c.applySlash}
          />
        )}
        <PromptShellContent props={props} c={c} opts={opts} invalid={invalid} labels={labels} />
        {opts.suggestionsPos === "bottom" && suggestions}
        <PromptFeedback id={feedbackId} error={props.error} hint={props.hint} />
      </div>
    </PromptCtx.Provider>
  );
};
