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
  Code2,
  FileText,
  Image as ImageIcon,
  ListPlus,
  Loader2,
  Paperclip,
  Square,
  Terminal,
  X,
} from "lucide-react";
import {
  createContext,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const PROMPT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const promptShellVariants = cva(
  "flex flex-col border border-solid text-card-foreground transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-foreground/30 focus-within:ring-1 focus-within:ring-foreground/15 focus-within:ring-inset",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-xs hover:border-foreground/20 dark:hover:border-white/20",
        filled:
          "border-transparent bg-secondary/80 hover:bg-secondary focus-within:bg-card dark:bg-secondary dark:hover:bg-accent",
        elevated: "border-border bg-card shadow-md hover:border-input",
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
    className="m-0 mb-1 flex list-none flex-col gap-0.5 rounded-2xl border border-solid border-border/80 bg-popover/96 p-1.5 text-popover-foreground backdrop-blur-xl shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]"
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
          "cursor-pointer rounded-full border border-solid border-border/80 bg-background px-3 py-1 font-sans text-xs font-medium text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,color,background-color,transform] duration-(--ui-duration-fast) hover:-translate-y-0.5 hover:border-foreground/22 hover:bg-card hover:text-foreground disabled:pointer-events-none disabled:opacity-45 dark:border-white/12 dark:bg-card/75 dark:hover:border-white/22",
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
  if (length >= maxLength * 0.9) return "text-amber-500";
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
