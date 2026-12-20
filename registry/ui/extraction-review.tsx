// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ExtractionReview：核对智能体从文档中抽取的字段、来源连线与纠错教训。
 * 数据由使用者提供（data，可经 adapter 从自有接口数据转换），支持受控文档/字段选择与加载/空/错误状态。
 */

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
import { ArrowRight, Check, Code2, FileText, Flag } from "lucide-react";
import { MotionConfig, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const exrRoot =
  "@container/exr relative box-border grid w-full min-w-0 content-start gap-3.5 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const exrTabBar = "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
export const exrTabList =
  "mx-auto flex w-max min-w-full list-none items-center justify-center gap-1.5 p-0.5";
export const exrTab =
  "grid h-8 max-w-60 shrink-0 cursor-pointer grid-cols-[24px_minmax(0,1fr)] items-center gap-2 rounded-lg border-0 px-2 pl-2 text-left font-sans text-xs leading-5 whitespace-nowrap outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring";
export const exrTabActive = "bg-card text-foreground shadow-sm ring-1 ring-border/50";
export const exrTabIdle = "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground";
export const exrLogo =
  "grid size-6 shrink-0 place-items-center rounded-md bg-card text-muted-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5";
export const exrMain =
  "relative grid min-w-0 grid-cols-[minmax(0,1fr)_28%] items-center gap-x-7 gap-y-6 @max-[860px]/exr:grid-cols-1 @max-[860px]/exr:gap-x-0";
export const exrSide = "grid min-w-0 content-start gap-3 pt-0";
export const exrCard =
  "min-w-0 rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border";
export const exrStage =
  "relative grid min-w-0 grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] items-start gap-x-9 @max-[639px]/exr:grid-cols-1 @max-[639px]/exr:gap-x-0 @max-[639px]/exr:gap-y-3";
export const exrDocCard =
  "relative z-[1] min-w-0 rounded-xl bg-card p-2 text-card-foreground shadow-sm ring-1 ring-border";
export const exrDocHead = "flex min-w-0 items-start gap-2.5 px-1.5 pt-1.5 pb-0.5";
export const exrPaper =
  "mt-2 overflow-hidden rounded-lg bg-muted/50 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrPaperScroll =
  "max-h-[206px] overflow-auto p-3 pb-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";
export const exrPaperText =
  "m-0 mt-2.5 text-xs leading-[1.55] break-words whitespace-pre-wrap text-muted-foreground";
export const exrOutCard =
  "relative z-[1] flex min-w-0 flex-col gap-2 self-start rounded-xl bg-card p-2 text-card-foreground shadow-sm ring-1 ring-border";
export const exrOutHead = "flex min-w-0 items-center gap-2.5 px-1.5 pt-1.5 pb-0.5";
export const exrWho = "grid min-w-0";
export const exrWhoName = "truncate text-xs leading-4 font-medium text-foreground";
export const exrWhoSub = "truncate text-[11px] leading-4 text-muted-foreground";
export const exrFields =
  "m-0 grid list-none gap-0.5 rounded-lg bg-muted/50 p-0.5 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrField =
  "group/field relative m-0 flex h-8 w-full min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 text-left font-sans text-xs leading-4 text-foreground outline-none transition-[background-color,box-shadow] duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:shadow-sm aria-pressed:ring-1 aria-pressed:ring-border disabled:cursor-default";
export const exrKey =
  "inline-block min-w-0 max-w-[46%] shrink truncate rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-[13px] text-muted-foreground";
export const exrType = "shrink-0 font-mono text-[10.5px] leading-[13px] text-muted-foreground";
export const exrValue =
  "ml-auto min-w-0 flex-1 truncate text-right text-xs leading-4 font-medium text-foreground tabular-nums";
export const exrFrom =
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1 py-0.5 text-[11px] leading-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrMiniLogo = "inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3";
export const exrDetailCard =
  "min-w-0 rounded-xl bg-card p-3 text-card-foreground shadow-sm ring-1 ring-border";
export const exrDetailHead = "flex min-w-0 items-center gap-1.5";
export const exrDetailValue =
  "m-0 mt-1.5 flex min-w-0 flex-wrap items-center gap-2 text-lg leading-6 font-medium tracking-tight break-words text-foreground";
export const exrLabel = "m-0 text-[11.5px] leading-4 text-muted-foreground";
export const exrTrail =
  "m-0 mt-1.5 grid list-none gap-2 rounded-lg bg-muted/50 p-2.5 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrTrailItem =
  "grid min-w-0 grid-cols-[18px_minmax(0,1fr)] items-center gap-2 text-xs leading-4";
export const exrDot =
  "grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-card text-muted-foreground shadow-xs ring-1 ring-border [&_svg]:size-3";
export const exrStep = "min-w-0 text-xs leading-4 break-words text-muted-foreground";
export const exrCall = "min-w-0 truncate font-mono text-[11px] leading-4 text-foreground";
export const exrActions =
  "mt-3 grid grid-cols-2 items-center gap-1.5 border-0 border-t border-solid border-border pt-2.5";
export const exrBtn =
  "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-[7px] border-0 bg-card px-1 font-sans text-[11px] leading-4 font-medium whitespace-nowrap text-foreground shadow-sm ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
export const exrSaveBtn =
  "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-[7px] border-0 bg-primary px-2.5 font-sans text-xs leading-4 font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";
export const exrForm = "mt-3 grid min-w-0 gap-1.5";
export const exrInput =
  "exr-input h-8 w-full min-w-0 rounded-[7px] border-0 bg-card px-2.5 font-sans text-[13px] leading-5 text-foreground";
export const exrReasons = "flex flex-wrap gap-1.5";
export const exrReason =
  "exr-reason relative inline-flex h-7 items-center rounded-[7px] px-2.5 text-xs leading-4";
export const exrLesson =
  "m-0 mt-1 flex items-start gap-2 rounded-lg bg-muted/60 px-2.5 py-2 text-[11.5px] leading-4 text-muted-foreground";
export const exrFormFoot = "mt-1.5 flex items-center justify-end gap-1.5";
export const exrSaved =
  "m-0 inline-flex min-w-0 items-center gap-1.5 text-[11.5px] leading-4 font-medium";
export const exrPlaceholder =
  "grid min-h-28 min-w-0 place-items-center rounded-xl bg-card p-5 text-center text-xs leading-5 text-muted-foreground shadow-sm ring-1 ring-border";
export const exrCases =
  "mx-auto grid w-full max-w-[480px] min-w-0 gap-2.5 rounded-xl bg-card p-3 text-card-foreground shadow-sm ring-1 ring-border";
export const exrCasesHead = "flex items-center justify-between gap-2 px-0.5";
export const exrCasesTitle = "m-0 text-xs leading-4 font-semibold text-foreground";
export const exrCasesSub = "mt-0.5 block text-[11px] leading-4 text-muted-foreground";
export const exrCasesCount =
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[5px] bg-muted px-1.5 text-[11px] leading-4 font-medium text-muted-foreground tabular-nums";
export const exrCasesList =
  "m-0 grid max-h-[176px] list-none gap-0 overflow-y-auto rounded-lg bg-muted/50 p-0.5 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const exrCaseRow =
  "grid min-h-9 min-w-0 grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 text-xs leading-4 text-muted-foreground";
export const exrCaseMain = "flex min-w-0 items-center gap-1.5 overflow-hidden";
export const exrCaseField = "shrink-0 font-mono text-[11px] leading-4 font-medium text-foreground";
export const exrCaseWrong = "exr-case-wrong min-w-0 truncate text-muted-foreground line-through";
export const exrCaseRight = "min-w-0 truncate font-medium text-foreground";
export const exrCaseMeta =
  "shrink-0 whitespace-nowrap text-[11px] leading-4 text-muted-foreground tabular-nums";
/** 文档来源：输入通道的名称与标识 */
export interface ReviewSource {
  name: string;
  logo?: ReactNode;
}

/** 字段在外部系统中的来源与调用记录 */
export interface FieldOrigin {
  source: string;
  logo?: ReactNode;
  call?: string;
  record?: string;
}

/** 字段的人工核对状态 */
export type ReviewFieldState = { status: "checked" } | { status: "wrong"; right?: string };

/** 从文档中抽取出的单个字段 */
export interface ReviewField {
  id: string;
  label: string;
  type: string;
  value: string;
  quote?: string;
  from?: FieldOrigin;
  /** 字段的核对结果状态，由外部数据驱动 */
  reviewState?: ReviewFieldState;
}

/** 一页待核对的来源文档 */
export interface ReviewDoc {
  id: string;
  short?: string;
  title: string;
  text: string;
  source?: ReviewSource;
  meta?: string;
  fields: readonly ReviewField[];
}

/** 执行抽取的智能体，像素标记由 id 决定 */
export interface ReviewModel {
  id: string;
  name: string;
  subtitle?: string;
}

/** 已保存的失败案例 */
export interface FailureCase {
  id: string;
  field: string;
  source: string;
  wrong: string;
  right?: string;
  reason: string;
  lesson: string;
  logo?: ReactNode;
  avoided?: number;
}

/** 纠错原因及根据字段与来源生成教训文案 */
export interface ReviewReason {
  label: string;
  lesson: (field: string, source: string) => string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ExtractionReviewData {
  docs: readonly ReviewDoc[];
  model: ReviewModel;
  cases?: readonly FailureCase[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ExtractionReviewLabels extends DataStateLabels {
  title: string;
  documentsNav: string;
  fieldsList: string;
  casesList: string;
  casesTitle: string;
  casesSubtitle: (modelName: string) => string;
  casesEmpty: string;
  fieldsEmpty: string;
  docTextEmpty: string;
  docTextAriaLabel: (title: string) => string;
  inputLabel: string;
  defaultSourceName: string;
  reading: string;
  readingTooltip: string;
  fromInputCount: (matched: number, total: number) => string;
  fromInputTooltip: string;
  whereItCameFrom: string;
  pickFieldHint: string;
  emptyValue: string;
  notInInput: string;
  emptyExplanation: string;
  badgeWrong: string;
  badgeChecked: string;
  badgeLookup: string;
  badgeInput: string;
  badgeEmpty: string;
  readingSr: string;
  markedWrongSr: string;
  looksRight: string;
  checkedByYou: string;
  markAsWrong: string;
  savedAsCase: string;
  rightValueLabel: string;
  whatWentWrong: string;
  cancel: string;
  saveCase: string;
  modelLookedUp: (modelName: string) => string;
  sourceReturned: (source: string, record: string) => string;
  avoidedPrefix: string;
  avoidedCount: (formatted: string) => string;
  newBadge: string;
}

export interface ExtractionReviewBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 工作台标题；提供时展示在顶部，非成功态始终可见 */
  title?: ReactNode;
  /** 纠错原因列表；省略时使用内置默认原因 */
  reasons?: readonly ReviewReason[];
  /** 受控的当前文档 ID */
  activeDocId?: string;
  /** 非受控的初始文档 ID */
  defaultDocId?: string;
  /** 切换当前文档时触发 */
  onActiveDocIdChange?: (docId: string) => void;
  /** 受控的当前选中字段 ID；null 表示未选中 */
  activeFieldId?: string | null;
  /** 非受控的初始选中字段 ID */
  defaultFieldId?: string;
  /** 选中或取消选中字段时触发 */
  onActiveFieldIdChange?: (fieldId: string | null) => void;
  /** 标记字段正确时触发；未提供时不渲染确认正确按钮 */
  onCheckField?: (field: ReviewField, doc: ReviewDoc) => void;
  /** 保存失败案例时触发；未提供时不渲染标记错误按钮 */
  onSaveCase?: (failureCase: FailureCase, doc: ReviewDoc) => void;
  /** 覆盖案例数量与避免次数的数值格式 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ExtractionReviewLabels>;
}

export type ExtractionReviewProps<TSource = ExtractionReviewData> = ExtractionReviewBaseProps &
  DataSourceProps<ExtractionReviewData, TSource>;
interface ExrSavePayload {
  right?: string;
  reason: string;
  lesson: string;
}

interface FormProps {
  field: ReviewField;
  model: ReviewModel;
  reasons: readonly ReviewReason[];
  sourceName: string;
  labels: ExtractionReviewLabels;
  onClose: () => void;
  onSave: (payload: ExrSavePayload) => void;
}

function submitForm(
  event: React.FormEvent<HTMLFormElement>,
  reason: ReviewReason,
  lesson: string,
  onSave: (payload: ExrSavePayload) => void,
) {
  event.preventDefault();
  const trimmed = String(new FormData(event.currentTarget).get("right")).trim();
  onSave({ ...(trimmed ? { right: trimmed } : {}), reason: reason.label, lesson });
}

const ExrCorrectionForm = ({
  field,
  model,
  reasons,
  sourceName,
  labels,
  onClose,
  onSave,
}: FormProps) => {
  const whyId = useId();
  const initialReason = exrDefaultReason(reasons, field.from);
  const [reasonLabel, setReasonLabel] = useState(initialReason.label);
  const reason = reasons.find((item) => item.label === reasonLabel) ?? initialReason;
  const lesson = reason.lesson(field.label, sourceName);

  return (
    <form
      className={exrForm}
      noValidate
      onKeyDownCapture={(e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
      onSubmit={(event) => submitForm(event, reason, lesson, onSave)}
    >
      <CorrectionValue field={field} label={labels.rightValueLabel} />
      <ReasonOptions
        whyId={whyId}
        model={model}
        lesson={lesson}
        reason={reason}
        reasons={reasons}
        heading={labels.whatWentWrong}
        setReasonLabel={setReasonLabel}
      />
      <div className={exrFormFoot}>
        <button type="button" className={exrBtn} onClick={onClose}>
          {labels.cancel}
        </button>
        <button type="submit" className={exrSaveBtn}>
          {labels.saveCase}
        </button>
      </div>
    </form>
  );
};

function ReasonOptions({
  whyId,
  model,
  lesson,
  reason,
  reasons,
  heading,
  setReasonLabel,
}: Pick<FormProps, "model" | "reasons"> & {
  whyId: string;
  lesson: string;
  reason: ReviewReason;
  heading: string;
  setReasonLabel: (text: string) => void;
}) {
  return (
    <>
      <span className={exrLabel} id={whyId}>
        {heading}
      </span>
      <div className={exrReasons} role="radiogroup" aria-labelledby={whyId}>
        {reasons.map((item) => (
          <label key={item.label} className={cn(exrReason, "exr-reason")}>
            <input
              type="radio"
              className="sr-only"
              name={whyId}
              value={item.label}
              checked={reason.label === item.label}
              onChange={() => setReasonLabel(item.label)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      <p className={exrLesson}>
        <span className="grid size-[18px] shrink-0 place-items-center" aria-hidden="true">
          <ExrModelMark id={model.id} />
        </span>
        <span className="min-w-0 break-words">{lesson}</span>
      </p>
    </>
  );
}

function CorrectionValue({ field, label }: { field: ReviewField; label: string }) {
  const rightId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <>
      <label className={exrLabel} htmlFor={rightId}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={rightId}
        className={exrInput}
        placeholder={field.value}
        autoComplete="off"
        dir="auto"
        name="right"
      />
    </>
  );
}
const ExrCasesCard = ({
  cases,
  modelName,
  labels,
  formatValue,
  freshIds,
}: {
  cases: readonly FailureCase[];
  modelName: string;
  labels: ExtractionReviewLabels;
  formatValue: (value: number) => string;
  freshIds?: ReadonlySet<string>;
}) => (
  <div data-slot="extraction-review-cases" className={exrCases} data-exr-cases="">
    <div className={exrCasesHead}>
      <div className="min-w-0">
        <p className={exrCasesTitle}>{labels.casesTitle}</p>
        <span className={exrCasesSub}>{labels.casesSubtitle(modelName)}</span>
      </div>
      <span className={exrCasesCount}>{formatValue(cases.length)}</span>
    </div>
    <ul
      className={exrCasesList}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动区域需要支持键盘滚动。
      tabIndex={0}
      aria-label={labels.casesList}
    >
      {cases.length === 0 ? (
        <li className="px-2 py-2 text-[11px] leading-4 text-muted-foreground">
          {labels.casesEmpty}
        </li>
      ) : (
        cases.map((item) => (
          <FailureRow
            key={item.id}
            item={item}
            labels={labels}
            formatValue={formatValue}
            freshIds={freshIds}
          />
        ))
      )}
    </ul>
  </div>
);

function FailureRow({
  item,
  labels,
  formatValue,
  freshIds,
}: {
  item: FailureCase;
  labels: ExtractionReviewLabels;
  formatValue: (value: number) => string;
  freshIds?: ReadonlySet<string>;
}) {
  return (
    <li
      className={`${exrCaseRow} exr-case-row`}
      title={item.lesson}
      data-exr-fresh={freshIds?.has(item.id) ? "" : undefined}
      data-exr-case=""
    >
      <ExrLogo logo={item.logo} className={exrDot} />
      <span className={exrCaseMain}>
        <code className={exrCaseField} dir="ltr" title={item.field}>
          {item.field}
        </code>
        <s className={`${exrCaseWrong} exr-case-wrong`} title={item.wrong}>
          {item.wrong}
        </s>
        {item.right ? (
          <>
            <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
            <b className={exrCaseRight} title={item.right}>
              {item.right}
            </b>
          </>
        ) : null}
      </span>
      <span className={exrCaseMeta}>
        {item.avoided !== undefined ? (
          <>
            <span className="exr-avoided-word">{labels.avoidedPrefix}</span>
            {labels.avoidedCount(formatValue(item.avoided))}
          </>
        ) : (
          <span className="exr-new font-medium">{labels.newBadge}</span>
        )}
      </span>
    </li>
  );
}
const exrCss = `
[data-slot="extraction-review"] {
  --exr-blue: var(--ui-trail, #0190fe);
  --exr-purple: var(--ui-context-file, #a451ec);
  --exr-teal: var(--ui-context-tool, #009a89);
  --exr-orange: var(--ui-conflict, #f28a2e);
  --exr-pink: var(--ui-context-user, #eb368a);
  --exr-green: var(--ui-kept, #1f9d5b);
  --exr-tone: var(--exr-blue);
  --exr-fg: var(--ui-card-foreground, var(--card-foreground, #131418));
}
[data-slot="extraction-review"] [data-tone="purple"] { --exr-tone: var(--exr-purple); }
[data-slot="extraction-review"] [data-tone="teal"] { --exr-tone: var(--exr-teal); }
[data-slot="extraction-review"] [data-tone="orange"] { --exr-tone: var(--exr-orange); }
[data-slot="extraction-review"] [data-tone="pink"] { --exr-tone: var(--exr-pink); }
[data-slot="extraction-review"] [data-tone="green"] { --exr-tone: var(--exr-green); }
[data-slot="extraction-review"] [data-exr-kind="input"] .exr-key {
  background-color: color-mix(in srgb, var(--exr-tone) 12%, transparent);
  color: color-mix(in oklch, var(--exr-tone) 45%, var(--exr-fg));
}
[data-slot="extraction-review"] [data-exr-wire] {
  fill: none;
  stroke: color-mix(in srgb, var(--exr-tone) 45%, transparent);
  stroke-width: 1.25px;
  stroke-linecap: round;
}
[data-slot="extraction-review"] [data-exr-port] {
  fill: var(--ui-card, #ffffff);
  stroke: color-mix(in srgb, var(--exr-tone) 45%, transparent);
  stroke-width: 1.25px;
}
[data-slot="extraction-review"] [data-exr-wire][data-hot],
[data-slot="extraction-review"] [data-exr-link-path][data-hot] { stroke: var(--exr-tone); }
[data-slot="extraction-review"] [data-exr-port][data-hot] { stroke: var(--exr-tone); }
[data-slot="extraction-review"] [data-exr-link-path] {
  fill: none;
  stroke: color-mix(in srgb, var(--exr-tone) 45%, transparent);
  stroke-width: 1.25px;
  stroke-linecap: round;
}
[data-slot="extraction-review"] .exr-quote {
  border-radius: 3px;
  padding: 1px 0;
  color: inherit;
  background-color: transparent;
  transition: background-color calc(1.5 * var(--ui-duration-normal, 160ms)) var(--ui-ease-standard, ease),
    box-shadow calc(1.5 * var(--ui-duration-normal, 160ms)) var(--ui-ease-standard, ease);
}
[data-slot="extraction-review"] .exr-quote[data-on] {
  background-color: color-mix(in srgb, var(--exr-tone) 12%, transparent);
}
[data-slot="extraction-review"] .exr-quote[data-hot] {
  background-color: color-mix(in srgb, var(--exr-tone) 22%, transparent);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--exr-tone) 45%, transparent);
}
[data-slot="extraction-review"] .exr-count {
  background-color: color-mix(in srgb, var(--ui-trail, #0190fe) 12%, transparent);
  color: var(--ui-trail-strong, #0069c2);
}
[data-slot="extraction-review"] [data-exr-mark] {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
  width: 13px;
  height: 13px;
}
[data-slot="extraction-review"] [data-exr-mark] i {
  display: block;
  border-radius: 1px;
  background-color: var(--exr-tone);
  opacity: 0.16;
}
[data-slot="extraction-review"] [data-exr-mark] i[data-exr-on] { opacity: 1; }
[data-slot="extraction-review"] .exr-input {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-foreground, #131418) 35%, transparent);
  outline: none;
  transition: box-shadow var(--ui-duration-fast, 120ms) var(--ui-ease-standard, ease);
}
[data-slot="extraction-review"] .exr-input:focus {
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--ui-foreground, #131418) 68%, transparent);
}
[data-slot="extraction-review"] .exr-input::placeholder { color: var(--ui-muted-foreground, var(--muted-foreground)); opacity: 1; }
[data-slot="extraction-review"] .exr-reason {
  cursor: pointer;
  color: var(--ui-muted-foreground, #525560);
  background-color: var(--ui-card, #ffffff);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-foreground, #131418) 10%, transparent);
  transition: background-color var(--ui-duration-fast, 120ms) var(--ui-ease-standard, ease),
    color var(--ui-duration-fast, 120ms) var(--ui-ease-standard, ease);
}
[data-slot="extraction-review"] .exr-reason:has(input:checked) {
  color: var(--ui-foreground, #131418);
  background-color: var(--ui-accent, #e6e8f0);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-foreground, #131418) 30%, transparent);
}
[data-slot="extraction-review"] .exr-reason:has(input:focus-visible) {
  outline: 2px solid var(--ui-ring, #7a5ee4);
  outline-offset: 1px;
}
[data-slot="extraction-review"] .exr-skel {
  display: inline-block;
  height: 11px;
  border-radius: 4px;
  background-color: color-mix(in srgb, var(--ui-foreground, #131418) 8%, transparent);
  animation: exr-pulse calc(2.5 * var(--ui-duration-slow, 320ms)) ease-in-out infinite;
}
[data-slot="extraction-review"] .exr-skel--dot { width: 12px; height: 12px; border-radius: 4px; }
[data-slot="extraction-review"] .exr-skel--line { width: 70%; }
[data-slot="extraction-review"] .exr-skel--btn { width: 66px; height: 22px; margin-left: auto; }
[data-slot="extraction-review"] .exr-new { color: var(--ui-trail-strong, #0069c2); }
@keyframes exr-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes exr-pop { from { opacity: 0; transform: scale(0.45); } to { opacity: 1; transform: none; } }
@keyframes exr-rise { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes exr-pulse { 50% { opacity: 0.42; } }
@keyframes exr-fresh {
  from { background-color: color-mix(in srgb, var(--ui-trail, #0190fe) 16%, transparent); }
  to { background-color: transparent; }
}
@media (prefers-reduced-motion: no-preference) {
  [data-slot="extraction-review"] [data-exr-wire][data-draw] {
    stroke-dasharray: 1;
    animation: exr-draw calc(1.2 * var(--ui-duration-slow, 320ms)) var(--ui-ease-out, ease) both;
  }
  [data-slot="extraction-review"] [data-exr-link-path][data-draw] {
    stroke-dasharray: 1;
    animation: exr-draw calc(1.2 * var(--ui-duration-slow, 320ms)) var(--ui-ease-out, ease) both;
  }
  [data-slot="extraction-review"] [data-exr-mark] i[data-exr-on] {
    animation: exr-pop calc(0.9 * var(--ui-duration-normal, 160ms)) var(--ui-ease-out, ease) both;
  }
  [data-slot="extraction-review"] .exr-swap { animation: exr-rise calc(1.1 * var(--ui-duration-normal, 160ms)) var(--ui-ease-out, ease) both; }
  [data-slot="extraction-review"] [data-exr-fresh] {
    animation: exr-fresh calc(2 * var(--ui-duration-slow, 320ms)) var(--ui-ease-out, ease) both;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="extraction-review"] .exr-skel { animation: none; }
  [data-slot="extraction-review"] .exr-quote { transition: none; }
}
@container exr (max-width: 479px) {
  [data-slot="extraction-review"] .exr-case-wrong,
  [data-slot="extraction-review"] .exr-avoided-word { display: none; }
  [data-slot="extraction-review"] .exr-case-row { gap: 6px; padding-inline: 6px; }
}
`;
interface ExrDetailProps {
  doc: ReviewDoc;
  model: ReviewModel;
  field: ReviewField | undefined;
  revealed: boolean;
  reasons: readonly ReviewReason[];
  labels: ExtractionReviewLabels;
  onCheck?: (field: ReviewField) => void;
  onSave?: (field: ReviewField, payload: ExrSavePayload) => void;
  cardRef: RefObject<HTMLDivElement | null>;
}

const exrBadgeBase =
  "ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap";
const exrKeyHead =
  "inline-block min-w-0 max-w-[60%] truncate rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-[13px] text-muted-foreground";

type DetailData = Omit<ExrDetailProps, "field"> & { field: ReviewField };

function DetailLoading({ field, labels, cardRef }: DetailData) {
  return (
    <div
      ref={cardRef}
      data-slot="extraction-review-detail"
      className={exrDetailCard}
      aria-busy="true"
      aria-live="polite"
    >
      <div className={exrDetailHead}>
        <code className={exrKeyHead} dir="ltr" title={field.label}>
          {field.label}
        </code>
        <span className={exrType}>{field.type}</span>
        <span className={cn(exrBadgeBase, "exr-count")}>{labels.reading}</span>
      </div>
      <p className={exrDetailValue}>
        <i className="exr-skel h-4 w-24" />
      </p>
      <p className={cn(exrLabel, "mt-2")}>{labels.whereItCameFrom}</p>
      <ol className={exrTrail} aria-hidden="true">
        <li className={exrTrailItem}>
          <i className="exr-skel exr-skel--dot" />
          <i className="exr-skel exr-skel--line" />
        </li>
        <li className={exrTrailItem}>
          <i className="exr-skel exr-skel--dot" />
          <i className="exr-skel exr-skel--line" style={{ width: "62%" }} />
        </li>
      </ol>
      <div className={exrActions} aria-hidden="true">
        <i className="exr-skel exr-skel--btn" />
        <i className="exr-skel exr-skel--btn" />
      </div>
    </div>
  );
}

const tones = {
  wrong: "bg-destructive/10 text-destructive",
  checked: "bg-success/10 text-success",
  lookup: "exr-count",
  empty: "bg-muted text-muted-foreground",
  input: "bg-muted text-muted-foreground",
};

function badgeText(key: keyof typeof tones, labels: ExtractionReviewLabels): string {
  const map: Record<keyof typeof tones, string> = {
    wrong: labels.badgeWrong,
    checked: labels.badgeChecked,
    lookup: labels.badgeLookup,
    empty: labels.badgeEmpty,
    input: labels.badgeInput,
  };
  return map[key];
}

function ValueHeading({ field, labels }: Pick<DetailData, "field" | "labels">) {
  const kind = exrFieldKind(field);
  const state = field.reviewState;
  const key = state?.status ?? kind;
  const wrong = state?.status === "wrong";
  const right = wrong ? state.right : undefined;
  return (
    <>
      <div className={exrDetailHead}>
        <code className={exrKeyHead} dir="ltr" title={field.label}>
          {field.label}
        </code>
        <span className={exrType}>{field.type}</span>
        <span className={cn(exrBadgeBase, tones[key])}>{badgeText(key, labels)}</span>
      </div>
      <p className={exrDetailValue} dir="auto">
        {kind === "empty" ? (
          <span className="text-muted-foreground">{labels.emptyValue}</span>
        ) : wrong ? (
          <>
            <s
              className="text-base font-normal text-muted-foreground line-through"
              title={field.value}
            >
              {field.value}
            </s>
            {right ? (
              <span className="min-w-0 break-words text-foreground" title={right}>
                {right}
              </span>
            ) : null}
          </>
        ) : (
          <span className="min-w-0 break-words" title={field.value}>
            {field.value}
          </span>
        )}
      </p>
    </>
  );
}

function CheckSlot({
  checked,
  field,
  labels,
  onCheck,
}: {
  checked: boolean;
  field: ReviewField;
  labels: ExtractionReviewLabels;
  onCheck?: (field: ReviewField) => void;
}) {
  if (checked) {
    return (
      <p className={cn(exrSaved, "text-success")}>
        <Check aria-hidden="true" className="size-3.5 shrink-0" /> {labels.checkedByYou}
      </p>
    );
  }
  if (!onCheck) return null;
  return (
    <button type="button" className={exrBtn} onClick={() => onCheck(field)}>
      <Check aria-hidden="true" className="size-3.5 shrink-0" /> {labels.looksRight}
    </button>
  );
}

function DetailActions({
  field,
  labels,
  onCheck,
  canSave,
  markWrongRef,
  setFormOpen,
}: Pick<DetailData, "field" | "labels" | "onCheck"> & {
  canSave: boolean;
  markWrongRef: RefObject<HTMLButtonElement | null>;
  setFormOpen: (open: boolean) => void;
}) {
  const status = field.reviewState?.status;
  if (status === "wrong") {
    return (
      <div className={exrActions}>
        <p
          className={cn(
            exrSaved,
            "col-span-2 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-destructive",
          )}
        >
          <Flag aria-hidden="true" className="size-3.5 shrink-0" /> {labels.savedAsCase}
        </p>
      </div>
    );
  }
  const checked = status === "checked";
  if (!checked && !onCheck && !canSave) return null;
  return (
    <div className={exrActions}>
      <CheckSlot checked={checked} field={field} labels={labels} onCheck={onCheck} />
      {canSave && (
        <button
          ref={markWrongRef}
          type="button"
          className={exrBtn}
          aria-expanded={false}
          onClick={() => setFormOpen(true)}
        >
          <Flag aria-hidden="true" className="size-3.5 shrink-0" /> {labels.markAsWrong}
        </button>
      )}
    </div>
  );
}

function ExrDetailContent({
  doc,
  field,
  model,
  reasons,
  labels,
  formOpen,
  onCheck,
  onSave,
  markWrongRef,
  setFormOpen,
  closeForm,
}: Omit<DetailData, "cardRef" | "revealed"> & {
  formOpen: boolean;
  markWrongRef: RefObject<HTMLButtonElement | null>;
  setFormOpen: (open: boolean) => void;
  closeForm: () => void;
}) {
  const kind = exrFieldKind(field);
  if (formOpen && onSave) {
    return (
      <ExrCorrectionForm
        field={field}
        model={model}
        reasons={reasons}
        sourceName={exrSourceName(field, doc, labels.defaultSourceName)}
        labels={labels}
        onClose={closeForm}
        onSave={(payload) => (setFormOpen(false), onSave(field, payload))}
      />
    );
  }
  return (
    <div className="exr-swap">
      <ExrOriginTrail doc={doc} model={model} field={field} kind={kind} labels={labels} />
      {kind !== "empty" && (
        <DetailActions
          field={field}
          labels={labels}
          onCheck={onCheck}
          canSave={Boolean(onSave)}
          markWrongRef={markWrongRef}
          setFormOpen={setFormOpen}
        />
      )}
    </div>
  );
}

function ExrDetailBody({ cardRef, revealed, ...rest }: DetailData) {
  const [formOpen, setFormOpen] = useState(false);
  const [focusCycle, setFocusCycle] = useState(0);
  const markWrongRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!formOpen && focusCycle) markWrongRef.current?.focus();
  }, [focusCycle, formOpen]);
  if (!revealed) return <DetailLoading {...rest} revealed={revealed} cardRef={cardRef} />;
  return (
    <div
      ref={cardRef}
      data-slot="extraction-review-detail"
      className={exrDetailCard}
      aria-live="polite"
    >
      <ValueHeading field={rest.field} labels={rest.labels} />
      <ExrDetailContent
        {...rest}
        formOpen={formOpen}
        markWrongRef={markWrongRef}
        setFormOpen={setFormOpen}
        closeForm={() => (setFormOpen(false), setFocusCycle((value) => value + 1))}
      />
    </div>
  );
}

const ExrDetail = (props: ExrDetailProps) => {
  const { doc, field, labels, cardRef } = props;
  if (!field) {
    return (
      <div
        ref={cardRef}
        data-slot="extraction-review-detail"
        className="grid min-h-28 min-w-0 place-items-center rounded-xl bg-card p-5 text-center text-xs leading-5 text-muted-foreground shadow-sm ring-1 ring-border"
      >
        {labels.pickFieldHint}
      </div>
    );
  }
  return <ExrDetailBody key={`${doc.id}:${field.id}`} {...props} field={field} />;
};
interface FieldProps {
  field: ReviewField;
  index: number;
  doc: ReviewDoc;
  revealed: boolean;
  selected: boolean;
  labels: ExtractionReviewLabels;
  onSelect: (fieldId: string) => void;
  registerRef: (fieldId: string, node: HTMLButtonElement | null) => void;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;
}

const ExrFieldRow = ({
  field,
  index,
  doc,
  revealed,
  selected,
  labels,
  onSelect,
  registerRef,
  fieldRefs,
}: FieldProps) => {
  const kind = exrFieldKind(field);
  const markedWrong = field.reviewState?.status === "wrong";
  const attrs = fieldAttributes(field, kind, markedWrong, selected, revealed);

  return (
    <li className="min-w-0">
      <button
        type="button"
        ref={(node) => {
          registerRef(field.id, node);
          if (node) fieldRefs.current.set(field.id, node);
          else fieldRefs.current.delete(field.id);
        }}
        className={cn(exrField, "exr-field")}
        data-exr-kind={kind}
        data-tone={exrTone(index)}
        {...attrs}
        onClick={() => onSelect(field.id)}
      >
        <code className={cn(exrKey, "exr-key")} dir="ltr" title={field.label}>
          {field.label}
        </code>{" "}
        <span className={exrType}>{field.type}</span>
        <FieldValue field={field} doc={doc} revealed={revealed} labels={labels} />{" "}
        <span className="sr-only">
          {!revealed ? labels.readingSr : markedWrong ? labels.markedWrongSr : null}
        </span>
      </button>
    </li>
  );
};

function fieldAttributes(
  field: ReviewField,
  kind: string,
  markedWrong: boolean,
  selected: boolean,
  revealed: boolean,
) {
  return {
    "data-on": revealed ? "" : undefined,
    "data-hot": revealed && selected ? "" : undefined,
    "data-flag": markedWrong ? "" : undefined,
    "data-looked": kind === "lookup" ? "" : undefined,
    disabled: !revealed,
    "aria-pressed": selected,
    title: revealed ? exrFieldTitle(field) : undefined,
  };
}

function WrongFieldValue({ value, right }: { value: string; right?: string }) {
  return (
    <span className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1">
      <s
        className="min-w-0 truncate text-[11px] leading-4 font-normal text-muted-foreground line-through"
        title={value}
      >
        {value}
      </s>{" "}
      {right ? (
        <>
          <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
          <span
            className="min-w-0 truncate text-xs leading-4 font-semibold text-foreground"
            title={right}
          >
            {right}
          </span>
        </>
      ) : null}
    </span>
  );
}

function FieldValue({
  field,
  doc,
  revealed,
  labels,
}: Pick<FieldProps, "field" | "doc" | "revealed" | "labels">) {
  const state = field.reviewState;
  const kind = exrFieldKind(field);
  return (
    <>
      {" "}
      {!revealed ? (
        <i className="exr-skel ml-auto h-3 w-12" aria-hidden="true" />
      ) : state?.status === "wrong" ? (
        <WrongFieldValue value={field.value} right={state.right} />
      ) : kind === "empty" ? (
        <span
          className={cn(exrValue, "font-normal text-muted-foreground")}
          title={labels.notInInput}
        >
          {labels.notInInput}
        </span>
      ) : (
        <span className={exrValue} title={field.value}>
          {field.value}
        </span>
      )}{" "}
      {revealed && kind !== "empty" ? (
        <FieldOriginTag field={field} doc={doc} inputLabel={labels.inputLabel} />
      ) : null}
    </>
  );
}

function FieldOriginTag({
  field,
  doc,
  inputLabel,
}: Pick<FieldProps, "field" | "doc"> & { inputLabel: string }) {
  const kind = exrFieldKind(field);
  const logo = kind === "empty" ? undefined : exrFieldLogo(field, doc);
  const originLabel = kind === "input" ? inputLabel : field.from?.source;
  return (
    <span className={exrFrom}>
      <ExrLogo logo={logo} className={exrMiniLogo} />
      <span className="min-w-0 max-w-24 truncate">{originLabel}</span>
    </span>
  );
}
interface FieldsProps {
  doc: ReviewDoc;
  model: ReviewModel;
  filledCount: number;
  selectedId: string | null;
  labels: ExtractionReviewLabels;
  onSelect: (fieldId: string) => void;
  registerRef: (fieldId: string, node: HTMLButtonElement | null) => void;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;
  cardRef: RefObject<HTMLDivElement | null>;
}

const ExrFieldsCard = ({
  doc,
  model,
  filledCount,
  selectedId,
  labels,
  onSelect,
  registerRef,
  fieldRefs,
  cardRef,
}: FieldsProps) => {
  const fromInput = doc.fields.filter((field) => exrFieldKind(field) === "input").length;
  const reading = doc.fields.length > 0 && filledCount < doc.fields.length;

  return (
    <div ref={cardRef} data-slot="extraction-review-fields" className={exrOutCard} data-exr-out="">
      <FieldHeading
        doc={doc}
        model={model}
        reading={reading}
        fromInput={fromInput}
        labels={labels}
      />
      <ul className={exrFields} aria-label={labels.fieldsList}>
        {doc.fields.length === 0 ? (
          <li className="px-2 py-2 text-[11px] leading-4 text-muted-foreground">
            {labels.fieldsEmpty}
          </li>
        ) : (
          doc.fields.map((field, index) => (
            <ExrFieldRow
              key={field.id}
              field={field}
              index={index}
              doc={doc}
              revealed={index < filledCount}
              selected={selectedId === field.id}
              labels={labels}
              onSelect={onSelect}
              registerRef={registerRef}
              fieldRefs={fieldRefs}
            />
          ))
        )}
      </ul>
    </div>
  );
};

function FieldHeading({
  doc,
  model,
  reading,
  fromInput,
  labels,
}: {
  doc: ReviewDoc;
  model: ReviewModel;
  reading: boolean;
  fromInput: number;
  labels: ExtractionReviewLabels;
}) {
  return (
    <div className={exrOutHead}>
      <span className="grid size-6 shrink-0 place-items-center" aria-hidden="true">
        <ExrModelMark id={model.id} />
      </span>
      <div className={exrWho}>
        <b className={exrWhoName} title={model.name}>
          {model.name}
        </b>
        {model.subtitle ? (
          <span className={exrWhoSub} title={model.subtitle}>
            {model.subtitle}
          </span>
        ) : null}
      </div>
      <span
        className={cn(
          "exr-count ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap",
        )}
        title={reading ? labels.readingTooltip : labels.fromInputTooltip}
      >
        {reading ? labels.reading : labels.fromInputCount(fromInput, doc.fields.length)}
      </span>
    </div>
  );
}
/**
 * ExtractionReview 的字段—详情连线：将选中的已抽取字段连到右侧详情卡片。
 */

interface ExrLinkGeometry {
  width: number;
  height: number;
  d?: string;
  tone?: ExrTone;
  fieldId?: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
}

interface LinkRefs {
  mainRef: RefObject<HTMLDivElement | null>;
  outCardRef: RefObject<HTMLDivElement | null>;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;
  detailRef: RefObject<HTMLDivElement | null>;

  fields: readonly ReviewField[];
  filledCount: number;
  selectedId: string | null;
}
function measureLink(
  main: HTMLElement,
  { outCardRef, detailRef, fieldRefs, selectedId, fields, filledCount }: LinkRefs,
): ExrLinkGeometry {
  const { width, height, local } = stageCoordinates(main);
  const blank = { width, height };
  if (!selectedId) return blank;
  const fieldEl = fieldRefs.current.get(selectedId);
  const out = outCardRef.current;
  const detail = detailRef.current;
  const index = fields.findIndex((field) => field.id === selectedId);
  if (index < 0 || index >= filledCount || !fieldEl || !out || !detail) return blank;
  const x1 = local(out).right;
  const y1 = local(fieldEl).cy;
  const { left: x2, cy: y2 } = local(detail);
  if (x2 <= x1) return blank;
  const mid = (x1 + x2) / 2;
  const d =
    "M" + x1 + " " + y1 + " C" + mid + " " + y1 + " " + mid + " " + y2 + " " + x2 + " " + y2;
  return { width, height, x1, y1, x2, y2, fieldId: selectedId, tone: exrTone(index), d };
}
function useExrLink({
  mainRef,
  outCardRef,
  detailRef,
  fieldRefs,
  selectedId,
  fields,
  filledCount,
}: LinkRefs) {
  const [geometry, setGeometry] = useState<ExrLinkGeometry>({ width: 0, height: 0 });
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    return watchLayout(main, [outCardRef.current, detailRef.current], () => {
      const next = measureLink(main, {
        mainRef,
        outCardRef,
        detailRef,
        fieldRefs,
        selectedId,
        fields,
        filledCount,
      });
      setGeometry((prev) =>
        prev.width === next.width &&
        prev.height === next.height &&
        prev.d === next.d &&
        prev.fieldId === next.fieldId
          ? prev
          : next,
      );
    });
  }, [mainRef, outCardRef, detailRef, fieldRefs, selectedId, fields, filledCount]);
  return geometry;
}
const ExrLinkLayer = ({ geometry, docId }: { geometry: ExrLinkGeometry; docId: string }) => (
  <svg
    className="pointer-events-none absolute inset-0 z-[2] overflow-visible @max-[860px]/exr:hidden"
    width={geometry.width}
    height={geometry.height}
    viewBox={`0 0 ${geometry.width} ${geometry.height}`}
    aria-hidden="true"
  >
    {geometry.d &&
    geometry.x1 !== undefined &&
    geometry.y1 !== undefined &&
    geometry.x2 !== undefined &&
    geometry.y2 !== undefined ? (
      <g key={`${docId}-${geometry.fieldId}`} data-tone={geometry.tone}>
        <path data-exr-link-path="" data-draw="" data-hot="" pathLength={1} d={geometry.d} />
        <circle data-exr-port="" data-hot="" cx={geometry.x1} cy={geometry.y1} r={3} />
        <circle data-exr-port="" data-hot="" cx={geometry.x2} cy={geometry.y2} r={3} />
      </g>
    ) : null}
  </svg>
);
const defaultNumberFormat = new Intl.NumberFormat();

export const formatExtractionCount = (value: number): string => defaultNumberFormat.format(value);

export const DEFAULT_EXTRACTION_REVIEW_LABELS: ExtractionReviewLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待核对文档",
  title: "抽取结果核对",
  documentsNav: "文档列表",
  fieldsList: "抽取字段",
  casesList: "失败案例",
  casesTitle: "失败案例",
  casesSubtitle: (modelName) => `${modelName} 在每次查找前都会参考这些教训`,
  casesEmpty: "暂无失败案例。",
  fieldsEmpty: "未抽取出任何字段。",
  docTextEmpty: "该文档暂无正文内容。",
  docTextAriaLabel: (title) => `${title} 正文`,
  inputLabel: "输入原文",
  defaultSourceName: "输入原文",
  reading: "读取中…",
  readingTooltip: "正在读取文档内容…",
  fromInputCount: (matched, total) => `${matched}/${total} 来自原文`,
  fromInputTooltip: "原文中逐词匹配的字段占比",
  whereItCameFrom: "来源轨迹",
  pickFieldHint: "选择一个字段以查看它的值来源",
  emptyValue: "空值",
  notInInput: "原文未提及",
  emptyExplanation: "原文未提及且未触发外部查询，保持留空以避免臆测。",
  badgeWrong: "已标错误",
  badgeChecked: "已核对",
  badgeLookup: "外部查询",
  badgeInput: "来自原文",
  badgeEmpty: "原文未提及",
  readingSr: "读取中",
  markedWrongSr: "已标错误",
  looksRight: "确认正确",
  checkedByYou: "已确认正确",
  markAsWrong: "标记错误",
  savedAsCase: "已保存为失败案例",
  rightValueLabel: "正确值",
  whatWentWrong: "错误原因",
  cancel: "取消",
  saveCase: "保存为失败案例",
  modelLookedUp: (modelName) => `${modelName} 执行了外部查询`,
  sourceReturned: (source, record) => `${source} 返回 ${record}`,
  avoidedPrefix: "已避免 ",
  avoidedCount: (formatted) => `${formatted} 次`,
  newBadge: "新增",
};

const EXR_TONES = ["blue", "purple", "teal", "orange", "pink", "green"] as const;
type ExrTone = (typeof EXR_TONES)[number];
type ExrFieldKind = "input" | "lookup" | "empty";

const exrTone = (index: number): ExrTone => EXR_TONES[index % EXR_TONES.length] ?? "blue";

const exrFieldKind = (field: ReviewField): ExrFieldKind =>
  field.from ? "lookup" : field.quote ? "input" : "empty";

const exrSourceName = (
  field: ReviewField,
  doc: ReviewDoc,
  fallback = DEFAULT_EXTRACTION_REVIEW_LABELS.defaultSourceName,
): string => field.from?.source ?? doc.source?.name ?? fallback;

const exrFieldLogo = (field: ReviewField, doc: ReviewDoc) => field.from?.logo ?? doc.source?.logo;

export const EXR_DEFAULT_REASONS: readonly ReviewReason[] = [
  {
    label: "记录匹配错误",
    lesson: (field, source) => `提取 ${field} 前需先将 ${source} 记录与输入原文核对一致`,
  },
  {
    label: "数据已过期",
    lesson: (field, source) => `从 ${source} 实时读取 ${field}，避免复用历史缓存结果`,
  },
  {
    label: "原文误读",
    lesson: (field) => `严格按原文提取 ${field}，不要随意取整或改写格式`,
  },
];

const exrDefaultReason = (
  reasons: readonly ReviewReason[],
  origin: FieldOrigin | undefined,
): ReviewReason => {
  if (reasons.length === 0) return EXR_DEFAULT_REASONS[0]!;
  return origin ? reasons[0]! : reasons[reasons.length - 1]!;
};

interface ExrQuoteRange {
  start: number;
  end: number;
  fieldId: string;
  fieldIndex: number;
}

interface ExrTextSegment {
  text: string;
  fieldId?: string;
  fieldIndex?: number;
}

const exrHighlight = (text: string, fields: readonly ReviewField[]): ExrTextSegment[] => {
  const hay = text.toLowerCase();
  const ranges: ExrQuoteRange[] = [];
  fields.forEach((field, fieldIndex) => {
    if (exrFieldKind(field) !== "input" || !field.quote) return;
    const needle = field.quote.toLowerCase();
    if (needle.length === 0) return;
    let from = 0;
    while (from <= hay.length - needle.length) {
      const at = hay.indexOf(needle, from);
      if (at < 0) return;
      const end = at + needle.length;
      if (!ranges.some((range) => at < range.end && end > range.start)) {
        ranges.push({ start: at, end, fieldId: field.id, fieldIndex });
        return;
      }
      from = at + 1;
    }
  });
  ranges.sort((a, b) => a.start - b.start);
  const segments: ExrTextSegment[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start) });
    segments.push({
      text: text.slice(range.start, range.end),
      fieldId: range.fieldId,
      fieldIndex: range.fieldIndex,
    });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
};

