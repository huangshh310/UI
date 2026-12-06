"use client";

/**
 * 示例：SelectionActions 完整编辑器划词微编辑条（含排版格式切换、语气/翻译下拉、复制与溢出更多菜单）。
 */
import { SelectionActions, type SelectionActionsSurface } from "@matt-ui/ui";
import { Check, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  MORE_ACTIONS,
  ORIGINAL_TEXT,
  PRIMARY_ACTIONS,
  buildFormatActions,
  buildSuggestionResult,
  type SuggestionResult,
} from "./demo-data";

const DocToolbarHeader = ({
  surface,
  modified,
  onSurface,
  onReset,
}: {
  surface: SelectionActionsSurface;
  modified: boolean;
  onSurface: (next: SelectionActionsSurface) => void;
  onReset: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 border-b border-solid border-border/60 pb-2.5 dark:border-white/[0.08]">
    <span className="font-mono text-[11px] text-muted-foreground">门店排产备忘 · 草稿</span>
    <div className="flex items-center gap-1.5">
      {modified && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-solid border-border bg-transparent px-2 font-sans text-[11px] text-muted-foreground hover:text-foreground"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>还原</span>
        </button>
      )}
      <div className="inline-flex rounded-full border border-solid border-border bg-muted/65 p-0.5 dark:border-white/10">
        {(["card", "obsidian"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={surface === mode}
            onClick={() => onSurface(mode)}
            className={`cursor-pointer rounded-full border-0 px-2 py-0.5 font-sans text-[11px] font-medium transition-colors ${
              surface === mode
                ? "bg-card text-foreground shadow-xs"
                : "bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {mode === "card" ? "浅浮条" : "曜石条"}
          </button>
        ))}
      </div>
    </div>
  </div>
);

const SuggestionBanner = ({
  result,
  onApply,
  onDismiss,
}: {
  result: SuggestionResult;
  onApply: () => void;
  onDismiss: () => void;
}) => (
  <div className="flex flex-col gap-2.5 rounded-xl border border-solid border-border/90 bg-secondary/50 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.04]">
    <div className="flex items-center justify-between gap-2">
      <span className="font-medium text-foreground">{result.title}</span>
      <button
        type="button"
        aria-label="关闭建议"
        onClick={onDismiss}
        className="inline-flex size-5 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    </div>
    <p className="m-0 leading-relaxed text-foreground/85">{result.content}</p>
    {result.replaceable && (
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          放弃
        </button>
        <button
          type="button"
          onClick={onApply}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border-0 bg-foreground px-2.5 font-sans text-[11px] font-medium text-background transition-opacity hover:opacity-90"
        >
          <Check aria-hidden="true" className="size-3" />
          <span>替换原文</span>
        </button>
      </div>
    )}
  </div>
);

const useEditorSelectionDemo = () => {
  const [sentence, setSentence] = useState(ORIGINAL_TEXT);
  const [formats, setFormats] = useState({ bold: false, italic: false, code: false });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleAction = (id: string, custom?: string) => {
    if (id === "bold" || id === "italic" || id === "code") {
      setFormats((prev) => ({ ...prev, [id]: !prev[id] }));
      return;
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      setResult(buildSuggestionResult(id, custom));
    }, 360);
  };

  const reset = () => {
    setSentence(ORIGINAL_TEXT);
    setFormats({ bold: false, italic: false, code: false });
    setResult(null);
  };
  const apply = () => {
    if (!result) return;
    setSentence(result.content);
    setResult(null);
  };

  const modified = sentence !== ORIGINAL_TEXT || formats.bold || formats.italic || formats.code;
  return {
    sentence,
    formats,
    loading,
    result,
    modified,
    handleAction,
    reset,
    apply,
    dismiss: () => setResult(null),
  };
};

export default function SelectionActionsBasicDemo() {
  const [surface, setSurface] = useState<SelectionActionsSurface>("card");
  const st = useEditorSelectionDemo();
  const markTone = [
    st.formats.bold && "font-semibold",
    st.formats.italic && "italic",
    st.formats.code && "font-mono text-[13px]",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 py-1">
      <div className="flex w-full flex-col gap-3.5 rounded-2xl border border-solid border-border/90 bg-card p-5 shadow-xs dark:border-white/10">
        <DocToolbarHeader
          surface={surface}
          modified={st.modified}
          onSurface={setSurface}
          onReset={st.reset}
        />
        <p className="m-0 text-sm leading-7 text-foreground/90">
          开心果风味在周末持续领跑门店销量，冷柜周转速度较平日提升 38%。
          <mark
            className={`rounded-md bg-sky-500/12 px-1.5 py-0.5 text-foreground ring-1 ring-inset ring-sky-500/20 dark:bg-sky-400/18 dark:text-neutral-100 dark:ring-sky-400/25 ${markTone}`}
          >
            {st.sentence}
          </mark>
        </p>
        <div className="flex justify-center pt-1">
          <SelectionActions
            selectedText={st.sentence}
            formatActions={buildFormatActions(st.formats)}
            actions={PRIMARY_ACTIONS}
            moreActions={MORE_ACTIONS}
            showCopy
            surface={surface}
            loading={st.loading}
            onAction={(id) => st.handleAction(id)}
            onSubmitInstruction={(cmd) => st.handleAction("custom", cmd)}
          />
        </div>
        {st.result && (
          <SuggestionBanner result={st.result} onApply={st.apply} onDismiss={st.dismiss} />
        )}
      </div>
    </div>
  );
}
