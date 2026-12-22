// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Link2,
  Pencil,
  Search,
  ShieldCheck,
  Undo2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

export const rvcRoot =
  "@container/review group/review mx-auto box-border flex w-full max-w-[47.25rem] min-w-0 flex-col overflow-hidden rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border data-[surface=classic]:rounded-2xl data-[surface=classic]:bg-muted dark:data-[surface=classic]:bg-background/80 [&_*]:box-border";

export const rvcHeader =
  "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-0 border-b border-solid border-border bg-card px-3.5 py-2.5 group-data-[surface=classic]/review:bg-muted/80 dark:group-data-[surface=classic]/review:bg-card";

export const rvcLayout =
  "grid min-h-0 flex-1 grid-cols-1 @min-[40rem]/review:h-[34rem] @min-[40rem]/review:grid-cols-[16.75rem_minmax(0,1fr)]";

export const rvcQueuePane =
  "flex min-h-0 flex-col border-0 border-b border-solid border-border bg-card group-data-[surface=classic]/review:bg-muted/50 @min-[40rem]/review:border-e @min-[40rem]/review:border-b-0 dark:group-data-[surface=classic]/review:bg-card/60";

export const rvcFilterBtn =
  "m-0 inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none";

export const rvcFilterActive =
  "bg-muted font-medium text-card-foreground group-data-[surface=classic]/review:bg-card group-data-[surface=classic]/review:shadow-xs group-data-[surface=classic]/review:ring-1 group-data-[surface=classic]/review:ring-border";

export const rvcQueueList =
  "m-0 flex max-h-[12.25rem] list-none flex-col gap-0.5 overflow-x-hidden overflow-y-auto overscroll-contain p-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring @min-[40rem]/review:max-h-none @min-[40rem]/review:flex-1 [scrollbar-width:thin]";

export const rvcQueueRow =
  "m-0 flex h-14 w-full min-w-0 cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start font-sans text-xs leading-4 text-inherit transition-colors duration-(--ui-duration-fast) hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring motion-reduce:transition-none";

export const rvcQueueRowActive =
  "bg-muted/90 ring-1 ring-border/80 hover:bg-muted/90 group-data-[surface=classic]/review:bg-card group-data-[surface=classic]/review:shadow-xs group-data-[surface=classic]/review:ring-1 group-data-[surface=classic]/review:ring-border";

export const rvcIconBox =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-card-foreground group-data-[surface=classic]/review:rounded-lg group-data-[surface=classic]/review:bg-card group-data-[surface=classic]/review:shadow-xs group-data-[surface=classic]/review:ring-1 group-data-[surface=classic]/review:ring-border [&_svg]:size-3.5";

export const rvcDetailPane =
  "flex min-h-0 flex-1 flex-col bg-card dark:group-data-[surface=classic]/review:bg-card";

export const rvcDetailScroll =
  "flex min-h-0 flex-1 flex-col gap-3.5 overflow-x-hidden overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring [scrollbar-width:thin]";

export const rvcFooter =
  "flex flex-wrap items-center gap-1.5 border-0 border-t border-solid border-border bg-card px-4 py-2.5 group-data-[surface=classic]/review:bg-muted/50 dark:group-data-[surface=classic]/review:bg-background/40";

export const rvcBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 font-sans text-xs leading-4 font-medium text-card-foreground shadow-xs ring-1 ring-border transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent disabled:cursor-default disabled:opacity-45 group-data-[surface=classic]/review:rounded-lg motion-reduce:transition-none";

export const rvcBtnPrimary =
  "bg-foreground text-background ring-0 hover:bg-foreground/90 active:bg-foreground/85";

export const rvcKeycap =
  "hidden items-center rounded-sm bg-muted px-1 py-px font-mono text-xs leading-4 text-muted-foreground @min-[40rem]/review:inline-flex";

export const rvcKeycapPrimary =
  "hidden items-center rounded-sm bg-background/20 px-1 py-px font-mono text-xs leading-4 text-background @min-[40rem]/review:inline-flex";

export const rvcFlag =
  "m-0 inline cursor-pointer appearance-none rounded-sm border-0 border-b border-dashed border-warning bg-warning/15 px-0.5 py-0 text-start font-inherit text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-warning/20";

export const rvcFlagActive = "ring-1 ring-warning";

export const rvcProposalBox =
  "overflow-hidden rounded-lg bg-muted/45 ring-1 ring-border group-data-[surface=classic]/review:rounded-xl dark:bg-background/50";
export type ReviewRisk = "high" | "medium" | "low";

export type ReviewFilter = "all" | "high" | "unsure";

export type ReviewOrder = "risk" | "oldest" | "given";

export type ReviewSurface = "clean" | "classic";

export interface ReviewFlaggedSpan {
  text: string;
  note: string;
  source?: string;
}

export type ReviewTextPart = string | ReviewFlaggedSpan;

export type ReviewText = string | readonly ReviewTextPart[];

export interface ReviewCenterField {
  key?: string;
  label: string;
  value: ReviewText;
}

export interface ReviewFile {
  path: string;
  added?: number;
  removed?: number;
  diff?: string;
  start?: number;
  notes?: readonly ReviewFlaggedSpan[];
}

export interface ReviewStep {
  title: string;
  tool?: string;
  icon?: ReactNode;
  detail?: ReviewText;
  flagged?: boolean;
  note?: string;
}

export interface ReviewCenterSource {
  label: string;
  icon?: ReactNode;
}

export interface ReviewItem {
  id: string;
  title: string;
  agent: string;
  model?: string;
  icon?: ReactNode;
  type: string;
  risk: ReviewRisk;
  confidence: number;
  createdAt: number;
  reasoning?: string;
  fields?: readonly ReviewCenterField[];
  body?: ReviewText;
  bodyLabel?: string;
  format?: "text" | "code";
  files?: readonly ReviewFile[];
  steps?: readonly ReviewStep[];
  sources?: readonly ReviewCenterSource[];
}

export type ReviewCenterData = readonly ReviewItem[];

export interface ReviewDecisionResult {
  decision: "approve" | "reject";
  reason?: string;
  text?: string;
  fields?: Record<string, string>;
}

export interface ReviewDraft {
  text?: string;
  fields?: Record<string, string>;
}

export interface ReviewCenterHandle {
  approve: () => void;
  reject: (reason?: string) => void;
  edit: () => void;
  setDraft: (draft: ReviewDraft) => void;
  save: () => void;
  cancel: () => void;
  skip: () => void;
  next: () => void;
  previous: () => void;
  undo: () => void;
  peek: (index: number) => void;
  select: (id: string) => void;
}