const exrFieldTitle = (field: ReviewField): string => {
  if (field.quote) return `“${field.quote}”`;
  if (field.from?.call) return field.from.call;
  if (field.from?.record) return field.from.record;
  return field.label;
};

interface ExrMarkCell {
  on: boolean;
  tone: ExrTone;
  delay: number;
}

const exrModelCells = (id: string): ExrMarkCell[] => {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    hash = Math.imul(hash ^ id.charCodeAt(i), 16777619) >>> 0;
  }
  const cells: ExrMarkCell[] = [];
  for (let i = 0; i < 9; i += 1) {
    const mixed = Math.imul(hash ^ ((i + 1) * 2654435761), 1597334677) >>> 0;
    cells.push({ on: mixed % 5 < 2, tone: exrTone(i % 3), delay: i * 90 });
  }
  if (cells.filter((cell) => cell.on).length < 2) {
    cells[4]!.on = true;
    cells[0]!.on = true;
  }
  return cells;
};
interface PaperProps {
  doc: ReviewDoc;
  filledCount: number;
  selectedId: string | null;
  labels: ExtractionReviewLabels;
  quoteRefs: RefObject<Map<string, HTMLElement>>;
  cardRef: RefObject<HTMLDivElement | null>;
}

function PaperHeader({ doc, labels }: { doc: ReviewDoc; labels: ExtractionReviewLabels }) {
  const sourceName = doc.source?.name ?? labels.defaultSourceName;
  return (
    <div className={exrDocHead}>
      <ExrLogo logo={doc.source?.logo} className={exrLogo} />
      <div className={exrWho}>
        <b className={exrWhoName} title={sourceName}>
          {sourceName}
        </b>
        <span className={exrWhoSub}>{labels.inputLabel}</span>
      </div>
    </div>
  );
}

