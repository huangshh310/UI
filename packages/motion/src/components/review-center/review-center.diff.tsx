import { cn } from "@matt-ui/utils";
import { ChevronDown, ChevronRight, FileCode2 } from "lucide-react";
import { useState } from "react";
import { parseDiffLines } from "./review-center.model.js";
import type { ReviewFile, ReviewFlaggedSpan } from "./review-center.types.js";
import { rvcProposalBox } from "./review-center.variants.js";

function diffRowClass(kind: "add" | "del" | "ctx" | "hunk") {
  if (kind === "add") return "bg-success/10 text-card-foreground";
  if (kind === "del") return "bg-destructive/10 text-card-foreground";
  if (kind === "hunk") return "bg-muted/80 text-muted-foreground";
  return "text-card-foreground";
}

function diffSign(kind: "add" | "del" | "ctx" | "hunk") {
  if (kind === "add") return "+";
  if (kind === "del") return "-";
  return " ";
}

export function DiffLines({
  file,
  activeFlag,
  onSelectFlag,
}: {
  file: ReviewFile;
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  const lines = file.diff ? parseDiffLines(file.diff, file.start) : [];
  return (
    <div className="border-0 border-t border-solid border-border">
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 代码差异区需支持键盘横向滚动
        tabIndex={0}
        className="m-0 overflow-x-auto py-1 font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring [scrollbar-width:thin]"
      >
        {lines.map((line, idx) => {
          const hit = (file.notes ?? []).find((note) => line.content.includes(note.text));
          return (
            <div key={idx} className={cn("flex min-w-max px-2.5", diffRowClass(line.kind))}>
              <span className="w-7 shrink-0 pe-2 text-end text-muted-foreground select-none tabular-nums">
                {line.num}
              </span>
              <span className="w-3 shrink-0 text-muted-foreground select-none">
                {diffSign(line.kind)}
              </span>
              {hit ? (
                <button
                  type="button"
                  onClick={() => onSelectFlag(hit)}
                  aria-pressed={activeFlag?.text === hit.text && activeFlag?.note === hit.note}
                  className="cursor-pointer border-0 border-b border-dashed border-warning bg-warning/15 p-0 text-start font-mono text-xs leading-5 text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  {line.content}
                </button>
              ) : (
                <span>{line.content || " "}</span>
              )}
            </div>
          );
        })}
      </pre>
    </div>
  );
}

export function FilesView({
  files,
  activeFlag,
  onSelectFlag,
}: {
  files: readonly ReviewFile[];
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <div className={rvcProposalBox}>
      {files.map((file, index) => {
        const open = openIndex === index;
        return (
          <div
            key={file.path}
            className={cn(index > 0 && "border-0 border-t border-solid border-border")}
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenIndex(open ? -1 : index)}
              className="m-0 flex h-8 w-full cursor-pointer appearance-none items-center gap-2 border-0 bg-muted/60 px-2.5 text-start font-mono text-xs leading-4 text-card-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring dark:bg-card/60"
            >
              {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              <FileCode2 size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{file.path}</span>
              <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                {file.added !== undefined && <span className="text-success">+{file.added}</span>}
                {file.removed !== undefined && (
                  <span className="text-destructive">-{file.removed}</span>
                )}
              </span>
            </button>
            {open && file.diff && (
              <DiffLines file={file} activeFlag={activeFlag} onSelectFlag={onSelectFlag} />
            )}
          </div>
        );
      })}
    </div>
  );
}
