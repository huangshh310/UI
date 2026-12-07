"use client";

/**
 * PromptInput：器物级多模态 AI 输入器（融合极简发丝质感与复合子部件自由拼装）。
 * 支持自适应多行、中文 IME 组合防误触、斜杠快捷指令、@ 上下文标签、流式待发入队与复合子部件自由拼装。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useContext, useEffect, useId, useRef } from "react";
import { HeaderChips, SlashMenu, SuggestionChips } from "./prompt-chips.js";
import type {
  PromptInputProps,
  PromptInputSize,
  PromptInputTextareaProps,
} from "./prompt-input.types.js";
import { promptShellVariants, promptTextareaVariants } from "./prompt-input.variants.js";
import {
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
      disabled={disabled ?? ctx.status === "disabled"}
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
}: {
  props: PromptInputProps;
  length: number;
  disabled: boolean;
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
        />
      )}
      <PromptInputTextarea />
      <DefaultToolbar
        onAttach={props.onAttach}
        models={props.models ?? []}
        selectedModel={props.selectedModel}
        onModelChange={props.onModelChange}
        toolbarLeft={props.toolbarLeft}
        toolbarRight={props.toolbarRight}
        maxLength={props.maxLength}
        length={length}
        disabled={disabled}
      />
    </>
  );
};

const PromptFeedback = ({ id, error, hint }: { id: string; error?: string; hint?: string }) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 px-1.5 text-xs font-medium text-destructive">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={id} className="m-0 px-1.5 text-[11px] text-muted-foreground">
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

export const PromptInput = (props: PromptInputProps) => {
  const feedbackId = useId();
  const c = usePromptController(props);
  const opts = resolvePromptOptions(props);
  const invalid = Boolean(props.error);
  const describedBy = props.error || props.hint ? feedbackId : undefined;
  const ctxValue = usePromptContextValue(props, c, opts.size, invalid, describedBy);
  const pickSuggestion = (item: string) => {
    c.updateText(item);
    props.onSelectSuggestion?.(item);
    c.focusInput();
  };

  return (
    <PromptCtx.Provider value={ctxValue}>
      <div
        data-slot="prompt-input"
        data-status={c.status}
        data-variant={opts.variant}
        className={cn("flex w-full max-w-2xl flex-col gap-2 font-sans", props.className)}
      >
        {opts.suggestions.length > 0 && opts.suggestionsPos === "top" && (
          <SuggestionChips suggestions={opts.suggestions} onPick={pickSuggestion} />
        )}
        {c.matchedSlash.length > 0 && (
          <SlashMenu commands={c.matchedSlash} activeIdx={c.safeSlashIdx} onPick={c.applySlash} />
        )}
        <div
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
              disabled={c.status === "disabled"}
            />
          )}
        </div>
        {opts.suggestions.length > 0 && opts.suggestionsPos === "bottom" && (
          <SuggestionChips suggestions={opts.suggestions} onPick={pickSuggestion} />
        )}
        <PromptFeedback id={feedbackId} error={props.error} hint={props.hint} />
      </div>
    </PromptCtx.Provider>
  );
};

export { PromptInputFooter, PromptInputHeader, PromptInputSubmit, PromptInputTools };