const ExrPaper = ({ doc, filledCount, selectedId, labels, quoteRefs, cardRef }: PaperProps) => (
  <div ref={cardRef} data-slot="extraction-review-paper" className={exrDocCard} data-exr-doc="">
    <PaperHeader doc={doc} labels={labels} />
    <div className={exrPaper}>
      <div
        className={exrPaperScroll}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动区域需要支持键盘滚动。
        tabIndex={0}
        aria-label={labels.docTextAriaLabel(doc.title)}
      >
        <p className="m-0 truncate text-xs leading-4 font-medium text-foreground" title={doc.title}>
          {doc.title}
        </p>
        {doc.meta ? (
          <p
            className="m-0 mt-0.5 truncate text-[11px] leading-4 text-muted-foreground"
            title={doc.meta}
          >
            {doc.meta}
          </p>
        ) : null}
        <Highlights
          doc={doc}
          selectedId={selectedId}
          labels={labels}
          quoteRefs={quoteRefs}
          filledCount={filledCount}
        />
      </div>
    </div>
  </div>
);

function Highlights({
  doc,
  selectedId,
  labels,
  quoteRefs,
  filledCount,
}: Omit<PaperProps, "cardRef">) {
  const segments = useMemo(() => exrHighlight(doc.text, doc.fields), [doc.text, doc.fields]);
  return (
    <p className={exrPaperText}>
      {doc.text.length === 0 ? (
        <span className="text-muted-foreground">{labels.docTextEmpty}</span>
      ) : (
        segments.map((segment, index) => {
          if (segment.fieldId === undefined || segment.fieldIndex === undefined) {
            return <span key={index}>{segment.text}</span>;
          }
          const fieldId = segment.fieldId;
          const fieldIndex = segment.fieldIndex;
          const revealed = fieldIndex < filledCount;
          const hot = revealed && selectedId === fieldId;
          return (
            <mark
              key={index}
              ref={(node) => {
                if (node) quoteRefs.current.set(fieldId, node);
                else quoteRefs.current.delete(fieldId);
              }}
              className="exr-quote"
              data-tone={exrTone(fieldIndex)}
              data-on={revealed ? "" : undefined}
              data-hot={hot ? "" : undefined}
            >
              {segment.text}
            </mark>
          );
        })
      )}
    </p>
  );
}
const ExrModelMark = ({ id }: { id: string }) => (
  <span data-exr-mark className="inline-grid shrink-0 place-self-center" aria-hidden="true">
    {exrModelCells(id).map((cell, index) =>
      cell.on ? (
        <i
          key={index}
          data-tone={cell.tone}
          data-exr-on=""
          style={{ animationDelay: `${cell.delay}ms` }}
        />
      ) : (
        <i key={index} data-tone={cell.tone} />
      ),
    )}
  </span>
);

