// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CodeSnippetDeck：同一个接口调用的多语言代码片段。
 *
 * 上方的页签切换语言，下方的参数面板编辑参数或点选预设并实时代入高亮，
 * 语言、参数值与自动换行均支持受控与非受控两种用法。
 */

import { cn } from "@/lib/utils";
import { Tabs } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy, RotateCcw, SlidersHorizontal, WrapText } from "lucide-react";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";

export const deckOuterVariants = cva("@container w-full min-w-0 max-w-2xl font-sans", {
  variants: {
    variant: {
      default:
        "overflow-hidden rounded-[22px] border border-solid border-border bg-card text-card-foreground shadow-[0_12px_32px_-12px_rgba(0,0,0,0.08)]",
      terminal:
        "overflow-hidden rounded-[22px] border border-solid border-[#26262c] bg-[#111114] text-[#fafafa] shadow-[0_16px_40px_-14px_rgba(0,0,0,0.35)] [color-scheme:dark]",
      elevated:
        "rounded-[26px] border border-solid border-border/80 bg-secondary/75 p-1.5 text-card-foreground shadow-[0_12px_36px_-14px_rgba(0,0,0,0.08)]",
      minimal:
        "overflow-hidden rounded-2xl border border-solid border-border bg-card text-card-foreground shadow-xs",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const deckInnerVariants = cva("overflow-hidden", {
  variants: {
    variant: {
      default: "",
      terminal: "",
      elevated: "rounded-[20px] border border-solid border-border/80 bg-card shadow-xs",
      minimal: "",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const deckHeaderVariants = cva(
  "flex min-w-0 flex-wrap items-center justify-between gap-2.5 border-b border-solid px-4 py-2.5",
  {
    variants: {
      variant: {
        default: "border-border/80 bg-muted/65",
        terminal: "border-[#26262c] bg-[#18181c]",
        elevated: "border-border/80 bg-muted/55",
        minimal: "border-border/70 bg-card py-2",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const deckTabListVariants = cva(
  "inline-flex min-w-0 items-center gap-0.5 rounded-full p-0.5",
  {
    variants: {
      variant: {
        default: "bg-secondary ring-1 ring-border/70",
        terminal: "bg-[#111114] ring-1 ring-white/10",
        elevated: "bg-secondary ring-1 ring-border/70",
        minimal: "bg-secondary/80",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const deckTabVariants = cva(
  "shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-2.5 py-1 font-mono text-xs font-medium outline-none transition-all duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid",
  {
    variants: {
      variant: {
        default:
          "text-muted-foreground hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-xs",
        terminal:
          "text-[#a1a1aa] hover:text-[#fafafa] aria-selected:bg-[#27272e] aria-selected:text-[#fafafa]",
        elevated:
          "text-muted-foreground hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-xs",
        minimal:
          "text-muted-foreground hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-xs",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const deckStageVariants = cva("outline-none", {
  variants: {
    variant: {
      default: "bg-background/70 dark:bg-background/60",
      terminal: "bg-[#111114]",
      elevated: "bg-background/75 dark:bg-background/60",
      minimal: "bg-secondary/35 dark:bg-background/50",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const deckParamPanelVariants = cva("border-t border-solid px-4 py-3.5", {
  variants: {
    variant: {
      default: "border-border/80 bg-card",
      terminal: "border-[#26262c] bg-[#16161b]",
      elevated: "border-border/80 bg-card",
      minimal: "border-border/70 bg-card py-3",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const deckInputVariants = cva(
  "h-9 w-full min-w-0 rounded-xl border border-solid px-3 font-mono text-xs transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default:
          "border-border bg-secondary/50 text-foreground shadow-xs hover:border-foreground/22 focus-visible:bg-card",
        terminal:
          "border-white/12 bg-[#1f1f26] text-[#fafafa] placeholder:text-[#71717a] hover:border-white/25",
        elevated:
          "border-border bg-secondary/50 text-foreground shadow-xs hover:border-foreground/22 focus-visible:bg-card",
        minimal:
          "border-border bg-secondary/60 text-foreground hover:border-foreground/22 focus-visible:bg-card",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
export type CodeSnippetDeckVariant = NonNullable<VariantProps<typeof deckOuterVariants>["variant"]>;

/** 一种语言的代码模板。模板中的 {{参数名}} 会被替换为参数的当前值 */
export interface Snippet {
  /** 唯一标识，例如 "python" */
  language: string;
  /** 页签上显示的名称 */
  label: string;
  /** 可选文件名（例如 "request.sh" / "client.ts"），优先于全局 title 展示 */
  filename?: string;
  code: string;
}

/** 一个可编辑的参数 */
export interface SnippetParameter {
  /** 模板中引用的名字 */
  name: string;
  /** 输入框的标签 */
  label: string;
  defaultValue: string;
  /** 输入框占位提示 */
  placeholder?: string;
  /** 可选快捷预设值列表，点击芯片即可快速代入 */
  options?: string[];
}

/** 组件内部生成的全部文案 */
export interface CodeSnippetDeckLabels {
  /** 复制按钮的无障碍名称 */
  copy: string;
  /** 复制成功后的读屏播报 */
  copied: string;
  /** 自动换行切换按钮的无障碍名称 */
  wrapToggle: string;
  /** 参数面板标题 */
  parameters: string;
  /** 重置按钮可见文字 */
  reset: string;
  /** 重置按钮的无障碍名称 */
  resetParameters: string;
  /** 代码区域的无障碍名称 */
  code: string;
}

export interface CodeSnippetDeckProps extends Omit<
  ComponentProps<"div">,
  "children" | "title" | "onCopy"
> {
  snippets: Snippet[];
  parameters?: SnippetParameter[];
  /** 视觉风格：编辑卡、曜石黑终端、双层浮雕画框或极简命令条 */
  variant?: CodeSnippetDeckVariant;
  /** 顶部标题或接口路径（例如 "/v1/projects"） */
  title?: string;
  /** 顶部标题前的紧凑徽章（例如 "GET" / "POST" / "CLI"） */
  badge?: string;
  /** 是否显示顶部的窗口装饰点，默认显示（minimal 变体默认隐藏） */
  showWindowBar?: boolean;
  /** 是否在左侧显示代码行号（不污染复制内容与 textContent） */
  showLineNumbers?: boolean;
  /** 是否高亮代码中由参数实时代入的片段，并在聚焦参数框时联动高亮，默认开启 */
  highlightParameters?: boolean;
  /** 受控的自动换行状态 */
  wrapLines?: boolean;
  /** 非受控的初始自动换行状态，默认 false */
  defaultWrapLines?: boolean;
  /** 自动换行状态变化时触发 */
  onWrapLinesChange?: (wrapLines: boolean) => void;
  /** 是否在顶栏展示自动换行切换按钮 */
  allowWrapToggle?: boolean;
  /** 受控当前语言标识 */
  language?: string;
  /** 非受控初始语言标识 */
  defaultLanguage?: string;
  /** 切换语言页签时的回调 */
  onLanguageChange?: (language: string) => void;
  /** 受控的参数值（参数名 → 值） */
  values?: Record<string, string>;
  /** 非受控的初始参数值，省略的参数取 SnippetParameter.defaultValue */
  defaultValues?: Record<string, string>;
  /** 参数编辑、点选预设或重置后触发，参数为完整的参数值 */
  onValuesChange?: (values: Record<string, string>) => void;
  /** 代码成功写入剪贴板后的回调 */
  onCopy?: (code: string, language: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<CodeSnippetDeckLabels>;
}
export const DEFAULT_CODE_SNIPPET_DECK_LABELS: CodeSnippetDeckLabels = {
  copy: "复制代码",
  copied: "已复制",
  wrapToggle: "切换自动换行",
  parameters: "实时参数",
  reset: "重置",
  resetParameters: "重置参数",
  code: "代码",
};

/** 参数自身的默认值表 */
const buildParameterDefaults = (parameters: readonly SnippetParameter[]) =>
  Object.fromEntries(parameters.map(({ name, defaultValue }) => [name, defaultValue]));

/** 当前值是否偏离参数默认值 */
const isParameterModified = (
  parameters: readonly SnippetParameter[],
  values: Record<string, string>,
) => parameters.some(({ name, defaultValue }) => (values[name] ?? "") !== defaultValue);
interface CodeSegment {
  type: "text" | "param";
  text: string;
  name?: string;
}

const PLACEHOLDER = /\{\{(\w+)\}\}/g;

const lookupValue = (values: Record<string, string>, name: string, fallback: string): string =>
  Object.hasOwn(values, name) ? (values[name] ?? fallback) : fallback;

const fillTemplate = (code: string, values: Record<string, string>): string =>
  code.replace(PLACEHOLDER, (placeholder, name: string) => lookupValue(values, name, placeholder));

const tokenizeTemplate = (code: string, values: Record<string, string>): CodeSegment[] => {
  const segments: CodeSegment[] = [];
  let cursor = 0;

  for (const match of code.matchAll(PLACEHOLDER)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      segments.push({ type: "text", text: code.slice(cursor, start) });
    }
    const name = match[1] ?? "";
    segments.push({
      type: "param",
      name,
      text: lookupValue(values, name, match[0]),
    });
    cursor = start + match[0].length;
  }

  if (cursor < code.length) {
    segments.push({ type: "text", text: code.slice(cursor) });
  }

  return segments;
};
/** 「已复制」反馈的持续时间 */
const FEEDBACK_MS = 1600;

const copyButtonClass = (isTerminal: boolean, copied: boolean) =>
  cn(
    "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid",
    isTerminal
      ? "bg-white/8 text-[#d4d4d8] hover:bg-white/14 hover:text-[#fafafa]"
      : "bg-card text-muted-foreground shadow-2xs hover:bg-accent hover:text-foreground",
    copied && (isTerminal ? "text-emerald-400" : "text-success"),
  );

const useCopyStatus = (text: string, onCopied?: () => void) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      return;
    }
    onCopied?.();
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, FEEDBACK_MS);
  };

  return { copied, copy };
};

const SnippetCopyButton = ({
  text,
  variant,
  labels,
  onCopied,
}: {
  text: string;
  variant: CodeSnippetDeckVariant;
  labels: CodeSnippetDeckLabels;
  onCopied?: () => void;
}) => {
  const { copied, copy } = useCopyStatus(text, onCopied);

  return (
    <button
      type="button"
      aria-label={labels.copy}
      onClick={copy}
      className={copyButtonClass(variant === "terminal", copied)}
    >
      {copied ? (
        <Check aria-hidden="true" className="size-3.5" />
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? labels.copied : ""}
      </span>
    </button>
  );
};
const chipClass = (isTerminal: boolean, selected: boolean) => {
  if (selected) return "border-signal bg-signal text-signal-foreground";
  return isTerminal
    ? "border-white/12 bg-white/5 text-[#a1a1aa] hover:border-white/25 hover:text-[#fafafa]"
    : "border-border bg-secondary/70 text-muted-foreground hover:border-foreground/20 hover:text-foreground";
};

const PresetChips = ({
  options,
  currentValue,
  isTerminal,
  onSelect,
}: {
  options?: string[];
  currentValue: string;
  isTerminal: boolean;
  onSelect: (value: string) => void;
}) => {
  if (!options || options.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 pt-0.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onSelect(option)}
          className={cn(
            "cursor-pointer rounded-full border border-solid px-2 py-0.5 font-mono text-[10px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
            chipClass(isTerminal, option === currentValue),
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const ParameterField = ({
  param,
  value,
  variant,
  isTerminal,
  onChange,
  onFocusParam,
}: {
  param: SnippetParameter;
  value: string;
  variant: CodeSnippetDeckVariant;
  isTerminal: boolean;
  onChange: (value: string) => void;
  onFocusParam: (name: string | null) => void;
}) => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <label
      className={cn(
        "flex min-w-0 flex-col gap-1.5 text-[11px] font-medium",
        isTerminal ? "text-[#a1a1aa]" : "text-muted-foreground",
      )}
    >
      <span>{param.label}</span>
      <input
        value={value}
        placeholder={param.placeholder}
        onFocus={() => onFocusParam(param.name)}
        onBlur={() => onFocusParam(null)}
        onChange={(event) => onChange(event.target.value)}
        className={deckInputVariants({ variant })}
      />
    </label>
    <PresetChips
      options={param.options}
      currentValue={value}
      isTerminal={isTerminal}
      onSelect={onChange}
    />
  </div>
);

interface ParameterPanelProps {
  variant: CodeSnippetDeckVariant;
  parameters: SnippetParameter[];
  values: Record<string, string>;
  dirty: boolean;
  labels: CodeSnippetDeckLabels;
  onChange: (name: string, value: string) => void;
  onFocusParam: (name: string | null) => void;
  onReset: () => void;
}

const PanelHeader = ({
  isTerminal,
  dirty,
  labels,
  onReset,
}: {
  isTerminal: boolean;
  dirty: boolean;
  labels: CodeSnippetDeckLabels;
  onReset: () => void;
}) => (
  <div className="mb-2.5 flex items-center justify-between gap-2">
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-wider uppercase",
        isTerminal ? "text-[#a1a1aa]" : "text-muted-foreground",
      )}
    >
      <SlidersHorizontal aria-hidden="true" className="size-3" />
      {labels.parameters}
    </span>
    {dirty && (
      <button
        type="button"
        aria-label={labels.resetParameters}
        onClick={onReset}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-full border-0 bg-transparent px-2 py-0.5 font-mono text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
          isTerminal
            ? "text-[#a1a1aa] hover:bg-white/10 hover:text-[#fafafa]"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground",
        )}
      >
        <RotateCcw aria-hidden="true" className="size-3" />
        {labels.reset}
      </button>
    )}
  </div>
);

const ParameterPanel = (props: ParameterPanelProps) => {
  const isTerminal = props.variant === "terminal";

  return (
    <div
      data-slot="code-snippet-deck-parameters"
      className={deckParamPanelVariants({ variant: props.variant })}
    >
      <PanelHeader
        isTerminal={isTerminal}
        dirty={props.dirty}
        labels={props.labels}
        onReset={props.onReset}
      />
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        {props.parameters.map((param) => (
          <ParameterField
            key={param.name}
            param={param}
            value={props.values[param.name] ?? ""}
            variant={props.variant}
            isTerminal={isTerminal}
            onChange={(next) => props.onChange(param.name, next)}
            onFocusParam={props.onFocusParam}
          />
        ))}
      </div>
    </div>
  );
};
const WindowDots = () => (
  <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
    <span className="size-2.5 rounded-full bg-[#ff5f57]/85" />
    <span className="size-2.5 rounded-full bg-[#febc2e]/85" />
    <span className="size-2.5 rounded-full bg-[#28c840]/85" />
  </span>
);

const HeaderBadge = ({
  badge,
  title,
  isTerminal,
}: {
  badge?: string;
  title?: string;
  isTerminal: boolean;
}) => {
  if (!badge && !title) return null;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11px]">
      {badge && (
        <span
          className={cn(
            "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] leading-none font-semibold tracking-wider uppercase",
            isTerminal ? "bg-signal/22 text-[#c4b5fd]" : "bg-signal/12 text-info dark:bg-signal/22",
          )}
        >
          {badge}
        </span>
      )}
      {title && (
        <span className={cn("truncate", isTerminal ? "text-[#a1a1aa]" : "text-muted-foreground")}>
          {title}
        </span>
      )}
    </span>
  );
};

const wrapButtonClass = (isTerminal: boolean, active: boolean) =>
  cn(
    "inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-solid transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid",
    isTerminal
      ? "border-white/12 bg-white/5 text-[#a1a1aa] hover:bg-white/12 hover:text-[#fafafa]"
      : "border-border bg-card text-muted-foreground hover:text-foreground",
    active &&
      (isTerminal
        ? "border-signal/60 bg-signal/20 text-[#fafafa]"
        : "border-signal/55 bg-card text-info dark:bg-signal/20"),
  );

interface DeckHeaderProps {
  variant: CodeSnippetDeckVariant;
  snippets: Snippet[];
  code: string;
  showWindowBar: boolean;
  badge?: string;
  title?: string;
  allowWrapToggle: boolean;
  wrapLines: boolean;
  labels: CodeSnippetDeckLabels;
  onToggleWrap: () => void;
  onCopied: () => void;
}

const DeckHeader = (props: DeckHeaderProps) => {
  const isTerminal = props.variant === "terminal";

  return (
    <div className={deckHeaderVariants({ variant: props.variant })}>
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        {props.showWindowBar && <WindowDots />}
        <Tabs.List className={deckTabListVariants({ variant: props.variant })}>
          {props.snippets.map(({ language, label }) => (
            <Tabs.Tab
              key={language}
              value={language}
              className={deckTabVariants({ variant: props.variant })}
            >
              {label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <HeaderBadge badge={props.badge} title={props.title} isTerminal={isTerminal} />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {props.allowWrapToggle && (
          <button
            type="button"
            aria-label={props.labels.wrapToggle}
            aria-pressed={props.wrapLines}
            onClick={props.onToggleWrap}
            className={wrapButtonClass(isTerminal, props.wrapLines)}
          >
            <WrapText aria-hidden="true" className="size-3.5" />
          </button>
        )}
        <SnippetCopyButton
          text={props.code}
          variant={props.variant}
          labels={props.labels}
          onCopied={props.onCopied}
        />
      </div>
    </div>
  );
};

const paramMarkClass = (isTerminal: boolean, active: boolean) => {
  if (active) {
    return "rounded bg-signal px-1 py-0.5 font-medium text-signal-foreground transition-colors duration-(--ui-duration-fast)";
  }
  return isTerminal
    ? "rounded bg-signal/22 px-1 py-0.5 font-medium text-[#c4b5fd] transition-colors duration-(--ui-duration-fast)"
    : "rounded bg-signal/12 px-1 py-0.5 font-medium text-info transition-colors duration-(--ui-duration-fast) dark:bg-signal/22";
};

const LineGutter = ({ lineCount, isTerminal }: { lineCount: number; isTerminal: boolean }) => (
  <div
    aria-hidden="true"
    className={cn(
      "flex shrink-0 flex-col border-r border-solid py-4 pr-3 pl-4 text-right font-mono text-[11px] leading-6 select-none tabular-nums",
      isTerminal ? "border-white/8 text-[#71717a]" : "border-border/70 text-muted-foreground/75",
    )}
  >
    {Array.from({ length: lineCount }, (_, index) => (
      <span key={index + 1}>{index + 1}</span>
    ))}
  </div>
);

const HighlightedCode = ({
  template,
  values,
  isTerminal,
  focusedParam,
}: {
  template: string;
  values: Record<string, string>;
  isTerminal: boolean;
  focusedParam: string | null;
}) => {
  const segments = tokenizeTemplate(template, values);
  return (
    <>
      {segments.map((segment, index) =>
        segment.type === "param" ? (
          <mark
            key={`${segment.name}-${index}`}
            data-param={segment.name}
            className={paramMarkClass(isTerminal, focusedParam === segment.name)}
          >
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
};

interface CodeStageProps {
  variant: CodeSnippetDeckVariant;
  template: string;
  code: string;
  values: Record<string, string>;
  showLineNumbers: boolean;
  highlightParameters: boolean;
  wrapLines: boolean;
  focusedParam: string | null;
  label: string;
}

const CodeStage = (props: CodeStageProps) => {
  const isTerminal = props.variant === "terminal";

  return (
    <div className="flex min-w-0 items-stretch">
      {props.showLineNumbers && (
        <LineGutter lineCount={props.code.split("\n").length} isTerminal={isTerminal} />
      )}
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label={props.label}
        data-slot="code-snippet-deck-code"
        className={cn(
          "m-0 min-w-0 flex-1 overflow-x-auto px-4 py-4 font-mono text-xs leading-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
          props.wrapLines ? "break-all whitespace-pre-wrap" : "whitespace-pre",
          isTerminal ? "text-[#fafafa]" : "text-foreground",
        )}
      >
        <code data-testid="snippet-code">
          {props.highlightParameters ? (
            <HighlightedCode
              template={props.template}
              values={props.values}
              isTerminal={isTerminal}
              focusedParam={props.focusedParam}
            />
          ) : (
            props.code
          )}
        </code>
      </pre>
    </div>
  );
};
const EMPTY_PARAMETERS: NonNullable<CodeSnippetDeckProps["parameters"]> = [];

/** 受控 / 非受控双模状态 */
function useControllable<T>(controlled: T | undefined, initial: () => T, notify?: (v: T) => void) {
  const [inner, setInner] = useState(initial);
  const value = controlled === undefined ? inner : controlled;
  const set = (next: T) => {
    if (controlled === undefined) setInner(next);
    notify?.(next);
  };
  return [value, set] as const;
}

const useDeckState = (props: CodeSnippetDeckProps) => {
  const parameters = props.parameters ?? EMPTY_PARAMETERS;
  const defaults = useMemo(() => buildParameterDefaults(parameters), [parameters]);
  const [language, selectLanguage] = useControllable(
    props.language,
    () => props.defaultLanguage ?? props.snippets[0]?.language ?? "",
    props.onLanguageChange,
  );
  const [values, setValues] = useControllable(
    props.values,
    () => ({ ...defaults, ...props.defaultValues }),
    props.onValuesChange,
  );
  const [wrapLines, setWrapLines] = useControllable(
    props.wrapLines,
    () => props.defaultWrapLines ?? false,
    props.onWrapLinesChange,
  );
  const [focusedParam, setFocusedParam] = useState<string | null>(null);
  const active = props.snippets.find((item) => item.language === language) ?? props.snippets[0];
  const template = active?.code ?? "";

  return {
    parameters,
    language: active?.language ?? language,
    active,
    template,
    code: active ? fillTemplate(template, values) : "",
    values,
    focusedParam,
    wrapLines,
    dirty: isParameterModified(parameters, values),
    selectLanguage,
    updateParam: (name: string, value: string) => setValues({ ...values, [name]: value }),
    setFocusedParam,
    toggleWrap: () => setWrapLines(!wrapLines),
    resetParams: () => setValues(defaults),
  };
};

type DeckState = ReturnType<typeof useDeckState>;

const DeckTabs = ({
  props,
  variant,
  state,
  labels,
}: {
  props: CodeSnippetDeckProps;
  variant: CodeSnippetDeckVariant;
  state: DeckState;
  labels: CodeSnippetDeckLabels;
}) => (
  <Tabs.Root value={state.language} onValueChange={(next) => state.selectLanguage(String(next))}>
    <DeckHeader
      variant={variant}
      snippets={props.snippets}
      code={state.code}
      showWindowBar={props.showWindowBar ?? variant !== "minimal"}
      badge={props.badge}
      title={state.active?.filename ?? props.title}
      allowWrapToggle={Boolean(props.allowWrapToggle)}
      wrapLines={state.wrapLines}
      labels={labels}
      onToggleWrap={state.toggleWrap}
      onCopied={() => props.onCopy?.(state.code, state.language)}
    />
    <Tabs.Panel value={state.language} className={deckStageVariants({ variant })}>
      <CodeStage
        variant={variant}
        template={state.template}
        code={state.code}
        values={state.values}
        showLineNumbers={Boolean(props.showLineNumbers)}
        highlightParameters={props.highlightParameters ?? true}
        wrapLines={state.wrapLines}
        focusedParam={state.focusedParam}
        label={labels.code}
      />
    </Tabs.Panel>
  </Tabs.Root>
);

const nativeDivProps = (props: CodeSnippetDeckProps) => {
  const {
    snippets: _snippets,
    parameters: _parameters,
    variant: _variant,
    title: _title,
    badge: _badge,
    showWindowBar: _showWindowBar,
    showLineNumbers: _showLineNumbers,
    highlightParameters: _highlightParameters,
    wrapLines: _wrapLines,
    defaultWrapLines: _defaultWrapLines,
    onWrapLinesChange: _onWrapLinesChange,
    allowWrapToggle: _allowWrapToggle,
    language: _language,
    defaultLanguage: _defaultLanguage,
    onLanguageChange: _onLanguageChange,
    values: _values,
    defaultValues: _defaultValues,
    onValuesChange: _onValuesChange,
    onCopy: _onCopy,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
};

export const CodeSnippetDeck = (props: CodeSnippetDeckProps) => {
  const variant: CodeSnippetDeckVariant = props.variant ?? "default";
  const labels = useMemo(
    () => ({ ...DEFAULT_CODE_SNIPPET_DECK_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useDeckState(props);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="code-snippet-deck"
      data-variant={variant}
      className={cn(deckOuterVariants({ variant }), props.className)}
    >
      <div className={deckInnerVariants({ variant })}>
        <DeckTabs props={props} variant={variant} state={state} labels={labels} />
        {state.parameters.length > 0 && (
          <ParameterPanel
            variant={variant}
            parameters={state.parameters}
            values={state.values}
            dirty={state.dirty}
            labels={labels}
            onChange={state.updateParam}
            onFocusParam={state.setFocusedParam}
            onReset={state.resetParams}
          />
        )}
      </div>
    </div>
  );
};