export interface ReviewCenterLabels extends DataStateLabels {
  title: string;
  riskHigh: string;
  riskMedium: string;
  allCaughtUpTitle: string;
  allCaughtUpDescription: (reviewed: number, total: number) => string;
  reasoning: string;
  reviewedSuffix: string;
  longestWait: (age: string) => string;
  justNow: string;
  approved: string;
  approvedEdited: string;
  rejected: string;
  rejectedWithReason: (reason: string) => string;
  undo: string;
  filterAll: string;
  filterHigh: string;
  filterUnsure: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  queueAriaLabel: string;
  skippedTag: string;
  noMatchingItems: string;
  approve: string;
  edit: string;
  reject: string;
  skip: string;
  saveAndApprove: string;
  cancel: string;
  reasonLabel: string;
  customReasonPlaceholder: string;
  customReasonAriaLabel: string;
  confirmReject: string;
  bodyLabel: string;
  editBodyAriaLabel: string;
  flagCount: (count: number) => string;
  flaggedAriaLabel: (text: string) => string;
  agentNoteTitle: string;
  closeNote: string;
  announcedDecision: (decision: "approve" | "reject", pending: number) => string;
  defaultReasons: readonly string[];
}

export interface ReviewCenterBaseProps
  extends Omit<ComponentProps<"div">, "ref" | "children" | "title">, DataStatusProps {
  ref?: Ref<ReviewCenterHandle>;
  /** 兼容旧用法的待审列表；推荐使用 data + adapter */
  items?: readonly ReviewItem[];
  title?: ReactNode;
  reviewed?: number;
  total?: number;
  sla?: number;
  now?: number;
  lowConfidence?: number;
  reasons?: readonly string[];
  order?: ReviewOrder;
  /** 受控筛选态 */
  filter?: ReviewFilter;
  /** 非受控初始筛选态 */
  defaultFilter?: ReviewFilter;
  /** 受控选中项 ID */
  selectedId?: string | null;
  /** 非受控初始选中项 ID */
  defaultSelectedId?: string | null;
  /** 受控搜索词 */
  search?: string;
  /** 非受控初始搜索词 */
  defaultSearch?: string;
  searchable?: boolean;
  surface?: ReviewSurface;
  /** 覆盖等待时长或创建时间的展示格式 */
  formatDate?: (createdAt: number, now: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ReviewCenterLabels>;
  onFilterChange?: (filter: ReviewFilter) => void;
  onSelectedIdChange?: (id: string | null) => void;
  onSearchChange?: (search: string) => void;
  onDecide?: (item: ReviewItem, result: ReviewDecisionResult) => void;
  onUndo?: (item: ReviewItem, result: ReviewDecisionResult) => void;
  onSkip?: (item: ReviewItem) => void;
}

export type ReviewCenterProps<TSource = ReviewCenterData> = ReviewCenterBaseProps &
  DataSourceProps<ReviewCenterData, TSource>;
function riskBadge(risk: ReviewRisk, labels: ReviewCenterLabels) {
  if (risk === "low") return null;
  const high = risk === "high";
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5 text-xs leading-4 font-medium",
        high ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-warning",
      )}
    >
      {high ? labels.riskHigh : labels.riskMedium}
    </span>
  );
}

function EmptyCaughtUp({
  reviewed,
  total,
  labels,
}: {
  reviewed: number;
  total: number;
  labels: ReviewCenterLabels;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-success/10 text-success ring-1 ring-success/25">
        <ShieldCheck size={20} aria-hidden="true" />
      </span>
      <h2 className="m-0 text-sm font-semibold text-card-foreground">{labels.allCaughtUpTitle}</h2>
      <p className="m-0 max-w-64 text-xs leading-5 text-muted-foreground">
        {labels.allCaughtUpDescription(reviewed, total)}
      </p>
    </div>
  );
}

function ItemMeta({
  item,
  flagCount,
  labels,
  onCycleFlag,
}: {
  item: ReviewItem;
  flagCount: number;
  labels: ReviewCenterLabels;
  onCycleFlag: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className={rvcIconBox} aria-hidden="true">
        {item.icon ?? <ShieldCheck />}
      </span>
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs leading-4 font-semibold text-card-foreground">{item.agent}</span>
          {riskBadge(item.risk, labels)}
        </div>
        {item.model && (
          <span className="text-xs leading-4 text-muted-foreground">{item.model}</span>
        )}
      </div>
      <FlagCountHint count={flagCount} labels={labels} onCycle={onCycleFlag} />
    </div>
  );
}

function ActiveDetailHeading({ item, labels }: { item: ReviewItem; labels: ReviewCenterLabels }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-base leading-6 font-semibold text-card-foreground">{item.title}</h2>
      {item.reasoning && (
        <p className="m-0 text-xs leading-5 text-muted-foreground">
          <strong className="font-medium text-card-foreground">{labels.reasoning}</strong>{" "}
          {item.reasoning}
        </p>
      )}
    </div>
  );
}

interface ActiveDetailProps {
  state: ReviewState;
  item: ReviewItem;
  labels: ReviewCenterLabels;
}

function ActiveDetail({ state, item, labels }: ActiveDetailProps) {
  return (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.14 }}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 详情滚动区支持键盘滚动
      tabIndex={0}
      className={rvcDetailScroll}
    >
      <ItemMeta
        item={item}
        flagCount={state.flags.length}
        labels={labels}
        onCycleFlag={state.cycleFlag}
      />
      <ActiveDetailHeading item={item} labels={labels} />
      <ProposalContent
        item={item}
        editing={state.mode === "edit"}
        draft={state.draft}
        activeFlag={state.activeFlag}
        labels={labels}
        onSelectFlag={state.setActiveFlag}
        onFieldChange={(key, value) =>
          state.setDraft((prev) => ({ ...prev, fields: { ...prev.fields, [key]: value } }))
        }
        onTextChange={(value) => state.setDraft((prev) => ({ ...prev, text: value }))}
      />
      {state.activeFlag && (
        <AgentNoteCard
          flag={state.activeFlag}
          labels={labels}
          onClose={() => state.setActiveFlag(null)}
        />
      )}
    </motion.div>
  );
}

interface DetailPaneProps {
  state: ReviewState;
  reasons: readonly string[];
  labels: ReviewCenterLabels;
  canDecide: boolean;
  canSkip: boolean;
}

function DetailPane({ state, reasons, labels, canDecide, canSkip }: DetailPaneProps) {
  return (
    <div data-slot="review-center-detail" className={rvcDetailPane}>
      <AnimatePresence mode="wait" initial={false}>
        {state.current ? (
          <ActiveDetail state={state} item={state.current} labels={labels} />
        ) : (
          <EmptyCaughtUp
            key="empty"
            reviewed={state.reviewedCount}
            total={state.totalCount}
            labels={labels}
          />
        )}
      </AnimatePresence>
      <ReviewFooter
        mode={state.mode}
        disabled={!state.current}
        canEdit={Boolean(state.current && canEditItem(state.current))}
        canDecide={canDecide}
        canSkip={canSkip}
        reasons={reasons}
        labels={labels}
        onApprove={state.approve}
        onEdit={state.edit}
        onSave={state.save}
        onOpenReject={() => state.setMode("reject")}
        onReject={state.reject}
        onSkip={state.skip}
        onCancel={() => state.setMode("view")}
      />
    </div>
  );
}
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