const ExrLogo = ({ logo, className }: { logo?: ReactNode; className: string }) => (
  <span className={className} aria-hidden="true">
    {logo ?? <FileText />}
  </span>
);
interface SourceMapProps {
  doc: ReviewDoc;
  model: ReviewModel;
  filledCount: number;
  selectedId: string | null;
  labels: ExtractionReviewLabels;
  onSelect: (fieldId: string) => void;
  registerRef: (fieldId: string, node: HTMLButtonElement | null) => void;
  outCardRef?: RefObject<HTMLDivElement | null>;
}

const ExrSourceMap = ({
  doc,
  model,
  filledCount,
  selectedId,
  labels,
  onSelect,
  registerRef,
  outCardRef,
}: SourceMapProps) => {
  const { stageRef, docRef, outRef, quoteRefs, fieldRefs, geometry } = useSourceGeometry(
    doc,
    outCardRef,
    filledCount,
  );
  return (
    <div ref={stageRef} className={exrStage} data-exr-stage="">
      <ExrPaper
        doc={doc}
        filledCount={filledCount}
        selectedId={selectedId}
        labels={labels}
        quoteRefs={quoteRefs}
        cardRef={docRef}
      />
      <ExrFieldsCard
        doc={doc}
        model={model}
        filledCount={filledCount}
        selectedId={selectedId}
        labels={labels}
        onSelect={onSelect}
        registerRef={registerRef}
        fieldRefs={fieldRefs}
        cardRef={outRef}
      />
      <ExrWireLayer
        width={geometry.width}
        height={geometry.height}
        wires={geometry.wires}
        selectedId={selectedId}
        docId={doc.id}
      />
    </div>
  );
};

