"use client";

import { CheckIcon, CopyIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState } from "react";
import { SIDEBAR_FOCUS_RING } from "@/detail/sidebar-primitives";

const COPY_FEEDBACK_MS = 1600;

interface CopyPillProps {
  text: string;
  display: string;
  label: string;
}

export const CopyPill = ({ text, display, label }: CopyPillProps) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label}
        title={text}
        className={`inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-(--site-stage) px-3 font-mono text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent ${SIDEBAR_FOCUS_RING}`}
      >
        <span className="max-w-44 truncate">{display}</span>
        {copied ? (
          <CheckIcon weight="bold" aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
        ) : (
          <CopyIcon
            weight="bold"
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        )}
      </button>
      <output className="sr-only">{copied ? "已复制" : ""}</output>
    </>
  );
};

export const ModeSwitch = ({
  mode,
  onChange,
}: {
  mode: "preview" | "code";
  onChange: (next: "preview" | "code") => void;
}) => (
  <fieldset
    aria-label="视图模式"
    className="m-0 inline-flex min-w-0 items-center gap-0.5 rounded-full border-0 bg-(--site-stage) p-1"
  >
    {(
      [
        ["preview", "预览"],
        ["code", "代码"],
      ] as const
    ).map(([id, label]) => (
      <button
        key={id}
        type="button"
        aria-pressed={mode === id}
        onClick={() => onChange(id)}
        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) ${SIDEBAR_FOCUS_RING} ${
          mode === id
            ? "bg-(--site-surface) text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {label}
      </button>
    ))}
  </fieldset>
);
