// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TokenInput：结构化上下文标签输入框。
 * 在可编辑提示词正文中内联混排原子化上下文胶囊，支持退格策略配置、一键移除与触发浮层插入。
 */

import { cn } from "@/lib/utils";
import {
  TokenInput as SdkTokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  toText,
  type Token,
  type TokenInputValue,
} from "@ui-sdk/react/token-input";
import {
  TriggerMenu as SdkTriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuItem,
  TriggerMenuList,
  type TriggerDefinition,
  type TriggerMenuDataItem,
} from "@ui-sdk/react/trigger-menu";
import { cva } from "class-variance-authority";
import { Check, FileCode2, Loader2, Terminal, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useId, useMemo } from "react";

/** 默认文案，可经 labels 覆盖 */
export const DEFAULT_TOKEN_INPUT_LABELS: TokenInputLabels = {
  placeholder: "输入提示词，或键入 @ 插入上下文标签…",
  editor: "结构化上下文输入框",
  triggerEmpty: "没有匹配项",
  removeToken: (label) => `移除 ${label}`,
};

export const tokenShellVariants = cva(
  "flex w-full flex-col rounded-[22px] border border-solid transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-foreground/30 focus-within:ring-1 focus-within:ring-foreground/20 focus-within:ring-inset data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
  {
    variants: {
      variant: {
        default: "border-border/90 bg-card shadow-sm",
        subtle: "border-border/75 bg-muted/35",
      },
      invalid: {
        true: "border-destructive focus-within:border-destructive focus-within:ring-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      invalid: false,
    },
  },
);

export const TOKEN_EDITOR_CLASS =
  "min-h-12 w-full px-4 py-3 font-sans text-[14px] leading-7 text-foreground outline-none whitespace-pre-wrap break-words before:pointer-events-none before:text-muted-foreground/70 data-[empty]:before:content-[attr(aria-placeholder)]";

export const TOKEN_CHIP_BASE_CLASS =
  "mx-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 align-baseline font-mono text-[11.5px] leading-none font-medium transition-colors select-none data-[selected]:ring-2 data-[selected]:ring-ring data-[pending]:opacity-65";

export const TOKEN_TONE_CLASS: Record<ContextTokenTone, string> = {
  default: "border border-solid border-border/80 bg-secondary/85 text-foreground",
  signal: "border border-solid border-info/25 bg-info/10 text-info dark:bg-info/16",
  success: "border border-solid border-success/25 bg-success/10 text-success dark:bg-success/16",
  warning: "border border-solid border-warning/25 bg-warning/12 text-warning dark:bg-warning/16",
};

export const TOKEN_POPUP_CLASS =
  "z-(--ui-z-popover) min-w-56 max-w-xs overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-1.5 text-popover-foreground shadow-xl backdrop-blur-xl outline-none";

export const TOKEN_POPUP_ITEM_CLASS =
  "flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 font-sans text-xs text-popover-foreground outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45";
export type ContextTokenTone = "default" | "signal" | "success" | "warning";

export interface ContextToken {
  id?: string;
  type: string;
  value: string;
  label: string;
  tone?: ContextTokenTone;
  status?: "idle" | "loading" | "done";
}

export type TokenInputSegment = string | ContextToken;

export interface TokenTriggerItem {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  disabled?: boolean;
}

export interface TokenTriggerSource {
  char: string;
  type: string;
  boundary?: "start" | "line" | "word" | "anywhere";
  items: TokenTriggerItem[];
}

export type TokenDeletionMode = "whole" | "select" | "revert";

/** TokenInput 内部生成的默认文案 */
export interface TokenInputLabels {
  /** 未提供 placeholder 时的占位文案 */
  placeholder: string;
  /** 既无 label 也无 aria-label 时编辑区的无障碍名称 */
  editor: string;
  /** 触发菜单无匹配项时的提示 */
  triggerEmpty: string;
  /** 胶囊删除按钮的无障碍名称 */
  removeToken: (label: string) => string;
}

export interface TokenInputProps {
  /** 受控混合片段数组 */
  value?: TokenInputSegment[];
  /** 非受控初始混合片段数组 */
  defaultValue?: TokenInputSegment[];
  /** 内容变更回调（同时回传结构化数组与纯文本序列化串） */
  onValueChange?: (value: TokenInputSegment[], serialized: string) => void;
  /** 快捷键或提交回调 */
  onSubmit?: (value: TokenInputSegment[], serialized: string) => void;
  /** 可选内联触发源（如键入 @ 插入文件胶囊、键入 / 插入指令胶囊） */
  triggers?: TokenTriggerSource[];
  /** 退格键遇到胶囊时的行为：整块删除、先选中再删或还原为纯文本 */
  tokenDeletion?: TokenDeletionMode;
  /** 提交快捷键：enter 单回车提交或 mod+enter 组合键提交 */
  submitShortcut?: "enter" | "mod+enter";
  /** 编辑区占位文案，优先于 labels.placeholder */
  placeholder?: string;
  /** 可见字段标签，同时作为编辑区的无障碍名称 */
  label?: string;
  /** 字段下方的辅助说明 */
  hint?: string;
  /** 错误提示；提供时编辑区标记 aria-invalid 并以 role="alert" 播报 */
  error?: string;
  /** 无可见 label 时编辑区的无障碍名称 */
  "aria-label"?: string;
  /** 表单字段名 */
  name?: string;
  /** 是否必填（标记 aria-required） */
  required?: boolean;
  /** 禁用编辑 */
  disabled?: boolean;
  /** 只读：可聚焦与选择，不可修改 */
  readOnly?: boolean;
  /** 是否在胶囊右侧展示删除按钮，默认 true */
  removable?: boolean;
  variant?: "default" | "subtle";
  /** 底部工具栏插槽 */
  footer?: ReactNode;
  /** 覆盖内部默认文案 */
  labels?: Partial<TokenInputLabels>;
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
const resolveTriggerChar = (type: string, triggerChars?: Map<string, string>): string => {
  const mapped = triggerChars?.get(type);
  if (mapped) return mapped;
  return type === "skill" || type === "command" ? "/" : "@";
};

const buildTriggerCharMap = (triggers?: TokenTriggerSource[]): Map<string, string> => {
  const map = new Map<string, string>();
  for (const src of triggers ?? []) {
    if (!map.has(src.type)) map.set(src.type, src.char);
  }
  return map;
};

const toSdkValue = (
  segments: TokenInputSegment[] | undefined,
  triggerChars?: Map<string, string>,
): TokenInputValue | undefined =>
  segments?.map((seg) =>
    typeof seg === "string"
      ? seg
      : {
          id: seg.id,
          type: seg.type,
          value: seg.value,
          label: seg.label,
          data: {
            tone: seg.tone,
            status: seg.status,
            trigger: resolveTriggerChar(seg.type, triggerChars),
          },
        },
  );

const extractTone = (raw: unknown): ContextTokenTone | undefined =>
  raw === "default" || raw === "signal" || raw === "success" || raw === "warning" ? raw : undefined;

const extractStatus = (raw: unknown): ContextToken["status"] =>
  raw === "idle" || raw === "loading" || raw === "done" ? raw : undefined;

const fromSdkToken = (token: Token): ContextToken => ({
  id: token.id,
  type: token.type,
  value: token.value,
  label: token.label,
  tone: extractTone(token.data?.tone),
  status: extractStatus(token.data?.status),
});

const fromSdkValue = (val: TokenInputValue): TokenInputSegment[] =>
  val.map((seg) => (typeof seg === "string" ? seg : fromSdkToken(seg)));

export const serializeTokenValue = (segments: TokenInputSegment[]): string =>
  toText(toSdkValue(segments) ?? []);

const toTokenTriggerDefs = (sources: TokenTriggerSource[]): TriggerDefinition[] =>
  sources.map((src) => ({
    char: src.char,
    type: src.type,
    boundary: src.boundary,
    items: src.items.map((item) => ({
      value: item.value,
      label: item.label,
      keywords: item.keywords,
      disabled: item.disabled,
    })),
  }));
const ChipLeadIcon = ({ type, status }: { type: string; status?: string }) => {
  if (status === "loading") return <Loader2 aria-hidden="true" className="size-3 animate-spin" />;
  if (status === "done") return <Check aria-hidden="true" className="size-3 text-info" />;
  if (type === "skill" || type === "command") {
    return <Terminal aria-hidden="true" className="size-3 text-info" />;
  }
  return <FileCode2 aria-hidden="true" className="size-3 text-muted-foreground" />;
};

const InlineTokenChip = ({
  raw,
  canRemove,
  removeLabel,
}: {
  raw: Token;
  canRemove: boolean;
  removeLabel: TokenInputLabels["removeToken"];
}) => {
  const parsed = fromSdkToken(raw);
  const defaultTone = parsed.type === "skill" || parsed.type === "command" ? "signal" : "default";
  const tone = parsed.tone ?? defaultTone;
  return (
    <TokenInputToken className={cn(TOKEN_CHIP_BASE_CLASS, TOKEN_TONE_CLASS[tone])}>
      <ChipLeadIcon type={parsed.type} status={parsed.status} />
      <span>{parsed.type === "skill" ? `/${parsed.label}` : parsed.label}</span>
      {canRemove && (
        <TokenInputTokenRemove
          aria-label={removeLabel(parsed.label)}
          className="ml-0.5 inline-flex size-3.5 cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
        >
          <X aria-hidden="true" className="size-2.5" />
        </TokenInputTokenRemove>
      )}
    </TokenInputToken>
  );
};

const buildTriggerMetaMap = (triggers: TokenTriggerSource[]) => {
  const m = new Map<string, { badge?: string; description?: string }>();
  for (const s of triggers) {
    for (const it of s.items) {
      if (it.badge || it.description) {
        m.set(`${s.char}:${it.value}`, { badge: it.badge, description: it.description });
      }
    }
  }
  return m;
};

const InlineTriggerPopup = ({
  triggers,
  emptyText,
}: {
  triggers: TokenTriggerSource[];
  emptyText: string;
}) => {
  const defs = useMemo(() => toTokenTriggerDefs(triggers), [triggers]);
  const metaMap = useMemo(() => buildTriggerMetaMap(triggers), [triggers]);

  return (
    <SdkTriggerMenu triggers={defs}>
      <TriggerMenuContent sideOffset={6} className={TOKEN_POPUP_CLASS}>
        <TriggerMenuEmpty className="px-3 py-3 text-center font-sans text-xs text-muted-foreground empty:hidden">
          {(s) => (s.empty && !s.loading ? emptyText : null)}
        </TriggerMenuEmpty>
        <TriggerMenuList className="flex max-h-56 flex-col gap-0.5 overflow-y-auto outline-none">
          {(state) =>
            (state.items as TriggerMenuDataItem[]).map((item) => {
              const meta = metaMap.get(`${state.trigger ?? ""}:${String(item.value)}`);
              return (
                <TriggerMenuItem
                  key={String(item.value)}
                  value={String(item.value)}
                  label={item.label}
                  disabled={item.disabled}
                  className={TOKEN_POPUP_ITEM_CLASS}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{item.label}</span>
                    {meta?.description && (
                      <span className="truncate text-[11px] text-muted-foreground">
                        {meta.description}
                      </span>
                    )}
                  </span>
                  {meta?.badge && (
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {meta.badge}
                    </span>
                  )}
                </TriggerMenuItem>
              );
            })
          }
        </TriggerMenuList>
      </TriggerMenuContent>
    </SdkTriggerMenu>
  );
};

const TokenEditorBox = ({
  p,
  labels,
  labelId,
  messageId,
}: {
  p: TokenInputProps;
  labels: TokenInputLabels;
  labelId: string;
  messageId?: string;
}) => {
  const defaultAriaLabel = p.label ? undefined : labels.editor;
  return (
    <div
      data-slot="token-input-shell"
      data-disabled={p.disabled ? "" : undefined}
      className={tokenShellVariants({
        variant: p.variant ?? "default",
        invalid: Boolean(p.error),
      })}
    >
      <TokenInputEditor
        aria-label={p["aria-label"] ?? defaultAriaLabel}
        aria-labelledby={p.label ? labelId : undefined}
        aria-describedby={messageId}
        aria-invalid={p.error ? true : undefined}
        aria-required={p.required ? true : undefined}
        placeholder={p.placeholder ?? labels.placeholder}
        className={TOKEN_EDITOR_CLASS}
      />
      {p.footer && (
        <div className="flex items-center justify-between gap-2 px-3 pt-0 pb-2">{p.footer}</div>
      )}
    </div>
  );
};

const TokenFeedbackMessage = ({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string;
  hint?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-[11px] text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

const useTokenInputModel = (props: TokenInputProps) => {
  const labelId = useId();
  const messageId = useId();
  const canRemove = (props.removable ?? true) && !props.disabled && !props.readOnly;
  const hasTriggers = Boolean(props.triggers && props.triggers.length > 0);
  const triggerChars = useMemo(() => buildTriggerCharMap(props.triggers), [props.triggers]);
  const sdkValue = useMemo(
    () => toSdkValue(props.value, triggerChars),
    [props.value, triggerChars],
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_TOKEN_INPUT_LABELS, ...props.labels }),
    [props.labels],
  );
  return { labelId, messageId, canRemove, hasTriggers, triggerChars, sdkValue, labels };
};

export const TokenInput = (props: TokenInputProps) => {
  const model = useTokenInputModel(props);

  return (
    <div
      data-slot="token-input-wrapper"
      className={cn("flex w-full flex-col gap-1.5", props.className)}
      style={props.style}
    >
      {props.label && (
        <label id={model.labelId} className="font-sans text-xs font-medium text-foreground">
          {props.label}
        </label>
      )}
      <SdkTokenInput
        value={model.sdkValue}
        defaultValue={toSdkValue(props.defaultValue, model.triggerChars)}
        tokenDeletion={props.tokenDeletion}
        submitShortcut={props.submitShortcut}
        name={props.name}
        disabled={props.disabled}
        readOnly={props.readOnly}
        onValueChange={(next) => props.onValueChange?.(fromSdkValue(next), toText(next))}
        onSubmit={(next) => props.onSubmit?.(fromSdkValue(next), toText(next))}
        renderToken={(token) => (
          <InlineTokenChip
            raw={token}
            canRemove={model.canRemove}
            removeLabel={model.labels.removeToken}
          />
        )}
      >
        <TokenEditorBox
          p={props}
          labels={model.labels}
          labelId={model.labelId}
          messageId={props.error || props.hint ? model.messageId : undefined}
        />
        {model.hasTriggers && (
          <InlineTriggerPopup triggers={props.triggers!} emptyText={model.labels.triggerEmpty} />
        )}
      </SdkTokenInput>
      <TokenFeedbackMessage id={model.messageId} error={props.error} hint={props.hint} />
    </div>
  );
};