function useSourceGeometry(
  doc: ReviewDoc,
  outCardRef: SourceMapProps["outCardRef"],
  filledCount: number,
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const internalOutRef = useRef<HTMLDivElement>(null);
  const outRef = outCardRef ?? internalOutRef;
  const quoteRefs = useRef(new Map<string, HTMLElement>());
  const fieldRefs = useRef(new Map<string, HTMLButtonElement>());
  const geometry = useExrWires({
    stageRef,
    docRef,
    outRef,
    quoteRefs,
    fieldRefs,
    fields: doc.fields,
    filledCount,
  });

  return { stageRef, docRef, outRef, quoteRefs, fieldRefs, geometry };
}
const ExrOriginTrail = ({
  doc,
  model,
  field,
  kind,
  labels,
}: {
  doc: ReviewDoc;
  model: ReviewModel;
  field: ReviewField;
  kind: ExrFieldKind;
  labels: ExtractionReviewLabels;
}) => {
  if (kind === "empty") {
    return (
      <>
        <p className={exrLabel}>{labels.whereItCameFrom}</p>
        <p className="m-0 mt-1.5 text-xs leading-[1.55] text-muted-foreground">
          {labels.emptyExplanation}
        </p>
      </>
    );
  }

  return (
    <>
      <p className={exrLabel}>{labels.whereItCameFrom}</p>
      <ol className={exrTrail}>
        {kind === "lookup" ? (
          <LookupTrail model={model} field={field} labels={labels} />
        ) : (
          <InputTrail doc={doc} field={field} labels={labels} />
        )}
      </ol>
    </>
  );
};

