"use client";

import { Calendar, Paperclip, Sparkles, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { isLinkChipSegment, isVariableSegment, safeMailUrl } from "./mail-compose.a-model.js";
import type {
  MailAttachmentsRowProps,
  MailBodyAreaProps,
  MailComposeLabels,
  MailLinkChipSegment,
  MailPromptBarProps,
  MailSegment,
  MailSubjectRowProps,
  MailVariableSegment,
} from "./mail-compose.types.js";
import { MCMP_CLS, mcmpVariableClass } from "./mail-compose.variants.js";

function VariablePill({ seg }: { seg: MailVariableSegment }) {
  const tone = seg.tone ?? "purple";
  return (
    <span data-slot="mcmp-var" data-tone={tone} className={mcmpVariableClass(tone)}>
      <span className="font-normal opacity-80">{"{"}</span>
      <span>{seg.variable}</span>
      <span className="font-normal opacity-80">{"}"}</span>
    </span>
  );
}

function LinkChipView({ seg }: { seg: MailLinkChipSegment }) {
  const safeHref = safeMailUrl(seg.href);
  const badge = (
    <span aria-hidden="true" className={MCMP_CLS.linkBadge}>
      {seg.icon ?? <Calendar size={9} strokeWidth={2.2} />}
    </span>
  );
  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        data-slot="mcmp-link-chip"
        className={MCMP_CLS.linkChip}
      >
        {badge}
        <span>{seg.chip}</span>
      </a>
    );
  }
  return (
    <span
      data-slot="mcmp-link-chip"
      data-unsafe-href={seg.href ? "blocked" : undefined}
      className={MCMP_CLS.linkChip}
    >
      {badge}
      <span>{seg.chip}</span>
    </span>
  );
}

function BodySegmentNode({ seg }: { seg: MailSegment }) {
  if (typeof seg === "string") return <span>{seg}</span>;
  if (isVariableSegment(seg)) return <VariablePill seg={seg} />;
  if (isLinkChipSegment(seg)) return <LinkChipView seg={seg} />;
  return null;
}

export function MailSubjectRow(p: MailSubjectRowProps) {
  const subjectId = useId();
  return (
    <div data-slot="mcmp-subject-row" className={MCMP_CLS.subjectRow}>
      <label htmlFor={subjectId} className={MCMP_CLS.rowLabel}>
        {p.labels.subjectLabel}
      </label>
      {p.streaming && p.cursorInSubject ? (
        <div className="min-w-0 text-[13px] leading-5 font-medium text-foreground">
          <input
            id={subjectId}
            type="text"
            value={p.streamedSubject}
            readOnly
            className="sr-only"
          />
          <span>{p.streamedSubject}</span>
          <span data-slot="mcmp-cursor" aria-hidden="true" className={MCMP_CLS.cursor} />
        </div>
      ) : (
        <input
          id={subjectId}
          type="text"
          data-slot="mcmp-subject-input"
          value={p.streaming ? p.streamedSubject : p.subject}
          readOnly={p.streaming}
          placeholder={p.labels.subjectPlaceholder}
          onChange={(e) => p.onSubjectChange(e.target.value)}
          className={MCMP_CLS.subjectInput}
        />
      )}
    </div>
  );
}

function BodyEditor({
  editText,
  labels,
  onEditChange,
  onEndEdit,
}: {
  editText: string;
  labels: MailComposeLabels;
  onEditChange: (value: string) => void;
  onEndEdit: () => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  const rowCount = Math.max(7, editText.split("\n").length);
  return (
    <div data-slot="mcmp-body" data-editing="true" className={MCMP_CLS.bodyWrap}>
      <textarea
        ref={textareaRef}
        data-slot="mcmp-body-textarea"
        aria-label={labels.bodyAriaLabel}
        placeholder={labels.bodyPlaceholder}
        rows={rowCount}
        value={editText}
        onChange={(e) => onEditChange(e.target.value)}
        onBlur={onEndEdit}
        className={MCMP_CLS.bodyTextarea}
      />
    </div>
  );
}

export function MailBodyArea(p: MailBodyAreaProps) {
  if (p.editing && !p.streaming) {
    return (
      <BodyEditor
        editText={p.editText}
        labels={p.labels}
        onEditChange={p.onEditChange}
        onEndEdit={p.onEndEdit}
      />
    );
  }
  const displayLines = p.streaming ? p.streamedLines : p.lines;
  const isEmpty = !p.streaming && displayLines.length === 0;
  return (
    <div data-slot="mcmp-body" data-editing="false" className={MCMP_CLS.bodyWrap}>
      {!p.streaming ? (
        <button
          type="button"
          data-slot="mcmp-body-trigger"
          aria-label={p.labels.editBody}
          onClick={p.onStartEdit}
          className="absolute inset-0 z-0 cursor-text appearance-none rounded-[6px] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
        />
      ) : null}
      <div className="pointer-events-none relative z-10">
        {isEmpty ? (
          <p className="m-0 min-h-[24px] text-[13.5px] leading-[24px] text-muted-foreground">
            {p.labels.bodyPlaceholder}
          </p>
        ) : (
          displayLines.map((line, lineIdx) => (
            <div key={`line-${lineIdx}`} data-slot="mcmp-body-line" className={MCMP_CLS.bodyLine}>
              {line.map((seg, segIdx) => (
                <BodySegmentNode key={`seg-${lineIdx}-${segIdx}`} seg={seg} />
              ))}
              {p.streaming && p.cursorLineIndex === lineIdx ? (
                <span data-slot="mcmp-cursor" aria-hidden="true" className={MCMP_CLS.cursor} />
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function MailAttachmentsRow(p: MailAttachmentsRowProps) {
  if (p.files.length === 0) return null;
  return (
    <div data-slot="mcmp-attachments" className={MCMP_CLS.attachRow}>
      {p.files.map((file, idx) => (
        <span
          key={`${file.name}-${file.size}-${idx}`}
          data-slot="mcmp-attachment-pill"
          className={MCMP_CLS.attachPill}
        >
          <Paperclip
            size={11}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0 text-muted-foreground"
          />
          <span className="truncate">{file.name}</span>
          <button
            type="button"
            data-slot="mcmp-attachment-remove"
            aria-label={p.labels.removeAttachment(file.name)}
            onClick={() => p.onRemove(idx)}
            className="inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[4px] border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <X size={10} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
}

export function MailPromptBar(p: MailPromptBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (p.focusSignal > 0) inputRef.current?.focus();
  }, [p.focusSignal]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || p.writing) return;
    p.onSubmit(trimmed);
    setValue("");
  };

  return (
    <form data-slot="mcmp-prompt-bar" onSubmit={handleSubmit} className={MCMP_CLS.promptBar}>
      <Sparkles size={13} strokeWidth={2} aria-hidden="true" className="shrink-0 text-signal" />
      <input
        ref={inputRef}
        type="text"
        data-slot="mcmp-prompt-input"
        aria-label={p.labels.promptPlaceholder}
        placeholder={p.labels.promptPlaceholder}
        value={value}
        disabled={p.writing}
        onChange={(e) => setValue(e.target.value)}
        className="h-7 min-w-0 flex-1 border-0 bg-transparent text-[12.5px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <button
        type="submit"
        data-slot="mcmp-prompt-submit"
        disabled={p.writing || value.trim().length === 0}
        className="inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center rounded-[6px] border-0 bg-signal px-2.5 text-[11.5px] font-medium text-signal-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-signal/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        {p.labels.promptSubmit}
      </button>
    </form>
  );
}
