/**
 * PromptTray 的顶部附件托盘层与微型文件/图像/语音胶囊组件。
 */
import { cn } from "@matt-ui/utils";
import { Image as ImageIcon, X } from "lucide-react";
import { useRef, type KeyboardEvent } from "react";
import { ptClassifyFileBadge, ptFileTooltip } from "./prompt-tray.model.js";
import type { PromptTrayFile, PromptTrayLabels } from "./prompt-tray.types.js";
import {
  ptBadgeColorClass,
  ptPill,
  ptPillRemove,
  ptShelfClosed,
  ptShelfOpen,
  ptShelfOuter,
  ptThinkingRow,
} from "./prompt-tray.variants.js";

function ImageFileGlyph({ url }: { url?: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt=""
        aria-hidden="true"
        className="h-[18px] w-[18px] shrink-0 rounded-[4px] border border-border/80 object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[18px] w-[18px] shrink-0 flex-col justify-between overflow-hidden rounded-[4px] border border-border/80 bg-muted/70 p-[2px]"
    >
      <span className="h-[4px] w-full rounded-[1px] bg-border" />
      <ImageIcon className="mx-auto h-2.5 w-2.5 text-muted-foreground" />
    </span>
  );
}

function PromptTrayFileGlyph({ file }: { file: PromptTrayFile }) {
  if (file.kind === "image") return <ImageFileGlyph url={file.url} />;

  if (file.kind === "voice") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center gap-[1.5px] rounded-[4px] bg-trail-soft text-trail-strong"
      >
        <span className="h-1.5 w-[2px] rounded-full bg-current" />
        <span className="h-3 w-[2px] rounded-full bg-current" />
        <span className="h-2 w-[2px] rounded-full bg-current" />
      </span>
    );
  }

  const badge = ptClassifyFileBadge(file);
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[18px] w-[16px] shrink-0 items-end justify-center overflow-hidden rounded-[3px] border border-border/80 bg-card shadow-2xs"
    >
      <span className="absolute top-0 right-0 h-[4px] w-[4px] rounded-bl-[2px] bg-border/80" />
      <span
        className={cn(
          "mb-[2px] rounded-[2px] px-[2px] py-[1px] font-mono text-[6px] leading-none font-bold tracking-tight",
          ptBadgeColorClass(badge.tone),
        )}
      >
        {badge.label}
      </span>
    </span>
  );
}

interface PillItemProps {
  file: PromptTrayFile;
  index: number;
  removeLabel: string;
  onRemove: () => void;
  onRegister: (index: number, el: HTMLButtonElement | null) => void;
  onNavigate: (index: number, event: KeyboardEvent<HTMLButtonElement>) => void;
}

function PromptTrayFilePill({
  file,
  index,
  removeLabel,
  onRemove,
  onRegister,
  onNavigate,
}: PillItemProps) {
  return (
    <li className={ptPill} title={ptFileTooltip(file)} data-slot="prompt-tray-file">
      <button
        ref={(el) => onRegister(index, el)}
        type="button"
        className="flex min-w-0 flex-1 items-center gap-1.5 text-left focus:outline-none"
        onKeyDown={(event) => onNavigate(index, event)}
      >
        <PromptTrayFileGlyph file={file} />
        <span className="truncate text-[12.5px] font-medium text-foreground">{file.name}</span>
      </button>
      <button type="button" aria-label={removeLabel} className={ptPillRemove} onClick={onRemove}>
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
      {file.loading && (
        <span
          aria-hidden="true"
          data-slot="prompt-tray-file-loading"
          className="absolute right-1.5 bottom-0 left-1.5 h-[2px] rounded-full bg-trail motion-safe:animate-pulse"
        />
      )}
    </li>
  );
}

interface PromptTrayShelfProps {
  files: readonly PromptTrayFile[];
  labels: PromptTrayLabels;
  onRemove: (fileId: string) => void;
  onFocusComposer: () => void;
}

interface PillKeyContext {
  index: number;
  files: readonly PromptTrayFile[];
  pillMap: Map<number, HTMLButtonElement>;
  onRemove: (fileId: string) => void;
  onFocusComposer: () => void;
}

function removePillAt(ctx: PillKeyContext) {
  const target = ctx.files[ctx.index];
  if (!target) return;
  ctx.onRemove(target.id);
  if (ctx.files.length <= 1) ctx.onFocusComposer();
  else ctx.pillMap.get(Math.max(0, ctx.index - 1))?.focus();
}

function handlePillKeyDown(event: KeyboardEvent<HTMLButtonElement>, ctx: PillKeyContext) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    ctx.pillMap.get(Math.min(ctx.files.length - 1, ctx.index + 1))?.focus();
    return;
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    ctx.pillMap.get(Math.max(0, ctx.index - 1))?.focus();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "Escape") {
    event.preventDefault();
    ctx.onFocusComposer();
    return;
  }
  if (event.key === "Backspace" || event.key === "Delete") {
    event.preventDefault();
    removePillAt(ctx);
  }
}

export function PromptTrayShelf({
  files,
  labels,
  onRemove,
  onFocusComposer,
}: PromptTrayShelfProps) {
  const pillRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const register = (index: number, el: HTMLButtonElement | null) => {
    if (el) pillRefs.current.set(index, el);
    else pillRefs.current.delete(index);
  };

  return (
    <div
      data-slot="prompt-tray-shelf"
      className={cn(ptShelfOuter, files.length > 0 ? ptShelfOpen : ptShelfClosed)}
    >
      <div className="min-h-0 overflow-hidden">
        {files.length > 0 && (
          <ul
            aria-label={labels.shelfAriaLabel}
            className="m-0 flex list-none items-center gap-1 overflow-x-auto px-0 pt-0 pb-1"
          >
            {files.map((file, index) => (
              <PromptTrayFilePill
                key={file.id}
                file={file}
                index={index}
                removeLabel={labels.removeFileAria(file.name)}
                onRemove={() => onRemove(file.id)}
                onRegister={register}
                onNavigate={(idx, e) =>
                  handlePillKeyDown(e, {
                    index: idx,
                    files,
                    pillMap: pillRefs.current,
                    onRemove,
                    onFocusComposer,
                  })
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const DOT_MATRIX = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function PromptTrayThinkingRow({
  modelLabel,
  showTimer,
  elapsedSeconds,
  labels,
}: {
  modelLabel: string;
  showTimer: boolean;
  elapsedSeconds: number;
  labels: PromptTrayLabels;
}) {
  return (
    <output data-slot="prompt-tray-thinking" className={ptThinkingRow}>
      <span aria-hidden="true" className="grid h-3.5 w-3.5 shrink-0 grid-cols-3 gap-[2px] p-[1px]">
        {DOT_MATRIX.map((idx) => (
          <span
            key={idx}
            className="h-[2.5px] w-[2.5px] rounded-full bg-muted-foreground/75 motion-safe:animate-pulse"
            style={{ animationDelay: `${(idx % 4) * 140}ms` }}
          />
        ))}
      </span>
      <span className="font-medium text-foreground">{labels.thinkingText(modelLabel)}</span>
      {showTimer && (
        <span data-testid="prompt-tray-thinking-timer" className="font-mono tabular-nums">
          · {elapsedSeconds.toFixed(1)}s
        </span>
      )}
    </output>
  );
}