function LookupTrail({
  model,
  field,
  labels,
}: {
  model: ReviewModel;
  field: ReviewField;
  labels: ExtractionReviewLabels;
}) {
  return (
    <>
      <li className={exrTrailItem}>
        <span className={exrDot}>
          <ExrModelMark id={model.id} />
        </span>
        <span className={exrStep}>{labels.modelLookedUp(model.name)}</span>
      </li>
      {field.from?.call ? (
        <li className={exrTrailItem}>
          <span className={exrDot}>
            <Code2 aria-hidden="true" />
          </span>
          <code className={exrCall} dir="ltr" title={field.from.call}>
            {field.from.call}
          </code>
        </li>
      ) : null}
      {field.from ? (
        <li className={exrTrailItem}>
          <ExrLogo logo={field.from.logo} className={exrDot} />
          <span className={exrStep} title={field.from.record}>
            {field.from.record ? (
              labels.sourceReturned(field.from.source, field.from.record)
            ) : (
              <b className="font-medium text-foreground">{field.from.source}</b>
            )}
          </span>
        </li>
      ) : null}
    </>
  );
}

function InputTrail({
  field,
  doc,
  labels,
}: {
  field: ReviewField;
  doc: ReviewDoc;
  labels: ExtractionReviewLabels;
}) {
  const sourceName = exrSourceName(field, doc, labels.defaultSourceName);
  return (
    <>
      <li className={exrTrailItem}>
        <ExrLogo logo={doc.source?.logo} className={exrDot} />
        <span className={exrStep}>
          {sourceName} · {doc.title}
        </span>
      </li>
      <li className={exrTrailItem}>
        <span className={cn(exrDot, "font-serif text-[15px] leading-none")} aria-hidden="true">
          “
        </span>
        <q
          className="min-w-0 text-xs leading-4 break-words text-foreground [quotes:none]"
          title={field.quote}
        >
          {field.quote}
        </q>
      </li>
    </>
  );
}
interface ExrWire {
  id: string;
  tone: ExrTone;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface ExrWireGeometry {
  width: number;
  height: number;
  wires: ExrWire[];
}

const exrClamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const exrSameGeometry = (a: ExrWireGeometry, b: ExrWireGeometry) =>
  a.width === b.width &&
  a.height === b.height &&
  a.wires.length === b.wires.length &&
  a.wires.every((wire, index) => {
    const other = b.wires[index];
    return (
      other !== undefined &&
      wire.id === other.id &&
      wire.x1 === other.x1 &&
      wire.y1 === other.y1 &&
      wire.x2 === other.x2 &&
      wire.y2 === other.y2
    );
  });

interface WireRefs {
  stageRef: RefObject<HTMLDivElement | null>;
  docRef: RefObject<HTMLDivElement | null>;
  outRef: RefObject<HTMLDivElement | null>;
  quoteRefs: RefObject<Map<string, HTMLElement>>;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;

