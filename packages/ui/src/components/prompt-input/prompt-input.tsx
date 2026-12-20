"use client";

/**
 * PromptInput：器物级多模态 AI 输入器（融合极简发丝质感与复合子部件自由拼装）。
 * 支持自适应多行、中文 IME 组合防误触、斜杠快捷指令、@ 上下文标签、流式待发入队与复合子部件自由拼装。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useContext, useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { HeaderChips, SlashMenu, SuggestionChips } from "./prompt-chips.js";
import type {
  PromptInputLabels,
  PromptInputProps,
  PromptInputSize,
  PromptInputTextareaProps,
} from "./prompt-input.types.js";
import { promptShellVariants, promptTextareaVariants } from "./prompt-input.variants.js";
import {
  DEFAULT_PROMPT_INPUT_LABELS,
  DefaultToolbar,
  PromptCtx,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTools,
} from "./prompt-parts.js";
import { usePromptContextValue, usePromptController } from "./use-prompt-controller.js";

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

export { PromptInputFooter, PromptInputHeader, PromptInputSubmit, PromptInputTools };
