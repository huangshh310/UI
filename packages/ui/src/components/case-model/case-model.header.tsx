"use client";

/**
 * CaseModel 顶栏：案件文件夹页签、材料到达列表与回放控制。
 */
import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@matt-ui/utils";
import { Clock, FileText, Folder, Pause, Play, RotateCcw } from "lucide-react";
import type { CaseView } from "./case-model.state.js";
import type { CaseModelItem } from "./case-model.types.js";
import { caseButton, caseColors, caseTray } from "./case-model.variants.js";

interface CaseFoldersProps {
  files: readonly CaseModelItem[];
  current: string;
  label: string;
}
export function CaseFolders({ files, current, label }: CaseFoldersProps) {
  return (
    <Tabs.List
      aria-label={label}
      activateOnFocus
      className="flex h-12 min-w-0 max-w-[57%] items-end pl-1"
    >
      {files.map((file, i) => {
        const active = file.id === current;
        return (
          <Tabs.Tab
            key={file.id}
            value={file.id}
            title={file.detail ? `${file.name} · ${file.detail}` : file.name}
            className={cn(
              caseButton,
              "relative -ml-1 flex h-12 min-w-0 items-center gap-2 rounded-t-xl px-2.5 pr-5 text-[13px] leading-5 font-medium shadow-sm ring-1 ring-border motion-safe:transition-colors",
              active
                ? "bg-card text-card-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent even:bg-muted/70",
            )}
            style={{ zIndex: active ? files.length + 1 : files.length - i }}
          >
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-lg bg-current/10"
              style={{ color: file.color ?? caseColors[i % caseColors.length] }}
            >
              <Folder size={15} />
            </span>
            <bdi className="truncate">{file.name}</bdi>
            {active && <span aria-hidden className="absolute inset-x-0 -bottom-1 h-2 bg-card" />}
          </Tabs.Tab>
        );
      })}
    </Tabs.List>
  );
}
export function CaseDocuments({ view, width }: { view: CaseView; width: number }) {
  const { file, run, labels } = view;
  const items = file.items ?? [];
  const compact = items.length * 98 + 60 > width * 0.43;
  return (
    <div className="flex h-10 min-w-0 items-center justify-end gap-2">
      {!!items.length && (
        <ul
          aria-label={labels.materials}
          className="m-0 flex min-w-0 list-none justify-end gap-1.5 overflow-hidden p-0.5"
        >
          {items.map((item) => {
            const present = run.done.has(item.id);
            const Icon = present ? FileText : Clock;
            return (
              <li
                key={item.id}
                title={item.label}
                className={cn(
                  "flex h-6 min-w-0 items-center gap-1 rounded-md px-1.5 text-xs",
                  present ? caseTray : "border border-dashed border-input/65 text-muted-foreground",
                )}
              >
                <Icon
                  aria-hidden
                  size={13}
                  className={cn("shrink-0", present && "text-(--case-blue)")}
                  data-slot={present ? "case-arrived" : undefined}
                />
                <span className={compact ? "sr-only" : "truncate"}>
                  <bdi>{item.label}</bdi>
                  <span className="sr-only">，{present ? labels.arrived : labels.notArrived}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <CaseControls view={view} />
    </div>
  );
}
function CaseControls({ view }: { view: CaseView }) {
  return (
    <div className="flex shrink-0 gap-0.5">
      <button
        type="button"
        className={caseControl}
        aria-label={view.paused ? view.labels.resume : view.labels.pause}
        aria-pressed={view.paused}
        onClick={() => view.setPaused(!view.paused)}
      >
        {view.paused ? <Play aria-hidden size={13} /> : <Pause aria-hidden size={13} />}
      </button>
      <button
        type="button"
        className={caseControl}
        aria-label={view.labels.restart}
        onClick={view.restart}
      >
        <RotateCcw aria-hidden size={13} />
      </button>
    </div>
  );
}
const caseControl = cn(
  caseButton,
  "grid size-[26px] place-items-center rounded-md text-muted-foreground hover:bg-muted",
);
