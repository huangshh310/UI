"use client";

/**
 * TokenInput：结构化上下文标签输入框。
 * 在可编辑提示词正文中内联混排原子化上下文胶囊，支持退格策略配置、一键移除与触发浮层插入。
 */
import { cn } from "@matt-ui/utils";
import {
  TokenInput as SdkTokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  toText,
  type Token,
} from "@ui-sdk/react/token-input";
import {
  TriggerMenu as SdkTriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuItem,
  TriggerMenuList,
  type TriggerMenuDataItem,
} from "@ui-sdk/react/trigger-menu";
import { Check, FileCode2, Loader2, Terminal, X } from "lucide-react";
import { useId, useMemo } from "react";
import {
  buildTriggerCharMap,
  fromSdkToken,
  fromSdkValue,
  serializeTokenValue,
  toSdkValue,
  toTokenTriggerDefs,
} from "./token-input-1-helpers.js";
import type { TokenInputLabels, TokenInputProps, TokenTriggerSource } from "./token-input.types.js";
import {
  DEFAULT_TOKEN_INPUT_LABELS,
  TOKEN_CHIP_BASE_CLASS,
  TOKEN_EDITOR_CLASS,
  TOKEN_POPUP_CLASS,
  TOKEN_POPUP_ITEM_CLASS,
  TOKEN_TONE_CLASS,
  tokenShellVariants,
} from "./token-input.variants.js";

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

export { serializeTokenValue };