function DiffLines({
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

function FilesView({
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
function FlaggedText({
  value,
  activeFlag,
  labels,
  onSelectFlag,
}: {
  value?: ReviewText;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  const parts = toTextParts(value);
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === "string") return <span key={index}>{part}</span>;
        const active =
          activeFlag !== null && activeFlag.text === part.text && activeFlag.note === part.note;
        return (
          <button
            key={index}
            type="button"
            aria-label={labels.flaggedAriaLabel(part.text)}
            aria-pressed={active}
            onClick={() => onSelectFlag(part)}
            className={cn(rvcFlag, active && rvcFlagActive)}
          >
            {part.text}
          </button>
        );
      })}
    </>
  );
}

function AgentNoteCard({
  flag,
  labels,
  onClose,
}: {
  flag: ReviewFlaggedSpan;
  labels: ReviewCenterLabels;
  onClose: () => void;
}) {
  return (
    <div
      role="tooltip"
      aria-label={labels.agentNoteTitle}
      className="flex flex-col gap-1.5 rounded-lg bg-foreground px-3 py-2.5 text-xs leading-4 text-background shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <AlertTriangle size={12} aria-hidden="true" className="text-warning" />
          <span>{labels.agentNoteTitle}</span>
        </span>
        <button
          type="button"
          aria-label={labels.closeNote}
          onClick={onClose}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-background/80 hover:text-background focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <X size={12} aria-hidden="true" />
        </button>
      </div>
      <p className="m-0 leading-5 text-background/95">{flag.note}</p>
      {flag.source && (
        <code className="self-start rounded-sm bg-background/15 px-1.5 py-0.5 font-mono text-xs text-background">
          {flag.source}
        </code>
      )}
    </div>
  );
}
interface DefaultActionProps {
  disabled: boolean;
  canEdit: boolean;
  canDecide: boolean;
  canSkip: boolean;
  labels: ReviewCenterLabels;
  onApprove: () => void;
  onEdit: () => void;
  onOpenReject: () => void;
  onSkip: () => void;
}

function actionItems(p: DefaultActionProps) {
  const list = p.canDecide
    ? [
        {
          key: "A",
          label: p.labels.approve,
          icon: Check,
          onClick: p.onApprove,
          disabled: p.disabled,
          primary: true,
        },
        {
          key: "E",
          label: p.labels.edit,
          icon: Pencil,
          onClick: p.onEdit,
          disabled: p.disabled || !p.canEdit,
          primary: false,
        },
        {
          key: "R",
          label: p.labels.reject,
          icon: X,
          onClick: p.onOpenReject,
          disabled: p.disabled,
          primary: false,
        },
      ]
    : [];
  if (p.canSkip) {
    list.push({
      key: "S",
      label: p.labels.skip,
      icon: ChevronRight,
      onClick: p.onSkip,
      disabled: p.disabled,
      primary: false,
    });
  }
  return list;
}

function DefaultActions(props: DefaultActionProps) {
  return (
    <>
      {actionItems(props).map(({ key, label, icon: Icon, onClick, disabled, primary }) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={onClick}
          className={cn(
            rvcBtn,
            primary && rvcBtnPrimary,
            "min-w-0 flex-1 @min-[40rem]/review:flex-none",
          )}
        >
          <Icon size={12} aria-hidden="true" className="hidden @min-[26.25rem]/review:inline" />
          <span>{label}</span>
          <kbd className={primary ? rvcKeycapPrimary : rvcKeycap}>{key}</kbd>
        </button>
      ))}
    </>
  );
}

function EditActions({
  labels,
  onSave,
  onCancel,
}: {
  labels: ReviewCenterLabels;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onSave}
        className={cn(rvcBtn, rvcBtnPrimary, "min-w-0 flex-1 @min-[40rem]/review:flex-none")}
      >
        <Check size={12} aria-hidden="true" />
        <span>{labels.saveAndApprove}</span>
        <kbd className={rvcKeycapPrimary}>⌘↵</kbd>
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(rvcBtn, "min-w-0 flex-1 @min-[40rem]/review:flex-none")}
      >
        <span>{labels.cancel}</span>
        <kbd className={rvcKeycap}>Esc</kbd>
      </button>
    </>
  );
}

function CustomReasonForm({
  labels,
  onReject,
}: {
  labels: ReviewCenterLabels;
  onReject: (reason?: string) => void;
}) {
  const [custom, setCustom] = useState("");
  const submitCustom = (event: FormEvent) => {
    event.preventDefault();
    const note = custom.trim();
    if (note) onReject(note);
  };
  return (
    <form onSubmit={submitCustom} className="flex items-center gap-1.5">
      <input
        type="text"
        value={custom}
        onChange={(event) => setCustom(event.target.value)}
        placeholder={labels.customReasonPlaceholder}
        aria-label={labels.customReasonAriaLabel}
        className="h-7 min-w-0 flex-1 rounded-md border-0 bg-card px-2.5 font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-muted/60"
      />
      <button type="submit" disabled={!custom.trim()} className={rvcBtn}>
        {labels.confirmReject}
      </button>
    </form>
  );
}

interface RejectPickerProps {
  reasons: readonly string[];
  labels: ReviewCenterLabels;
  onReject: (reason?: string) => void;
  onCancel: () => void;
}

function RejectPicker({ reasons, labels, onReject, onCancel }: RejectPickerProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">{labels.reasonLabel}</span>
        {reasons.map((reason, index) => (
          <button key={reason} type="button" onClick={() => onReject(reason)} className={rvcBtn}>
            <kbd className={rvcKeycap}>{index + 1}</kbd>
            <span>{reason}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onCancel}
          className="ms-auto cursor-pointer border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          Esc
        </button>
      </div>
      <CustomReasonForm labels={labels} onReject={onReject} />
    </div>
  );
}

interface ReviewFooterProps extends DefaultActionProps {
  mode: "view" | "edit" | "reject";
  reasons: readonly string[];
  onSave: () => void;
  onReject: (reason?: string) => void;
  onCancel: () => void;
}

function ReviewFooter(props: ReviewFooterProps) {
  if (!props.canDecide && !props.canSkip) return null;
  return (
    <footer data-slot="review-center-footer" className={rvcFooter}>
      {props.mode === "edit" && props.canDecide && (
        <EditActions labels={props.labels} onSave={props.onSave} onCancel={props.onCancel} />
      )}
      {props.mode === "reject" && props.canDecide && (
        <RejectPicker
          reasons={props.reasons}
          labels={props.labels}
          onReject={props.onReject}
          onCancel={props.onCancel}
        />
      )}
      {props.mode === "view" && <DefaultActions {...props} />}
    </footer>
  );
}
const DEFAULT_REVIEW_CENTER_LABELS: ReviewCenterLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "当前暂无待审批项",
  title: "审阅中心",
  riskHigh: "高风险",
  riskMedium: "中风险",
  allCaughtUpTitle: "全部审阅完成",
  allCaughtUpDescription: (reviewed, total) =>
    `已完成 ${reviewed} / ${total} 项审批，新的待审项会自动出现在左侧队列。`,
  reasoning: "依据",
  reviewedSuffix: "已审",
  longestWait: (age) => `最长等待 ${age}`,
  justNow: "刚刚",
  approved: "已批准",
  approvedEdited: "已修改并批准",
  rejected: "已拒绝",
  rejectedWithReason: (reason) => `已拒绝 · ${reason}`,
  undo: "撤销",
  filterAll: "全部",
  filterHigh: "高风险",
  filterUnsure: "存疑",
  searchPlaceholder: "检索待审项…",
  searchAriaLabel: "检索待审项",
  queueAriaLabel: "待审队列",
  skippedTag: " · 已跳过",
  noMatchingItems: "当前筛选下无待审项",
  approve: "批准",
  edit: "编辑",
  reject: "拒绝",
  skip: "跳过",
  saveAndApprove: "修改后批准",
  cancel: "取消",
  reasonLabel: "原因",
  customReasonPlaceholder: "或输入自定义拒绝原因…",
  customReasonAriaLabel: "自定义拒绝原因",
  confirmReject: "确认拒绝",
  bodyLabel: "内容",
  editBodyAriaLabel: "编辑内容",
  flagCount: (count) => `${count} 处存疑`,
  flaggedAriaLabel: (text) => `存疑片段：${text}`,
  agentNoteTitle: "Agent 批注",
  closeNote: "关闭批注",
  announcedDecision: (decision, pending) =>
    `${decision === "approve" ? "已批准" : "已拒绝"}，当前待审 ${pending} 项`,
  defaultReasons: ["信息有误", "风险过高", "未获授权", "其他"],
};

