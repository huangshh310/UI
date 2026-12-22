"use client";

/**
 * 正文区：点击行内编辑，失焦保存；切换语气时正文淡入换新文案。
 * [文本] 片段渲染为下划线链接。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import type { ReactNode } from "react";
import { EMAIL_DRAFT_FOCUS_RING } from "./email-draft.variants.js";

/** 将正文中的 [文本] 片段渲染为下划线文本；草稿预览不可跳转，编辑态会还原为纯文本语法 */
const renderBodyText = (text: string): ReactNode => {
  const parts = text.split(/(\[[^\]]+\])/g);
  if (parts.length === 1) return text;
  return parts.map((part, index) => {
    const match = /^\[([^\]]+)\]$/.exec(part);
    if (!match) return <span key={index}>{part}</span>;
    return (
      <span
        key={index}
        className="font-medium text-foreground underline decoration-foreground/60 underline-offset-2"
      >
        {match[1]}
      </span>
    );
  });
};

const BodyEditor = ({
  body,
  label,
  onChange,
  onBlur,
}: {
  body: string;
  label: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) => {
  const bodyId = useId();
  return (
    <div className="px-4 py-3">
      <textarea
        id={bodyId}
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户点击正文或编辑按钮进入编辑，焦点应直接进入
        autoFocus
        value={body}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        rows={Math.min(10, Math.max(4, body.split("\n").length + 1))}
        className={cn(
          "w-full resize-y rounded-xl border border-solid border-transparent bg-card shadow-xs px-3 py-2 text-[13px] leading-relaxed text-foreground dark:border-white/12 dark:bg-white/[0.03]",
          EMAIL_DRAFT_FOCUS_RING,
        )}
      />
    </div>
  );
};

const BodyPreview = ({
  body,
  toneId,
  onStartEditing,
}: {
  body: string;
  toneId: string | undefined;
  onStartEditing: () => void;
}) => (
  <div className="px-4 py-3">
    <button
      type="button"
      onClick={onStartEditing}
      className={cn(
        "block w-full cursor-text rounded-lg border-0 bg-transparent px-1 py-0.5 text-left transition-colors hover:bg-accent/50",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
      )}
    >
      <span key={`${toneId ?? ""}:${body.length}`} className="ed-fade-in block">
        {body
          .split("\n")
          .filter((line) => line.trim().length > 0)
          .map((line, index) => (
            <span key={index} className="block text-[13px] leading-relaxed text-foreground/90">
              {renderBodyText(line)}
            </span>
          ))}
      </span>
    </button>
  </div>
);

/** 正文区：点击行内编辑，失焦保存；切换语气时正文淡入换新文案 */
export const BodySection = ({
  body,
  editing,
  toneId,
  label,
  onStartEditing,
  onChange,
  onBlur,
}: {
  body: string;
  editing: boolean;
  toneId: string | undefined;
  label: string;
  onStartEditing: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
}) => {
  if (editing) {
    return <BodyEditor body={body} label={label} onChange={onChange} onBlur={onBlur} />;
  }
  return <BodyPreview body={body} toneId={toneId} onStartEditing={onStartEditing} />;
};