  fields: readonly ReviewField[];
  filledCount: number;
}
function stageCoordinates(stage: HTMLElement) {
  const stageRect = stage.getBoundingClientRect();
  const width = stage.offsetWidth || stageRect.width;
  const height = stage.offsetHeight || stageRect.height;
  const sx = stageRect.width / width || 1;
  const sy = stageRect.height / height || 1;
  const local = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return {
      left: (rect.left - stageRect.left) / sx,
      right: (rect.right - stageRect.left) / sx,
      top: (rect.top - stageRect.top) / sy,
      bottom: (rect.bottom - stageRect.top) / sy,
      cy: (rect.top + rect.height / 2 - stageRect.top) / sy,
      h: rect.height / sy,
    };
  };
  return { width, height, local };
}
function collectWires(stage: HTMLElement, refs: WireRefs): ExrWireGeometry {
  const { width, height, local } = stageCoordinates(stage);
  const { docRef, outRef, fields, filledCount, quoteRefs, fieldRefs } = refs;
  const docEl = docRef.current;
  const outEl = outRef.current;
  if (!docEl || !outEl) return { width, height, wires: [] };
  const docBox = local(docEl);
  const outBox = local(outEl);
  const x1 = docBox.right;
  const x2 = outBox.left;
  const wires: ExrWire[] = [];
  if (x2 > x1) {
    fields.forEach((field, index) => {
      if (index >= filledCount || exrFieldKind(field) !== "input") return;
      const quoteEl = quoteRefs.current.get(field.id);
      const fieldEl = fieldRefs.current.get(field.id);
      if (!quoteEl || !fieldEl) return;
      const quoteBox = local(quoteEl);
      const fieldBox = local(fieldEl);
      const y1 = exrClamp(
        quoteBox.top + Math.min(quoteBox.h / 2, 10),
        docBox.top + 8,
        docBox.bottom - 8,
      );
      const y2 = exrClamp(fieldBox.cy, outBox.top + 8, outBox.bottom - 8);
      const mid = (x1 + x2) / 2;
      wires.push({
        id: field.id,
        tone: exrTone(index),
        x1,
        y1,
        x2,
        y2,
        d: `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`,
      });
    });
  }
  return { width, height, wires };
}
function watchLayout(root: HTMLElement, targets: (HTMLElement | null)[], measure: () => void) {
  let alive = true;
  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
  observer?.observe(root);
  for (const el of targets) if (el) observer?.observe(el);
  void document.fonts?.ready.then(() => {
    if (alive) measure();
  });
  root.addEventListener("scroll", measure, true);
  window.addEventListener("resize", measure);
  measure();
  return () => {
    alive = false;
    observer?.disconnect();
    root.removeEventListener("scroll", measure, true);
    window.removeEventListener("resize", measure);
  };
}
function useExrWires({
  stageRef,
  docRef,
  outRef,
  fields,
  filledCount,
  quoteRefs,
  fieldRefs,
}: WireRefs) {
  const [geometry, setGeometry] = useState<ExrWireGeometry>({ width: 0, height: 0, wires: [] });
  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    return watchLayout(root, [docRef.current, outRef.current], () => {
      const next = collectWires(root, {
        stageRef,
        docRef,
        outRef,
        fields,
        filledCount,
        quoteRefs,
        fieldRefs,
      });
      setGeometry((prev) => (exrSameGeometry(prev, next) ? prev : next));
    });
  }, [stageRef, docRef, outRef, fields, filledCount, quoteRefs, fieldRefs]);
  return geometry;
}
const ExrWireLayer = ({
  width,
  height,
  wires,
  selectedId,
  docId,
}: {
  width: number;
  height: number;
  wires: readonly ExrWire[];
  selectedId: string | null;
  docId: string;
}) => (
  <svg
    className="pointer-events-none absolute inset-0 z-[2] overflow-visible @max-[639px]/exr:hidden"
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    aria-hidden="true"
  >
    {wires.map((wire) => {
      const hot = selectedId === wire.id;
      return (
        <g key={`${docId}-${wire.id}`} data-tone={wire.tone}>
          <path
            data-exr-wire=""
            data-draw=""
            data-hot={hot ? "" : undefined}
            pathLength={1}
            d={wire.d}
          />
          <circle
            data-exr-port=""
            data-hot={hot ? "" : undefined}
            cx={wire.x1}
            cy={wire.y1}
            r={3}
          />
          <circle
            data-exr-port=""
            data-hot={hot ? "" : undefined}
            cx={wire.x2}
            cy={wire.y2}
            r={3}
          />
        </g>
      );
    })}
  </svg>
);
const EXR_FILL_MS = 380;
const subscribeMotion = () => () => {};

