"use client";

/**
 * 示例：图形化视图与 renderSurfaceText 纯文本降级实时对照，附带可复制的模型系统提示词规范。
 */
import { AiSurface, renderSurfaceText } from "@matt-ui/ui";
import { useState } from "react";
import { FALLBACK_SCHEMA, FALLBACK_VIEW, SURFACE_PROMPT_CONTRACT } from "./data";

const TAB_ACTIVE =
  "cursor-pointer rounded-md border border-solid border-border bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-ring";

const TAB_IDLE =
  "cursor-pointer rounded-md border border-solid border-transparent bg-transparent px-2.5 py-1 font-sans text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const FallbackToolbar = ({
  mode,
  copied,
  onModeChange,
  onCopy,
}: {
  mode: "text" | "prompt";
  copied: boolean;
  onModeChange: (next: "text" | "prompt") => void;
  onCopy: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 bg-muted/35 px-3.5 py-2">
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onModeChange("text")}
        className={mode === "text" ? TAB_ACTIVE : TAB_IDLE}
      >
        纯文本降级摘要
      </button>
      <button
        type="button"
        onClick={() => onModeChange("prompt")}
        className={mode === "prompt" ? TAB_ACTIVE : TAB_IDLE}
      >
        模型提示词规范
      </button>
    </div>
    {mode === "prompt" && (
      <button
        type="button"
        onClick={onCopy}
        className="cursor-pointer rounded-lg border border-solid border-border bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground shadow-xs outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied ? "已复制规范" : "复制提示词契约"}
      </button>
    )}
  </div>
);

const AiSurfaceTextFallback = () => {
  const [data, setData] = useState<Record<string, unknown>>({ note: "核心链路延迟平稳" });
  const [mode, setMode] = useState<"text" | "prompt">("text");
  const [copied, setCopied] = useState(false);

  const rightOutput =
    mode === "text" ? renderSurfaceText(FALLBACK_VIEW, data) : SURFACE_PROMPT_CONTRACT;

  const copyPrompt = () => {
    navigator.clipboard?.writeText(SURFACE_PROMPT_CONTRACT).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
      <AiSurface
        schema={FALLBACK_SCHEMA}
        uischema={FALLBACK_VIEW}
        data={data}
        onDataChange={(next) => setData(next)}
      />
      <div className="flex flex-col overflow-hidden rounded-xl border border-solid border-border bg-card">
        <FallbackToolbar mode={mode} copied={copied} onModeChange={setMode} onCopy={copyPrompt} />
        <pre
          data-testid="surface-text-output"
          className="m-0 flex-1 overflow-auto p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground"
        >
          {rightOutput}
        </pre>
      </div>
    </div>
  );
};

export default AiSurfaceTextFallback;