const RISK_WEIGHT: Record<ReviewRisk, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function toTextParts(value?: ReviewText): readonly ReviewTextPart[] {
  if (!value) return [];
  return typeof value === "string" ? [value] : value;
}

function flattenReviewText(value?: ReviewText): string {
  return toTextParts(value)
    .map((part) => (typeof part === "string" ? part : part.text))
    .join("");
}

function collectItemFlags(item: ReviewItem): ReviewFlaggedSpan[] {
  const flags: ReviewFlaggedSpan[] = [];
  const pushParts = (parts?: ReviewText) => {
    for (const part of toTextParts(parts)) {
      if (typeof part !== "string") flags.push(part);
    }
  };
  for (const field of item.fields ?? []) pushParts(field.value);
  pushParts(item.body);
  for (const file of item.files ?? []) flags.push(...(file.notes ?? []));
  for (const step of item.steps ?? []) {
    pushParts(step.detail);
    if (step.note) flags.push({ text: step.title, note: step.note });
  }
  return flags;
}

function sortQueue(items: readonly ReviewItem[], order: ReviewOrder): ReviewItem[] {
  const copy = [...items];
  if (order === "given") return copy;
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库早于 es2023，已复制数组
  copy.sort((a, b) => {
    if (order === "risk") {
      const diff = RISK_WEIGHT[a.risk] - RISK_WEIGHT[b.risk];
      if (diff !== 0) return diff;
    }
    return a.createdAt - b.createdAt;
  });
  return copy;
}

function matchesSearch(item: ReviewItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = `${item.title} ${item.type} ${item.agent} ${item.reasoning ?? ""}`.toLowerCase();
  return haystack.includes(q);
}

function filterQueue(
  items: readonly ReviewItem[],
  filter: ReviewFilter,
  lowConfidence: number,
  search: string,
): ReviewItem[] {
  return items.filter((item) => {
    if (!matchesSearch(item, search)) return false;
    if (filter === "high") return item.risk === "high";
    if (filter === "unsure") return item.confidence < lowConfidence;
    return true;
  });
}