function DocTabs({
  docs,
  activeDocId,
  navLabel,
  selectDoc,
}: {
  docs: readonly ReviewDoc[];
  activeDocId: string;
  navLabel: string;
  selectDoc: (id: string) => void;
}) {
  const uid = useId();
  return (
    <nav
      data-slot="extraction-review-tabs"
      aria-label={`${navLabel} ${uid}`}
      id={uid}
      className={exrTabBar}
    >
      <ul className={exrTabList}>
        {docs.map((item) => {
          const current = item.id === activeDocId;
          return (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                className={cn(exrTab, current ? exrTabActive : exrTabIdle)}
                aria-current={current ? "true" : undefined}
                title={item.title}
                onClick={() => selectDoc(item.id)}
              >
                <ExrLogo logo={item.source?.logo} className={exrLogo} />
                <span className="min-w-0 truncate">{item.short ?? item.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function useRevealProgress(total: number) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [progress, update] = useState(0);
  useEffect(() => {
    if (reduced || !total) return;
    let count = 0;
    const timer = setInterval(() => {
      count++;
      update(count);
      if (count >= total) clearInterval(timer);
    }, EXR_FILL_MS);
    return () => clearInterval(timer);
  }, [total, reduced]);
  return reduced ? total : Math.min(progress, total);
}

function useFieldSelection({
  doc,
  controlledFieldId,
  defaultFieldId,
  onFieldChange,
}: {
  doc: ReviewDoc;
  controlledFieldId?: string | null;
  defaultFieldId?: string;
  onFieldChange?: (fieldId: string | null) => void;
}) {
  const fields = doc.fields;
  const filledCount = useRevealProgress(fields.length);
  const [pick, setPick] = useState<string | null | undefined>(defaultFieldId);
  const effectivePick = controlledFieldId !== undefined ? controlledFieldId : pick;
  const selectedFieldId =
    effectivePick === undefined
      ? (fields[Math.max(0, filledCount - 1)]?.id ?? null)
      : effectivePick;
  const index = fields.findIndex((f) => f.id === selectedFieldId);
  const selectField = (id: string) => {
    const next = selectedFieldId === id ? null : id;
    if (controlledFieldId === undefined) setPick(next);
    onFieldChange?.(next);
  };
  return {
    selectedFieldId,
    filledCount,
    selectedField: fields[index],
    selectedRevealed: index >= 0 && index < filledCount,
    selectField,
  };
}

function useMapRefs(doc: ReviewDoc, selectedId: string | null, filledCount: number) {
  const mainRef = useRef<HTMLDivElement>(null);
  const outCardRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const fieldButtonRefs = useRef(new Map<string, HTMLButtonElement>());

  const registerField = useCallback((fieldId: string, node: HTMLButtonElement | null) => {
    if (node) fieldButtonRefs.current.set(fieldId, node);
    else fieldButtonRefs.current.delete(fieldId);
  }, []);

  const linkGeometry = useExrLink({
    mainRef,
    outCardRef,
    detailRef,
    fieldRefs: fieldButtonRefs,
    selectedId,
    filledCount,
    fields: doc.fields,
  });

  return {
    mainRef,
    outCardRef,
    detailRef,
    registerField,
    linkGeometry,
    focusField: (id: string) => fieldButtonRefs.current.get(id)?.focus(),
  };
}

interface WorkspaceProps {
  doc: ReviewDoc;
  model: ReviewModel;
  controlledFieldId?: string | null;
  defaultFieldId?: string;
  onFieldChange?: (fieldId: string | null) => void;
  activeReasons: readonly ReviewReason[];
  labels: ExtractionReviewLabels;
  onCheckField?: (field: ReviewField, doc: ReviewDoc) => void;
  onSaveCase?: (failureCase: FailureCase, doc: ReviewDoc) => void;
}

function buildFailureCase(
  doc: ReviewDoc,
  field: ReviewField,
  payload: ExrSavePayload,
  seq: number,
  defaultSourceName: string,
): FailureCase {
  return {
    id: `exr-${doc.id}-${field.id}-${seq}`,
    field: field.label,
    source: exrSourceName(field, doc, defaultSourceName),
    wrong: field.value,
    ...payload,
    logo: exrFieldLogo(field, doc),
  };
}

function Workspace(props: WorkspaceProps) {
  const { doc, model, activeReasons, labels, onCheckField, onSaveCase } = props;
  const caseSeq = useRef(0);
  const sel = useFieldSelection(props);
  const { mainRef, outCardRef, detailRef, registerField, linkGeometry, focusField } = useMapRefs(
    doc,
    sel.selectedFieldId,
    sel.filledCount,
  );
  const handleSave = onSaveCase
    ? (field: ReviewField, payload: ExrSavePayload) => {
        onSaveCase(
          buildFailureCase(doc, field, payload, ++caseSeq.current, labels.defaultSourceName),
          doc,
        );
        focusField(field.id);
      }
    : undefined;

  return (
    <div ref={mainRef} data-slot="extraction-review-workspace" className={exrMain}>
      <div className="min-w-0">
        <ExrSourceMap
          doc={doc}
          model={model}
          filledCount={sel.filledCount}
          selectedId={sel.selectedFieldId}
          labels={labels}
          onSelect={sel.selectField}
          registerRef={registerField}
          outCardRef={outCardRef}
        />
      </div>
      <div className={exrSide}>
        <ExrDetail
          doc={doc}
          model={model}
          field={sel.selectedField}
          revealed={sel.selectedRevealed}
          reasons={activeReasons}
          labels={labels}
          onCheck={onCheckField ? (field) => onCheckField(field, doc) : undefined}
          onSave={handleSave}
          cardRef={detailRef}
        />
      </div>
      <ExrLinkLayer geometry={linkGeometry} docId={doc.id} />
    </div>
  );
}
const EMPTY_CASES: readonly FailureCase[] = [];

function nativeSectionProps<TSource>(props: ExtractionReviewProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    reasons: _reasons,
    activeDocId: _activeDocId,
    defaultDocId: _defaultDocId,
    onActiveDocIdChange: _onActiveDocIdChange,
    activeFieldId: _activeFieldId,
    defaultFieldId: _defaultFieldId,
    onActiveFieldIdChange: _onActiveFieldIdChange,
    onCheckField: _onCheckField,
    onSaveCase: _onSaveCase,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function ReviewHeader({ title }: { title: ReactNode }) {
  return (
    <header
      data-slot="extraction-review-header"
      className="flex items-center justify-between gap-2 px-1"
    >
      <h2 className="m-0 text-sm font-medium text-foreground">{title}</h2>
    </header>
  );
}

function useReviewState<TSource>(props: ExtractionReviewProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || data.docs.length === 0;
  const dataStatus = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_EXTRACTION_REVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const [innerDocId, setInnerDocId] = useState(props.defaultDocId);
  const activeKey = props.activeDocId ?? innerDocId;
  const doc = data ? (data.docs.find((d) => d.id === activeKey) ?? data.docs[0]) : undefined;
  const selectDoc = (id: string) => {
    if (props.activeDocId === undefined) setInnerDocId(id);
    props.onActiveDocIdChange?.(id);
  };
  return {
    data,
    doc,
    activeKey,
    dataStatus,
    labels,
    selectDoc,
    activeReasons: props.reasons?.length ? props.reasons : EXR_DEFAULT_REASONS,
    formatValue: props.formatValue ?? formatExtractionCount,
  };
}

function ReviewBody<TSource>({
  props,
  data,
  doc,
  activeKey,
  labels,
  activeReasons,
  formatValue,
  selectDoc,
}: {
  props: ExtractionReviewProps<TSource>;
  data: ExtractionReviewData;
  doc: ReviewDoc;
  activeKey: string | undefined;
  labels: ExtractionReviewLabels;
  activeReasons: typeof EXR_DEFAULT_REASONS;
  formatValue: (value: number) => string;
  selectDoc: (id: string) => void;
}) {
  return (
    <>
      <DocTabs
        docs={data.docs}
        activeDocId={doc.id}
        navLabel={labels.documentsNav}
        selectDoc={selectDoc}
      />
      <Workspace
        key={doc.id}
        doc={doc}
        model={data.model}
        controlledFieldId={props.activeFieldId}
        defaultFieldId={activeKey === props.defaultDocId ? props.defaultFieldId : undefined}
        onFieldChange={props.onActiveFieldIdChange}
        activeReasons={activeReasons}
        labels={labels}
        onCheckField={props.onCheckField}
        onSaveCase={props.onSaveCase}
      />
      <ExrCasesCard
        cases={data.cases ?? EMPTY_CASES}
        modelName={data.model.name}
        labels={labels}
        formatValue={formatValue}
      />
    </>
  );
}

export function ExtractionReview<TSource = ExtractionReviewData>(
  props: ExtractionReviewProps<TSource>,
) {
  const uid = useId();
  const state = useReviewState(props);
  const showHeader = props.title !== undefined || state.dataStatus !== "success";

  return (
    <MotionConfig reducedMotion="user">
      <section
        {...nativeSectionProps(props)}
        data-slot="extraction-review"
        data-status={state.dataStatus}
        aria-busy={state.dataStatus === "loading" || undefined}
        aria-label={props["aria-label"] ?? `${state.labels.title} ${uid}`}
        className={cn(exrRoot, props.className)}
      >
        <style>{exrCss}</style>
        {showHeader && <ReviewHeader title={props.title ?? state.labels.title} />}
        <DataState
          status={state.dataStatus}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={state.labels}
          skeletonRows={4}
          className={cn(exrCard, "p-6")}
        >
          {state.data && state.doc && (
            <ReviewBody
              props={props}
              data={state.data}
              doc={state.doc}
              activeKey={state.activeKey}
              labels={state.labels}
              activeReasons={state.activeReasons}
              formatValue={state.formatValue}
              selectDoc={state.selectDoc}
            />
          )}
        </DataState>
      </section>
    </MotionConfig>
  );
}
