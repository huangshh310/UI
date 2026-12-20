import { cn } from "@matt-ui/utils";
import { useId, useLayoutEffect, useRef } from "react";
import { ComposerActions } from "./chat-composer.controls.js";
import type { ComposerState } from "./chat-composer.state.js";

function ComposerHeard({ state }: { state: ComposerState }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    el.scrollTop = el.scrollHeight;
  });
  return (
    <div
      ref={box}
      aria-hidden
      dir="auto"
      data-slot="composer-heard"
      className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
    >
      {state.message && `${state.message} `}
      {state.tokens.map((word, i) => (
        <b className="inline-block max-w-full font-normal text-muted-foreground" key={i}>
          {word}
        </b>
      ))}
    </div>
  );
}

interface FieldProps {
  state: ComposerState;
  placeholder: string;
  id: string;
  errorId?: string;
}

function ComposerTextarea({ state, placeholder, id, errorId }: FieldProps) {
  const { field, recording, message, heard, options, labels } = state;
  const value = recording ? [message, heard].filter(Boolean).join(" ") : message;
  const isReadOnly = recording || Boolean(options.readOnly);
  return (
    <textarea
      id={id}
      ref={field}
      rows={1}
      data-slot="composer-message"
      aria-label={labels.message}
      placeholder={recording ? "" : placeholder}
      dir="auto"
      disabled={options.disabled}
      readOnly={isReadOnly}
      required={options.required}
      aria-required={options.required || undefined}
      aria-invalid={options.error ? true : undefined}
      aria-describedby={errorId}
      value={value}
      onChange={(e) => {
        if (!isReadOnly) state.edit(e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || recording) return;
        e.preventDefault();
        state.send();
      }}
      className={cn(
        "absolute inset-0 m-0 block h-full w-full resize-none appearance-none overflow-y-auto rounded-none border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] text-card-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60",
        recording && "overflow-hidden text-transparent caret-transparent",
      )}
    />
  );
}

function ComposerField(props: FieldProps) {
  const { recording, message, heard } = props.state;
  const value = recording ? [message, heard].filter(Boolean).join(" ") : message;
  return (
    <div
      data-slot="composer-field"
      className="relative mx-[5px] grid min-h-[49px] text-[16px] leading-[24px]"
    >
      <div
        aria-hidden
        dir="auto"
        className="invisible col-start-1 row-start-1 max-h-40 overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
      >
        {value}
        {"\u200b"}
      </div>
      <ComposerTextarea {...props} />
      {recording && <ComposerHeard state={props.state} />}
    </div>
  );
}

export function ComposerWrite({
  state,
  placeholder,
  errorId,
}: {
  state: ComposerState;
  placeholder: string;
  errorId?: string;
}) {
  const id = useId();
  const { anchor, labels } = state;
  return (
    <div
      ref={anchor}
      data-slot="composer-write"
      className={cn(
        "relative rounded-4xl bg-card px-[12px] pt-[17px] pb-[12px] shadow-xs has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring",
        state.options.error && "ring-1 ring-destructive",
      )}
    >
      <label htmlFor={id} className="absolute inset-0 cursor-text rounded-[inherit]">
        <span className="sr-only">{labels.message}</span>
      </label>
      <ComposerField state={state} placeholder={placeholder} id={id} errorId={errorId} />
      <div
        data-slot="composer-tools"
        className="pointer-events-none relative mt-[17px] flex min-w-0 items-center gap-[5px] @max-[340px]:text-[14px] [&_button:enabled]:pointer-events-auto"
      >
        <ComposerActions state={state} />
      </div>
    </div>
  );
}