function formatWaitAge(createdAt: number, now: number, justNow = "刚刚"): string {
  const minutes = Math.max(0, Math.floor((now - createdAt) / 60_000));
  if (minutes === 0) return justNow;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function getSlaTone(createdAt: number, now: number, sla: number): "ok" | "warn" | "breach" {
  if (sla <= 0) return "ok";
  const elapsed = now - createdAt;
  if (elapsed >= sla) return "breach";
  if (elapsed >= sla * 0.75) return "warn";
  return "ok";
}

function canEditItem(item: ReviewItem): boolean {
  return Boolean(item.body !== undefined || (item.fields && item.fields.length > 0));
}

function fieldId(field: ReviewCenterField, index: number): string {
  return field.key ?? `f-${index}-${field.label}`;
}

function createInitialDraft(item: ReviewItem): {
  text: string;
  fields: Record<string, string>;
} {
  const fields: Record<string, string> = Object.create(null);
  (item.fields ?? []).forEach((field, index) => {
    fields[fieldId(field, index)] = flattenReviewText(field.value);
  });
  return { text: flattenReviewText(item.body), fields };
}

interface DiffLine {
  kind: "add" | "del" | "ctx" | "hunk";
  num: string;
  content: string;
}

function parseDiffLines(diff: string, start = 1): DiffLine[] {
  let lineNo = start;
  return diff.split("\n").map((raw) => {
    if (raw.startsWith("@@")) return { kind: "hunk", num: "", content: raw };
    if (raw.startsWith("+")) return { kind: "add", num: String(lineNo++), content: raw.slice(1) };
    if (raw.startsWith("-")) return { kind: "del", num: String(lineNo), content: raw.slice(1) };
    const text = raw.startsWith(" ") ? raw.slice(1) : raw;
    return { kind: "ctx", num: String(lineNo++), content: text };
  });
}
interface FieldsViewProps {
  fields: readonly ReviewCenterField[];
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onFieldChange: (id: string, value: string) => void;
}

function FieldsView(p: FieldsViewProps) {
  return (
    <dl className="m-0 grid grid-cols-1 gap-x-4 gap-y-2.5 @min-[26rem]/review:grid-cols-2">
      {p.fields.map((field, index) => {
        const key = fieldId(field, index);
        return (
          <div key={key} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs leading-4 text-muted-foreground">{field.label}</dt>
            <dd className="m-0 text-sm leading-5 font-medium text-card-foreground">
              {p.editing ? (
                <input
                  type="text"
                  aria-label={field.label}
                  value={p.draft.fields?.[key] ?? flattenReviewText(field.value)}
                  onChange={(event) => p.onFieldChange(key, event.target.value)}
                  className="h-8 w-full rounded-md border-0 bg-card px-2.5 font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-muted/60"
                />
              ) : (
                <FlaggedText
                  value={field.value}
                  activeFlag={p.activeFlag}
                  labels={p.labels}
                  onSelectFlag={p.onSelectFlag}
                />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

interface BodyViewProps {
  item: ReviewItem;
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onTextChange: (value: string) => void;
}

function BodyView({
  item,
  editing,
  draft,
  activeFlag,
  labels,
  onSelectFlag,
  onTextChange,
}: BodyViewProps) {
  if (editing) {
    return (
      <label className="flex flex-col gap-1">
        <span className="text-xs leading-4 text-muted-foreground">
          {item.bodyLabel ?? labels.bodyLabel}
        </span>
        <textarea
          rows={4}
          aria-label={item.bodyLabel ?? labels.editBodyAriaLabel}
          value={draft.text ?? flattenReviewText(item.body)}
          onChange={(event) => onTextChange(event.target.value)}
          className="w-full resize-y rounded-lg border-0 bg-card p-2.5 font-sans text-xs leading-5 text-card-foreground shadow-xs ring-1 ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-muted/60"
        />
      </label>
    );
  }
  if (item.format === "code") {
    return (
      <div className={rvcProposalBox}>
        <DiffLines
          file={{ path: item.bodyLabel ?? "snippet", diff: flattenReviewText(item.body) }}
          activeFlag={activeFlag}
          onSelectFlag={onSelectFlag}
        />
      </div>
    );
  }
  return (
    <div className="rounded-lg bg-muted/45 px-3 py-2.5 text-sm leading-6 text-card-foreground ring-1 ring-border [overflow-wrap:anywhere] dark:bg-background/50">
      <FlaggedText
        value={item.body}
        activeFlag={activeFlag}
        labels={labels}
        onSelectFlag={onSelectFlag}
      />
    </div>
  );
}

function SourcesRow({ sources }: { sources?: readonly ReviewCenterSource[] }) {
  if (!sources?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs leading-4 text-muted-foreground">
      {sources.map((src) => (
        <span
          key={src.label}
          className="inline-flex items-center gap-1 rounded-sm bg-muted/60 px-1.5 py-0.5 dark:bg-background/50"
        >
          {src.icon ?? <Link2 size={11} aria-hidden="true" />}
          <span>{src.label}</span>
        </span>
      ))}
    </div>
  );
}

interface ProposalContentProps {
  item: ReviewItem;
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onFieldChange: (id: string, value: string) => void;
  onTextChange: (value: string) => void;
}

function ProposalContent(props: ProposalContentProps) {
  const { item } = props;
  return (
    <div className="flex flex-col gap-3">
      {item.fields && item.fields.length > 0 && <FieldsView {...props} fields={item.fields} />}
      {item.body !== undefined && <BodyView {...props} />}
      {item.files && item.files.length > 0 && (
        <FilesView
          files={item.files}
          activeFlag={props.activeFlag}
          onSelectFlag={props.onSelectFlag}
        />
      )}
      {item.steps && item.steps.length > 0 && (
        <StepsView
          steps={item.steps}
          activeFlag={props.activeFlag}
          labels={props.labels}
          onSelectFlag={props.onSelectFlag}
        />
      )}
      <SourcesRow sources={item.sources} />
    </div>
  );
}

function FlagCountHint({
  count,
  labels,
  onCycle,
}: {
  count: number;
  labels: ReviewCenterLabels;
  onCycle: () => void;
}) {
  if (count <= 0) return null;
  return (
    <button
      type="button"
      onClick={onCycle}
      className="ms-auto inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-sm border-0 bg-warning/15 px-1.5 py-0.5 font-sans text-xs leading-4 font-medium text-warning hover:bg-warning/25 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <AlertTriangle size={11} aria-hidden="true" />
      <span>{labels.flagCount(count)}</span>
    </button>
  );
}
function slaColor(tone: "ok" | "warn" | "breach") {
  if (tone === "breach") return "text-destructive";
  if (tone === "warn") return "text-warning";
  return "text-muted-foreground";
}

interface LastBanner {
  decision: "approve" | "reject";
  edited: boolean;
  reason?: string;
}

function lastLabel(last: LastBanner, labels: ReviewCenterLabels) {
  if (last.decision === "approve") return last.edited ? labels.approvedEdited : labels.approved;
  return last.reason ? labels.rejectedWithReason(last.reason) : labels.rejected;
}

function LastResultBadge({
  last,
  labels,
  onUndo,
}: {
  last: LastBanner;
  labels: ReviewCenterLabels;
  onUndo?: () => void;
}) {
  const ok = last.decision === "approve";
  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-1 font-medium",
          ok ? "text-success" : "text-destructive",
        )}
      >
        {ok ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
        <span>{lastLabel(last, labels)}</span>
      </span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border-0 bg-card px-2 font-sans text-xs font-medium text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <Undo2 size={11} aria-hidden="true" />
          <span>{labels.undo}</span>
          <kbd className={rvcKeycap}>Z</kbd>
        </button>
      )}
    </div>
  );
}

function ReviewHeader(props: {
  title: ReactNode;
  reviewedCount: number;
  totalCount: number;
  oldestAge: string | null;
  oldestTone: "ok" | "warn" | "breach";
  last: LastBanner | null;
  labels: ReviewCenterLabels;
  showProgress: boolean;
  onUndo?: () => void;
}) {
  const ratio = props.totalCount > 0 ? Math.min(1, props.reviewedCount / props.totalCount) : 1;
  return (
    <header data-slot="review-center-header" className={rvcHeader}>
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-sm leading-5 font-semibold text-card-foreground">
          <ShieldCheck size={15} aria-hidden="true" className="text-trail-strong" />
          <span>{props.title}</span>
        </span>
        {props.showProgress && (
          <>
            <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-muted @min-[26rem]/review:block">
              <span
                className="block h-full rounded-full bg-trail transition-[width] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
                style={{ width: `${ratio * 100}%` }}
              />
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              <strong className="font-semibold text-card-foreground">{props.reviewedCount}</strong>{" "}
              / {props.totalCount} {props.labels.reviewedSuffix}
            </span>
          </>
        )}
        {props.showProgress && props.oldestAge && (
          <span className={cn("text-xs tabular-nums", slaColor(props.oldestTone))}>
            {props.labels.longestWait(props.oldestAge)}
          </span>
        )}
      </div>
      {props.showProgress && props.last && (
        <LastResultBadge last={props.last} labels={props.labels} onUndo={props.onUndo} />
      )}
    </header>
  );
}

function FilterStrip({
  filter,
  counts,
  labels,
  onChange,
}: {
  filter: ReviewFilter;
  counts: { all: number; high: number; unsure: number };
  labels: ReviewCenterLabels;
  onChange: (filter: ReviewFilter) => void;
}) {
  const options: { key: ReviewFilter; label: string; count: number }[] = [
    { key: "all", label: labels.filterAll, count: counts.all },
    { key: "high", label: labels.filterHigh, count: counts.high },
    { key: "unsure", label: labels.filterUnsure, count: counts.unsure },
  ];
  return (
    <div className="flex items-center gap-1 px-2 pt-2">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={filter === opt.key}
          onClick={() => onChange(opt.key)}
          className={cn(rvcFilterBtn, filter === opt.key && rvcFilterActive)}
        >
          <span>{opt.label}</span>
          <span className="tabular-nums">{opt.count}</span>
        </button>
      ))}
    </div>
  );
}

function QueueSearch({
  value,
  labels,
  onChange,
}: {
  value: string;
  labels: ReviewCenterLabels;
  onChange: (value: string) => void;
}) {
  return (
    <div className="px-2 pt-2">
      <label className="flex h-7 items-center gap-1.5 rounded-md bg-muted/70 px-2 ring-1 ring-border focus-within:outline-2 focus-within:outline-ring dark:bg-background/50">
        <Search size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchAriaLabel}
          className="w-full min-w-0 border-0 bg-transparent font-sans text-xs text-card-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
    </div>
  );
}

function QueueRow({
  item,
  active,
  skipped,
  now,
  sla,
  labels,
  formatDate,
  onSelect,
}: {
  item: ReviewItem;
  active: boolean;
  skipped: boolean;
  now: number;
  sla: number;
  labels: ReviewCenterLabels;
  formatDate: (createdAt: number, now: number) => string;
  onSelect: () => void;
}) {
  const wait = formatDate(item.createdAt, now);
  const tone = getSlaTone(item.createdAt, now, sla);
  return (
    <motion.li layout="position" transition={{ duration: 0.18 }}>
      <button
        type="button"
        aria-current={active ? "true" : undefined}
        onClick={onSelect}
        className={cn(rvcQueueRow, active && rvcQueueRowActive)}
      >
        <span className={rvcIconBox} aria-hidden="true">
          {item.icon ?? <ShieldCheck />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center justify-between gap-1.5">
            <span className="truncate font-medium text-card-foreground">{item.title}</span>
            <span className={cn("shrink-0 text-xs tabular-nums", slaColor(tone))}>{wait}</span>
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {item.type}
            {skipped ? labels.skippedTag : ""}
          </span>
        </span>
      </button>
    </motion.li>
  );
}

interface ReviewQueueProps {
  items: readonly ReviewItem[];
  selectedId: string | null;
  skippedIds: ReadonlySet<string>;
  filter: ReviewFilter;
  counts: { all: number; high: number; unsure: number };
  searchable: boolean;
  search: string;
  now: number;
  sla: number;
  labels: ReviewCenterLabels;
  formatDate: (createdAt: number, now: number) => string;
  onFilterChange: (filter: ReviewFilter) => void;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
}

function ReviewQueue(props: ReviewQueueProps) {
  return (
    <div data-slot="review-center-queue" className={rvcQueuePane}>
      <FilterStrip
        filter={props.filter}
        counts={props.counts}
        labels={props.labels}
        onChange={props.onFilterChange}
      />
      {props.searchable && (
        <QueueSearch value={props.search} labels={props.labels} onChange={props.onSearchChange} />
      )}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 队列滚动区支持键盘滚动 */}
      <ul aria-label={props.labels.queueAriaLabel} tabIndex={0} className={rvcQueueList}>
        {props.items.map((item) => (
          <QueueRow
            key={item.id}
            item={item}
            active={item.id === props.selectedId}
            skipped={props.skippedIds.has(item.id)}
            now={props.now}
            sla={props.sla}
            labels={props.labels}
            formatDate={props.formatDate}
            onSelect={() => props.onSelect(item.id)}
          />
        ))}
        {props.items.length === 0 && (
          <li className="py-6 text-center text-xs text-muted-foreground">
            {props.labels.noMatchingItems}
          </li>
        )}
      </ul>
    </div>
  );
}
function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

const VIEW_KEYS: Record<string, (state: ReviewState, canDecide: boolean) => void> = {
  j: (s) => s.step(1),
  arrowdown: (s) => s.step(1),
  k: (s) => s.step(-1),
  arrowup: (s) => s.step(-1),
  a: (s) => s.approve(),
  e: (s) => s.edit(),
  r: (s, canDecide) => {
    if (canDecide) s.setMode("reject");
  },
  s: (s) => s.skip(),
  f: (s) => s.cycleFlag(),
  z: (s) => s.undo(),
};

function handleEscape(state: ReviewState) {
  if (state.activeFlag) state.setActiveFlag(null);
  else if (state.mode !== "view") state.setMode("view");
}

function handleModeKey(
  event: KeyboardEvent,
  state: ReviewState,
  reasons: readonly string[],
  canDecide: boolean,
) {
  if (state.mode === "reject") {
    const idx = Number(event.key) - 1;
    if (idx >= 0 && idx < reasons.length) state.reject(reasons[idx]);
    return;
  }
  const key = event.key.toLowerCase();
  if (state.mode !== "view" || !Object.hasOwn(VIEW_KEYS, key)) return;
  if (key === "arrowdown" || key === "arrowup") event.preventDefault();
  VIEW_KEYS[key]!(state, canDecide);
}

function handleCenterKey(
  event: KeyboardEvent,
  state: ReviewState,
  reasons: readonly string[],
  canDecide: boolean,
) {
  if (event.key === "Escape") return handleEscape(state);
  if (state.mode === "edit" && (event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    return state.save();
  }
  if (!isTypingTarget(event.target)) handleModeKey(event, state, reasons, canDecide);
}

function useWorkspaceShortcuts(
  rootRef: RefObject<HTMLElement | null>,
  state: ReviewState,
  reasons: readonly string[],
  canDecide: boolean,
) {
  const latestRef = useRef({ state, reasons, canDecide });
  useEffect(() => {
    latestRef.current = { state, reasons, canDecide };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const root = rootRef.current;
      if (!root || !(event.target instanceof Node) || !root.contains(event.target)) return;
      handleCenterKey(
        event,
        latestRef.current.state,
        latestRef.current.reasons,
        latestRef.current.canDecide,
      );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rootRef]);
}

function useClock(controlled?: number) {
  const [tick, setTick] = useState(() => controlled ?? Date.now());
  useEffect(() => {
    if (controlled !== undefined) return;
    const timer = window.setInterval(() => setTick(Date.now()), 10_000);
    return () => window.clearInterval(timer);
  }, [controlled]);
  return controlled ?? tick;
}

function oldestInfo(
  pending: readonly ReviewItem[],
  now: number,
  sla: number,
  formatDate: (createdAt: number, now: number) => string,
) {
  if (!pending.length) return { age: null, tone: "ok" as const };
  const oldest = pending.reduce((acc, item) => (item.createdAt < acc.createdAt ? item : acc));
  return {
    age: formatDate(oldest.createdAt, now),
    tone: getSlaTone(oldest.createdAt, now, sla),
  };
}
interface HistoryEntry {
  item: ReviewItem;
  result: ReviewDecisionResult;
}

interface ActionParams {
  props: ReviewCenterBaseProps;
  visible: readonly ReviewItem[];
  current: ReviewItem | null;
  history: readonly HistoryEntry[];
  draft: ReviewDraft;
  flags: readonly ReviewFlaggedSpan[];
  setSelectedId: (id: string | null) => void;
  setMode: (mode: "view" | "edit" | "reject") => void;
  setDraft: (draft: ReviewDraft) => void;
  setActiveFlag: (
    next: ReviewFlaggedSpan | null | ((prev: ReviewFlaggedSpan | null) => ReviewFlaggedSpan | null),
  ) => void;
  setDecidedIds: (fn: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void;
  setHistory: (fn: (prev: HistoryEntry[]) => HistoryEntry[]) => void;
  setSkippedIds: (fn: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void;
}

function toBanner(entry?: HistoryEntry): LastBanner | null {
  if (!entry) return null;
  const { result } = entry;
  return {
    decision: result.decision,
    edited: Boolean(result.text !== undefined || result.fields),
    reason: result.reason,
  };
}

function buildEditedResult(item: ReviewItem, draft: ReviewDraft): ReviewDecisionResult {
  const result: ReviewDecisionResult = { decision: "approve" };
  if (item.body !== undefined && draft.text !== undefined) result.text = draft.text;
  if (item.fields?.length && draft.fields) result.fields = { ...draft.fields };
  return result;
}

function computeQueue(
  items: readonly ReviewItem[],
  decidedIds: ReadonlySet<string>,
  order: ReviewCenterBaseProps["order"],
  filter: ReviewFilter,
  lowConf: number,
  search: string,
) {
  const pending = sortQueue(
    items.filter((item) => !decidedIds.has(item.id)),
    order ?? "risk",
  );
  const counts = {
    all: pending.length,
    high: pending.filter((item) => item.risk === "high").length,
    unsure: pending.filter((item) => item.confidence < lowConf).length,
  };
  return { pending, counts, visible: filterQueue(pending, filter, lowConf, search) };
}

function makeCommitAndUndo(p: ActionParams, resetView: () => void, select: (id: string) => void) {
  const commit = (item: ReviewItem, result: ReviewDecisionResult) => {
    if (!p.props.onDecide) return;
    p.setDecidedIds((prev) => new Set(prev).add(item.id));
    p.setHistory((prev) => [...prev, { item, result }]);
    p.props.onDecide(item, result);
    resetView();
  };
  const undo = () => {
    if (!p.props.onUndo) return;
    const entry = p.history[p.history.length - 1];
    if (!entry) return;
    p.setHistory((prev) => prev.slice(0, -1));
    p.setDecidedIds((prev) => {
      const next = new Set(prev);
      next.delete(entry.item.id);
      return next;
    });
    p.props.onUndo(entry.item, entry.result);
    select(entry.item.id);
  };
  return { commit, undo };
}

function createActions(p: ActionParams) {
  const resetView = () => {
    p.setMode("view");
    p.setActiveFlag(null);
  };
  const select = (id: string) => {
    p.setSelectedId(id);
    resetView();
  };
  const step = (delta: number) => {
    if (!p.visible.length) return;
    const idx = p.current ? p.visible.findIndex((i) => i.id === p.current!.id) : 0;
    p.setSelectedId(p.visible[(idx + delta + p.visible.length) % p.visible.length]!.id);
  };
  const { commit, undo } = makeCommitAndUndo(p, resetView, select);
  const cycleFlag = () => {
    if (!p.flags.length) return;
    p.setActiveFlag((prev) => {
      const idx = prev
        ? p.flags.findIndex((f) => f.text === prev.text && f.note === prev.note)
        : -1;
      return p.flags[(idx + 1) % p.flags.length]!;
    });
  };
  return {
    select,
    step,
    undo,
    cycleFlag,
    approve: () => p.current && commit(p.current, { decision: "approve" }),
    reject: (reason?: string) => p.current && commit(p.current, { decision: "reject", reason }),
    save: () => p.current && commit(p.current, buildEditedResult(p.current, p.draft)),
    edit: () => {
      if (!p.props.onDecide || !p.current || !canEditItem(p.current)) return;
      p.setDraft(createInitialDraft(p.current));
      p.setMode("edit");
    },
    skip: () => {
      if (!p.props.onSkip || !p.current) return;
      p.setSkippedIds((prev) => new Set(prev).add(p.current!.id));
      p.props.onSkip(p.current);
      step(1);
      resetView();
    },
    peek: (index: number) => p.flags[index] && p.setActiveFlag(p.flags[index]),
  };
}

function useReviewStores(props: ReviewCenterBaseProps) {
  const [innerFilter, setInnerFilter] = useState<ReviewFilter>(props.defaultFilter ?? "all");
  const [innerSearch, setInnerSearch] = useState(props.defaultSearch ?? "");
  const [innerSelectedId, setInnerSelectedId] = useState<string | null>(
    props.defaultSelectedId ?? null,
  );
  const [decidedIds, setDecidedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [skippedIds, setSkippedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [mode, setMode] = useState<"view" | "edit" | "reject">("view");
  const [draft, setDraft] = useState<ReviewDraft>({});
  const [activeFlag, setActiveFlag] = useState<ReviewFlaggedSpan | null>(null);
  const filter = props.filter ?? innerFilter;
  const search = props.search ?? innerSearch;
  const selectedId = props.selectedId !== undefined ? props.selectedId : innerSelectedId;
  const setFilter = (next: ReviewFilter) => {
    if (props.filter === undefined) setInnerFilter(next);
    props.onFilterChange?.(next);
  };
  const setSearch = (next: string) => {
    if (props.search === undefined) setInnerSearch(next);
    props.onSearchChange?.(next);
  };
  const setSelectedId = (next: string | null) => {
    if (props.selectedId === undefined) setInnerSelectedId(next);
    props.onSelectedIdChange?.(next);
  };
  return {
    filter,
    setFilter,
    search,
    setSearch,
    selectedId,
    setSelectedId,
    decidedIds,
    setDecidedIds,
    history,
    setHistory,
    skippedIds,
    setSkippedIds,
    mode,
    setMode,
    draft,
    setDraft,
    activeFlag,
    setActiveFlag,
  };
}

function useReviewState(
  items: readonly ReviewItem[],
  props: ReviewCenterBaseProps,
  ref?: Ref<ReviewCenterHandle>,
) {
  const lowConf = props.lowConfidence ?? 0.7;
  const store = useReviewStores(props);
  const { pending, counts, visible } = useMemo(
    () => computeQueue(items, store.decidedIds, props.order, store.filter, lowConf, store.search),
    [items, store.decidedIds, props.order, store.filter, lowConf, store.search],
  );
  const current = visible.find((item) => item.id === store.selectedId) ?? visible[0] ?? null;
  const flags = useMemo(() => (current ? collectItemFlags(current) : []), [current]);
  const actions = createActions({ props, visible, current, flags, ...store });
  useImperativeHandle(ref, () => ({
    approve: actions.approve,
    reject: actions.reject,
    edit: actions.edit,
    setDraft: store.setDraft,
    save: actions.save,
    cancel: () => store.setMode("view"),
    skip: actions.skip,
    next: () => actions.step(1),
    previous: () => actions.step(-1),
    undo: actions.undo,
    peek: actions.peek,
    select: actions.select,
  }));
  const reviewedCount = (props.reviewed ?? 0) + store.history.length;
  const totalCount = props.total ?? reviewedCount + pending.length;
  return {
    ...store,
    pending,
    visible,
    counts,
    current,
    flags,
    reviewedCount,
    totalCount,
    last: toBanner(store.history[store.history.length - 1]),
    ...actions,
  };
}

type ReviewState = ReturnType<typeof useReviewState>;
interface StepRowProps {
  step: ReviewStep;
  index: number;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}

function StepTitle({
  step,
  activeFlag,
  onSelectFlag,
}: Pick<StepRowProps, "step" | "activeFlag" | "onSelectFlag">) {
  if (!step.note) {
    return <span className="text-xs leading-5 font-medium text-card-foreground">{step.title}</span>;
  }
  return (
    <button
      type="button"
      onClick={() => onSelectFlag({ text: step.title, note: step.note! })}
      aria-pressed={activeFlag?.text === step.title}
      className="cursor-pointer rounded-sm border-0 border-b border-dashed border-warning bg-warning/15 px-1 py-0 text-start font-sans text-xs leading-5 font-medium text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      {step.title}
    </button>
  );
}

function StepRow({ step, index, activeFlag, labels, onSelectFlag }: StepRowProps) {
  const warn = Boolean(step.flagged || step.note);
  const badgeClass = warn
    ? "bg-warning/15 text-warning ring-warning/40"
    : "bg-muted text-muted-foreground ring-border";
  return (
    <li className="flex items-start gap-2.5">
      <span
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums ring-1",
          badgeClass,
        )}
      >
        {index + 1}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StepTitle step={step} activeFlag={activeFlag} onSelectFlag={onSelectFlag} />
          {step.tool && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-muted px-1.5 py-0.5 text-xs leading-4 text-muted-foreground">
              {step.icon}
              {step.tool}
            </span>
          )}
        </div>
        {step.detail && (
          <p className="m-0 text-xs leading-5 text-muted-foreground">
            <FlaggedText
              value={step.detail}
              activeFlag={activeFlag}
              labels={labels}
              onSelectFlag={onSelectFlag}
            />
          </p>
        )}
      </div>
    </li>
  );
}

function StepsView({
  steps,
  activeFlag,
  labels,
  onSelectFlag,
}: {
  steps: readonly ReviewStep[];
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  return (
    <ol className="m-0 flex list-none flex-col gap-2 p-0">
      {steps.map((step, index) => (
        <StepRow
          key={step.title}
          step={step}
          index={index}
          activeFlag={activeFlag}
          labels={labels}
          onSelectFlag={onSelectFlag}
        />
      ))}
    </ol>
  );
}
function nativeDivProps<TSource>(props: Omit<ReviewCenterProps<TSource>, "ref">) {
  const {
    data: _data,
    adapter: _adapter,
    items: _items,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    reviewed: _reviewed,
    total: _total,
    sla: _sla,
    now: _now,
    lowConfidence: _lowConfidence,
    reasons: _reasons,
    order: _order,
    filter: _filter,
    defaultFilter: _defaultFilter,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    search: _search,
    defaultSearch: _defaultSearch,
    searchable: _searchable,
    surface: _surface,
    formatDate: _formatDate,
    labels: _labels,
    onFilterChange: _onFilterChange,
    onSelectedIdChange: _onSelectedIdChange,
    onSearchChange: _onSearchChange,
    onDecide: _onDecide,
    onUndo: _onUndo,
    onSkip: _onSkip,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface WorkspaceBodyProps {
  props: ReviewCenterBaseProps;
  state: ReviewState;
  now: number;
  sla: number;
  reasons: readonly string[];
  labels: ReviewCenterLabels;
  formatDate: (createdAt: number, now: number) => string;
}

function ReviewWorkspaceBody({
  props,
  state,
  status,
  now,
  sla,
  reasons,
  labels,
  formatDate,
}: WorkspaceBodyProps & { status: "loading" | "empty" | "error" | "success" }) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={5}
      className="min-h-64 p-6"
    >
      <div data-slot="review-center-layout" className={rvcLayout}>
        <ReviewQueue
          items={state.visible}
          selectedId={state.current?.id ?? null}
          skippedIds={state.skippedIds}
          filter={state.filter}
          counts={state.counts}
          searchable={Boolean(props.searchable)}
          search={state.search}
          now={now}
          sla={sla}
          labels={labels}
          formatDate={formatDate}
          onFilterChange={state.setFilter}
          onSearchChange={state.setSearch}
          onSelect={state.select}
        />
        <DetailPane
          state={state}
          reasons={reasons}
          labels={labels}
          canDecide={Boolean(props.onDecide)}
          canSkip={Boolean(props.onSkip)}
        />
      </div>
    </DataState>
  );
}

function useReviewView<TSource>(props: ReviewCenterProps<TSource>) {
  const { ref, ...restProps } = props;
  const adapted = useAdaptedData(restProps);
  const items = adapted ?? restProps.items ?? [];
  const status = resolveDataStatus(restProps.status, items.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_REVIEW_CENTER_LABELS, ...restProps.labels }),
    [restProps.labels],
  );
  const formatDate = useMemo(
    () =>
      restProps.formatDate ??
      ((createdAt: number, nowMs: number) => formatWaitAge(createdAt, nowMs, labels.justNow)),
    [restProps.formatDate, labels.justNow],
  );
  const state = useReviewState(items, restProps, ref);
  const now = useClock(restProps.now);
  const sla = restProps.sla ?? 1_800_000;
  const reasons = restProps.reasons ?? labels.defaultReasons;
  const oldest = oldestInfo(state.pending, now, sla, formatDate);
  return { restProps, status, labels, formatDate, state, now, sla, reasons, oldest };
}

export function ReviewCenter<TSource = ReviewCenterData>(props: ReviewCenterProps<TSource>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const v = useReviewView(props);
  useWorkspaceShortcuts(rootRef, v.state, v.reasons, Boolean(v.restProps.onDecide));

  return (
    <div
      {...nativeDivProps(v.restProps)}
      ref={rootRef}
      aria-busy={v.status === "loading" || undefined}
      data-slot="review-center"
      data-surface={v.restProps.surface ?? "clean"}
      data-status={v.status}
      className={cn(rvcRoot, v.restProps.className)}
    >
      <ReviewHeader
        title={v.restProps.title ?? v.labels.title}
        reviewedCount={v.state.reviewedCount}
        totalCount={v.state.totalCount}
        oldestAge={v.oldest.age}
        oldestTone={v.oldest.tone}
        last={v.state.last}
        labels={v.labels}
        showProgress={v.status === "success"}
        onUndo={v.restProps.onUndo ? v.state.undo : undefined}
      />
      <ReviewWorkspaceBody
        props={v.restProps}
        state={v.state}
        status={v.status}
        now={v.now}
        sla={v.sla}
        reasons={v.reasons}
        labels={v.labels}
        formatDate={v.formatDate}
      />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {v.state.last
          ? v.labels.announcedDecision(v.state.last.decision, v.state.pending.length)
          : ""}
      </output>
    </div>
  );
}
