"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { SendArrowGlyph } from "./prompt-history.icons.js";
import type { PromptHistoryLabels } from "./prompt-history.types.js";

export function PromptInlineEditor(props: {
  initialText: string;
  draftText?: string;
  focusOnMount: boolean;
  onSubmit: (text: string) => void;
  onCancel: () => void;
  labels: Pick<PromptHistoryLabels, "editPrompt" | "sendVersion">;
}) {
  const { initialText, draftText, focusOnMount, onSubmit, onCancel, labels } = props;
  const [value, setValue] = useState(draftText ?? initialText);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const displayValue = draftText ?? value;
  const changed = displayValue.trim().length > 0 && displayValue.trim() !== initialText.trim();

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!changed) return;
    onSubmit(displayValue.trim());
  };

  return (
    <form data-slot="prompt-history-edit" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        aria-label={labels.editPrompt}
        dir="auto"
        value={displayValue}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
        className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit font-medium outline-none"
        style={{ color: "var(--ph-ink)" }}
      />
      <button
        type="submit"
        disabled={!changed}
        data-slot="prompt-history-send"
        aria-label={labels.sendVersion}
      >
        <SendArrowGlyph />
      </button>
    </form>
  );
}
