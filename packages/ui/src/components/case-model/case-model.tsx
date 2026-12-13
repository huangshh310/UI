"use client";

import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@matt-ui/utils";
import { Clock, FileText, Folder, Pause, Play, RotateCcw } from "lucide-react";
import { useMemo, useState, type ComponentProps } from "react";
import { CaseTrigger } from "./case-model.detail.js";
import { caseLayout, CaseWires, type CaseLayout } from "./case-model.layout.js";
import { useCaseRun, type CaseOptions, type CaseView } from "./case-model.state.js";
import type { CaseFile, CaseModelProps } from "./case-model.types.js";
import {
  caseButton,
  caseColors,
  caseInset,
  caseModelVariants,
  caseMotion,
  caseTray,
} from "./case-model.variants.js";
import { CaseViewport } from "./case-model.viewport.js";

function CaseFolders({ files, current }: { files: readonly CaseFile[]; current: string }) {
  return (
    <Tabs.List
      aria-label="案件"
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
function CaseDocuments({ view, width }: { view: CaseView; width: number }) {
  const { file, run } = view;
  const items = file.items ?? [];
  const compact = items.length * 98 + 60 > width * 0.43;
  return (
    <div className="flex h-10 min-w-0 items-center justify-end gap-2">
      {!!items.length && (
        <ul
          aria-label="案件材料"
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
                  present ? caseTray : "border border-dashed border-input text-muted-foreground",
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
                  <span className="sr-only">，{present ? "已到达" : "未到达"}</span>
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
        aria-label={view.paused ? "继续" : "暂停"}
        onClick={() => view.setPaused(!view.paused)}
      >
        {view.paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
      <button type="button" className={caseControl} aria-label="重新开始" onClick={view.restart}>
        <RotateCcw size={13} />
      </button>
    </div>
  );
}
const caseControl = cn(
  caseButton,
  "grid size-[26px] place-items-center rounded-md text-muted-foreground hover:bg-muted",
);
function CasePlan({ layout, view, scale }: { layout: CaseLayout; view: CaseView; scale: number }) {
  return (
    <Tabs.Panel
      value={view.file.id}
      tabIndex={-1}
      data-slot="case-panel"
      className={cn(caseTray, "relative rounded-2xl rounded-tl-none outline-none")}
      style={{ height: layout.height }}
    >
      <CaseAreas layout={layout} />
      <CaseWires layout={layout} run={view.run} />
      {layout.columns.map(({ stage, x, nodes }) => (
        <div key={stage.id} style={{ left: x + 16 }} className="absolute top-0 w-[208px]">
          {nodes.map((place) => (
            <CaseTrigger
              key={place.node.id}
              top={layout.top.has(place.node.id)}
              place={place}
              view={view}
              scale={scale}
            />
          ))}
        </div>
      ))}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {view.run.message}
      </span>
    </Tabs.Panel>
  );
}
function CaseAreas({ layout }: { layout: CaseLayout }) {
  return layout.columns.map(({ stage, x }) => (
    <div
      key={stage.id}
      style={{ left: x }}
      className={cn(
        caseInset,
        "absolute inset-y-4 w-[240px] rounded-2xl border border-dashed border-foreground/10 p-3",
      )}
    >
      <bdi
        className={cn(
          caseTray,
          "block w-fit max-w-full truncate rounded-sm px-1.5 text-[11px] leading-[18px] text-muted-foreground",
        )}
      >
        {stage.label}
      </bdi>
    </div>
  ));
}
interface CaseBoardProps {
  files: readonly CaseFile[];
  file: CaseFile;
  options: CaseOptions;
  choose: (id: string) => void;
}
function CaseBoard({ files, file, options, choose }: CaseBoardProps) {
  const view = useCaseRun(file, options);
  const layout = useMemo(() => caseLayout(file), [file]);
  return (
    <CaseViewport width={layout.width} close={() => view.setOpened(null)}>
      {(scale) => (
        <Tabs.Root
          value={file.id}
          onValueChange={(id) => choose(String(id))}
          data-paused={view.paused || !!view.opened || undefined}
        >
          <div className="flex h-12 justify-between gap-3">
            <CaseFolders files={files} current={file.id} />
            <CaseDocuments view={view} width={layout.width} />
          </div>
          <CasePlan key={file.id} layout={layout} view={view} scale={scale} />
        </Tabs.Root>
      )}
    </CaseViewport>
  );
}
export function CaseModel({
  defaultCase,
  onCaseChange,
  autoApprove,
  loop,
  onPlan,
  onApprove,
  className,
  ...props
}: CaseModelProps) {
  const [selected, select] = useState(defaultCase);
  const [files, native] = caseInputs(props);
  const file = files.find((f) => f.id === selected) ?? files[0];
  const choose = (id: string) => {
    if (id !== file?.id) {
      select(id);
      onCaseChange?.(id);
    }
  };
  return (
    <div {...native} dir="ltr" data-slot="case-model" className={cn(caseModelVariants, className)}>
      <style>{caseMotion}</style>
      {file ? (
        <CaseBoard
          files={files}
          file={file}
          options={{ autoApprove, loop, onPlan, onApprove }}
          choose={choose}
        />
      ) : (
        <div className="py-8 text-center text-muted-foreground">暂无案件</div>
      )}
    </div>
  );
}
function caseInputs(props: CaseModelProps): [readonly CaseFile[], ComponentProps<"div">] {
  if (props.cases) {
    const { cases, ...native } = props;
    return [cases, native];
  }
  const { name, detail, color, stages, items, tasks, milestones, planned, ...native } = props;
  return [
    [{ id: "single", name, detail, color, stages, items, tasks, milestones, planned }],
    native,
  ];
}
