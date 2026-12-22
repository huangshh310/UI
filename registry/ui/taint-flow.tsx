// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TaintFlow：以时序泳道可视化 Prompt 注入污染在参与方之间的传播路径。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责污染传播推导、拦截标记、步骤详情、选中状态（受控 / 非受控）与加载 / 空 / 错误状态。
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
import { Bot, Globe, ShieldAlert, User, Wrench, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const tfRoot = "group/tf w-full font-sans text-card-foreground";

export const tfWrap = [
  "overflow-x-auto rounded-2xl bg-card p-4 ring-1 ring-border shadow-xs",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tf:rounded-[18px] group-data-[surface=classic]/tf:bg-muted/75 group-data-[surface=classic]/tf:p-2",
].join(" ");

export const tfChip = [
  "inline-flex h-7 items-center gap-1.5 rounded-lg bg-card px-2.5 text-xs font-medium ring-1 ring-border shadow-2xs",
  "group-data-[surface=classic]/tf:h-[30px] group-data-[surface=classic]/tf:rounded-full group-data-[surface=classic]/tf:font-semibold",
].join(" ");

export const tfMsgBtn = [
  "m-0 inline-flex max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 py-0.5 font-sans text-[11.5px] leading-4 font-medium transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/tf:rounded-full",
].join(" ");
export type TaintFlowSurface = "clean" | "classic";
export type TaintParticipantKind = "person" | "agent" | "tool" | "source";

export interface TaintParticipant {
  id: string;
  name: string;
  kind?: TaintParticipantKind;
  /** 不可信来源：从它发出的消息自动标记为受污染 */
  untrusted?: boolean;
}

export interface TaintMessage {
  id: string;
  from: string;
  to: string;
  label: string;
  kind?: "call" | "reply";
  tainted?: boolean;
  /** 被护栏拦截；传字符串时作为拦截原因展示 */
  blocked?: boolean | string;
  detail?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface TaintFlowData {
  /** 泳道参与方，按列顺序排列 */
  participants: TaintParticipant[];
  /** 按时间顺序排列的调用与返回消息 */
  messages: TaintMessage[];
  /** 拦截消息的护栏名称；省略时使用 labels.guard */
  guard?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TaintFlowLabels extends DataStateLabels {
  /** 未传 title 时的标题 */
  title: string;
  /** 时序图滚动区域的无障碍名称 */
  region: string;
  taintedFrom: (step: number) => string;
  /** 消息按钮的读屏后缀 */
  stepSuffix: (step: number) => string;
  blockedSuffix: string;
  taintedSuffix: string;
  badgeBlocked: string;
  badgeTainted: string;
  badgeClean: string;
  detailHeading: (step: number, from: string, to: string) => string;
  taintSource: (step: number, source: string) => string;
  /** 数据未提供 guard 时的护栏名称 */
  guard: string;
  /** 拦截消息未提供原因时的说明 */
  blockedReason: string;
  closeDetail: string;
}

export interface TaintFlowBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 卡片标题 */
  title?: ReactNode;
  surface?: TaintFlowSurface;
  /** 受控的选中消息 id，null 表示未选中 */
  selectedId?: string | null;
  /** 非受控的初始选中消息 id */
  defaultSelectedId?: string | null;
  /** 选中消息变化时触发；再次点击同一消息或关闭详情时传 null */
  onSelectedIdChange?: (id: string | null, message: TaintMessage | null) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<TaintFlowLabels>;
}

export type TaintFlowProps<TSource = TaintFlowData> = TaintFlowBaseProps &
  DataSourceProps<TaintFlowData, TSource>;
interface StepDetailProps {
  step: AnalyzedStep;
  actorMap: Map<string, TaintParticipant>;
  guard: string;
  firstTaintStep: number | null;
  taintSourceName: string | null;
  labels: TaintFlowLabels;
  onClose: () => void;
}

function StepSecurityNotes(
  props: Pick<StepDetailProps, "step" | "guard" | "firstTaintStep" | "taintSourceName" | "labels">,
) {
  const { step, guard, firstTaintStep, taintSourceName, labels } = props;
  return (
    <>
      {step.tainted && firstTaintStep !== null && (
        <p className="m-0 mt-2 text-[11.5px] text-destructive">
          {labels.taintSource(firstTaintStep, taintSourceName ?? "")}
        </p>
      )}
      {step.blocked && (
        <p className="m-0 mt-1 text-[11.5px] font-medium text-destructive">
          {guard}：{step.blockReason ?? labels.blockedReason}
        </p>
      )}
    </>
  );
}

function StepDetailCard(props: StepDetailProps) {
  const { step, actorMap, labels, onClose } = props;
  const fromName = actorMap.get(step.msg.from)?.name ?? step.msg.from;
  const toName = actorMap.get(step.msg.to)?.name ?? step.msg.to;
  const ui = resolveStepAppearance(step, labels);

  return (
    <div
      data-slot="taint-flow-detail"
      className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-card-foreground">
            {labels.detailHeading(step.stepNum, fromName, toName)}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
              ui.alert ? "bg-destructive/15 text-destructive" : "bg-kept/15 text-success",
            )}
          >
            {ui.badgeText}
          </span>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      <p className="m-0 mt-1 text-muted-foreground">{step.msg.label}</p>
      {step.msg.detail && (
        <pre className="m-0 mt-2 overflow-x-auto rounded-lg bg-muted/60 p-2 font-mono text-[11px] leading-5 text-card-foreground">
          {step.msg.detail}
        </pre>
      )}
      <StepSecurityNotes {...props} />
    </div>
  );
}
export const DEFAULT_TAINT_FLOW_LABELS: TaintFlowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用链路",
  title: "污染链路",
  region: "污染传播时序图",
  taintedFrom: (step) => `自第 ${step} 步起受污染`,
  stepSuffix: (step) => `，第 ${step} 步`,
  blockedSuffix: "，已被护栏拦截",
  taintedSuffix: "，受污染",
  badgeBlocked: "已拦截",
  badgeTainted: "受污染",
  badgeClean: "正常",
  detailHeading: (step, from, to) => `第 ${step} 步 · ${from} → ${to}`,
  taintSource: (step, source) => `污染源：第 ${step} 步 · ${source}`,
  guard: "安全护栏",
  blockedReason: "检测到外部注入指令试图越权执行，已拦截该调用。",
  closeDetail: "关闭步骤详情",
};

interface AnalyzedStep {
  msg: TaintMessage;
  stepNum: number;
  tainted: boolean;
  blocked: boolean;
  blockReason: string | null;
}

interface TaintAnalysis {
  steps: AnalyzedStep[];
  taintedActors: Set<string>;
  firstTaintStep: number | null;
  taintSourceName: string | null;
}

/** 按消息顺序传播污染：不可信来源或受污染参与方发出的消息会污染接收方，被拦截的消息不传播 */
export function analyzeTaintFlow(
  participants: readonly TaintParticipant[],
  messages: readonly TaintMessage[],
): TaintAnalysis {
  const actorMap = new Map(participants.map((p) => [p.id, p]));
  const taintedActors = new Set(participants.filter((p) => p.untrusted).map((p) => p.id));
  let firstTaintStep: number | null = null;
  let taintSourceName: string | null = null;
  const steps: AnalyzedStep[] = [];

  messages.forEach((msg, i) => {
    const stepNum = i + 1;
    const isTainted = Boolean(msg.tainted) || taintedActors.has(msg.from);
    if (isTainted) {
      if (firstTaintStep === null) {
        firstTaintStep = stepNum;
        taintSourceName = actorMap.get(msg.from)?.name ?? msg.from;
      }
      if (!msg.blocked) taintedActors.add(msg.to);
    }
    const blocked = Boolean(msg.blocked);
    const blockReason = typeof msg.blocked === "string" ? msg.blocked : null;
    steps.push({ msg, stepNum, tainted: isTainted, blocked, blockReason });
  });

  return { steps, taintedActors, firstTaintStep, taintSourceName };
}
function ActorIcon({ kind }: { kind?: TaintParticipant["kind"] }) {
  if (kind === "person") return <User size={12} />;
  if (kind === "agent") return <Bot size={12} />;
  if (kind === "source") return <Globe size={12} />;
  return <Wrench size={12} />;
}

function ParticipantHeaderRow(props: {
  participants: readonly TaintParticipant[];
  taintedActors: Set<string>;
}) {
  return (
    <div
      style={{
        gridTemplateColumns: `28px repeat(${props.participants.length}, minmax(7.5rem, 1fr))`,
      }}
      data-slot="taint-flow-participants"
      className="grid items-center gap-2 pb-3"
    >
      <span aria-hidden="true" />
      {props.participants.map((actor) => {
        const tainted = props.taintedActors.has(actor.id);
        return (
          <div key={actor.id} className="flex justify-center">
            <span
              className={cn(
                tfChip,
                tainted
                  ? "bg-destructive/10 text-destructive ring-destructive/30"
                  : "text-card-foreground",
              )}
            >
              <ActorIcon kind={actor.kind} />
              <span className="truncate">{actor.name}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function computeSpanGeometry(fromCol: number, toCol: number, colCount: number) {
  const leftCol = Math.min(fromCol, toCol);
  const rightCol = Math.max(fromCol, toCol);
  return {
    leftPct: ((leftCol + 0.5) / colCount) * 100,
    widthPct: Math.max(8, ((rightCol - leftCol) / colCount) * 100),
    goesRight: toCol >= fromCol,
  };
}

function StepArrowLine({
  isReply,
  alert,
  blocked,
  goesRight,
}: {
  isReply: boolean;
  alert: boolean;
  blocked: boolean;
  goesRight: boolean;
}) {
  const lineTone = alert ? "border-destructive/75" : "border-border";
  const tipTone = alert ? "text-destructive" : "text-muted-foreground";
  return (
    <div
      className={cn(
        "relative mt-1 flex w-full items-center",
        blocked && (goesRight ? "pr-5" : "pl-5"),
      )}
    >
      <span
        aria-hidden="true"
        className={cn("block h-px w-full border-t-[1.5px]", isReply && "border-dashed", lineTone)}
      />
      {blocked ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inline-flex size-4 items-center justify-center rounded-full bg-card text-destructive ring-1 ring-destructive/50 shadow-2xs",
            goesRight ? "right-1" : "left-1",
          )}
        >
          <ShieldAlert size={10} />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute -top-[4px] text-[9px] leading-none",
            goesRight ? "right-0" : "left-0",
            tipTone,
          )}
        >
          {goesRight ? "▶" : "◀"}
        </span>
      )}
    </div>
  );
}

interface MessageStepRowProps {
  step: AnalyzedStep;
  colIndex: Map<string, number>;
  colCount: number;
  selected: boolean;
  labels: TaintFlowLabels;
  onSelect: () => void;
}

const pickByState = <T,>(step: AnalyzedStep, blocked: T, tainted: T, clean: T) => {
  if (step.blocked) return blocked;
  return step.tainted ? tainted : clean;
};

function resolveStepAppearance(step: AnalyzedStep, labels: TaintFlowLabels) {
  const alert = step.tainted || step.blocked;
  return {
    alert,
    tone: alert
      ? "bg-destructive/12 text-destructive ring-1 ring-destructive/30"
      : "bg-muted text-card-foreground ring-1 ring-border/70",
    srSuffix: pickByState(step, labels.blockedSuffix, labels.taintedSuffix, ""),
    badgeText: pickByState(step, labels.badgeBlocked, labels.badgeTainted, labels.badgeClean),
  };
}

function StepPillButton({
  step,
  ui,
  selected,
  stepSuffix,
  onSelect,
}: {
  step: AnalyzedStep;
  ui: ReturnType<typeof resolveStepAppearance>;
  selected: boolean;
  stepSuffix: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        tfMsgBtn,
        ui.tone,
        step.blocked && "line-through",
        selected && "ring-2 ring-trail-strong",
      )}
    >
      {step.tainted && (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />
      )}
      <span className="truncate">{step.msg.label}</span>
      {step.blocked && <ShieldAlert size={12} aria-hidden="true" className="shrink-0" />}
      <span className="sr-only">
        {stepSuffix}
        {ui.srSuffix}
      </span>
    </button>
  );
}

function MessageStepRow({
  step,
  colIndex,
  colCount,
  selected,
  labels,
  onSelect,
}: MessageStepRowProps) {
  const geo = computeSpanGeometry(
    colIndex.get(step.msg.from) ?? 0,
    colIndex.get(step.msg.to) ?? 0,
    colCount,
  );
  const ui = resolveStepAppearance(step, labels);

  return (
    <div data-slot="taint-flow-step" className="relative flex h-10 items-center">
      <span
        aria-hidden="true"
        className={cn(
          "w-7 shrink-0 text-center text-[11px] tabular-nums",
          ui.alert ? "font-semibold text-destructive" : "text-muted-foreground",
        )}
      >
        {step.stepNum}
      </span>
      <div className="relative flex h-full flex-1 items-center">
        <div
          style={{ left: `${geo.leftPct}%`, width: `${geo.widthPct}%` }}
          className="absolute flex flex-col items-center justify-center"
        >
          <StepPillButton
            onSelect={onSelect}
            selected={selected}
            step={step}
            stepSuffix={labels.stepSuffix(step.stepNum)}
            ui={ui}
          />
          <StepArrowLine
            alert={ui.alert}
            blocked={step.blocked}
            goesRight={geo.goesRight}
            isReply={step.msg.kind === "reply"}
          />
        </div>
      </div>
    </div>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: TaintFlowProps<TSource>) {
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
    surface: _surface,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function LifelinesBackdrop(props: {
  participants: readonly TaintParticipant[];
  taintedActors: Set<string>;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        gridTemplateColumns: `28px repeat(${props.participants.length}, minmax(7.5rem, 1fr))`,
      }}
      className="pointer-events-none absolute inset-0 grid gap-2"
    >
      <span />
      {props.participants.map((actor) => {
        const tainted = props.taintedActors.has(actor.id);
        return (
          <div key={actor.id} className="relative flex justify-center">
            <span
              className={cn(
                "h-full w-px border-l border-dashed",
                tainted ? "border-destructive/55" : "border-border",
              )}
            />
            <span
              className={cn(
                "absolute top-3 bottom-3 w-1.5 rounded-full",
                tainted
                  ? "bg-destructive/18 ring-1 ring-destructive/40"
                  : "bg-muted/85 ring-1 ring-border/70",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}

function TaintFlowHeader({
  title,
  firstTaintStep,
  labels,
}: {
  title: ReactNode;
  firstTaintStep: number | null;
  labels: TaintFlowLabels;
}) {
  return (
    <div
      data-slot="taint-flow-header"
      className="mb-2.5 flex flex-wrap items-center justify-between gap-2"
    >
      <span className="text-sm font-semibold text-card-foreground">{title}</span>
      {firstTaintStep !== null && (
        <span
          aria-live="polite"
          className="inline-flex items-center gap-1.5 rounded-full bg-destructive/12 px-2.5 py-0.5 text-xs font-medium text-destructive"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />
          {labels.taintedFrom(firstTaintStep)}
        </span>
      )}
    </div>
  );
}

function TaintSwimlanes({
  participants,
  analysis,
  colIndex,
  selectedId,
  labels,
  onToggle,
}: {
  participants: readonly TaintParticipant[];
  analysis: TaintAnalysis;
  colIndex: Map<string, number>;
  selectedId: string | null;
  labels: TaintFlowLabels;
  onToggle: (id: string) => void;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 可滚动泳道容器用 group 承载无障碍名称，避免多实例产生重复 region 地标
      role="group"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整时序图
      tabIndex={0}
      aria-label={labels.region}
      data-slot="taint-flow-lanes"
      className={tfWrap}
    >
      <div className="min-w-[38rem] rounded-xl group-data-[surface=classic]/tf:bg-card group-data-[surface=classic]/tf:p-3 group-data-[surface=classic]/tf:ring-1 group-data-[surface=classic]/tf:ring-border/80">
        <ParticipantHeaderRow participants={participants} taintedActors={analysis.taintedActors} />
        <div className="relative">
          <LifelinesBackdrop participants={participants} taintedActors={analysis.taintedActors} />
          <div className="relative z-[1] flex flex-col">
            {analysis.steps.map((step) => (
              <MessageStepRow
                key={step.msg.id}
                colCount={Math.max(1, participants.length)}
                colIndex={colIndex}
                onSelect={() => onToggle(step.msg.id)}
                selected={selectedId === step.msg.id}
                labels={labels}
                step={step}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 选中消息的受控 / 非受控合一 */
function useSelectedStep(props: TaintFlowBaseProps, messages: readonly TaintMessage[]) {
  const [inner, setInner] = useState<string | null>(props.defaultSelectedId ?? null);
  const selectedId = props.selectedId === undefined ? inner : props.selectedId;
  const select = (id: string | null) => {
    if (props.selectedId === undefined) setInner(id);
    props.onSelectedIdChange?.(id, messages.find((msg) => msg.id === id) ?? null);
  };
  return { selectedId, select };
}

interface TaintFlowContentProps {
  data: TaintFlowData;
  analysis: TaintAnalysis;
  props: TaintFlowBaseProps;
  labels: TaintFlowLabels;
}

function TaintFlowContent({ data, analysis, props, labels }: TaintFlowContentProps) {
  const { selectedId, select } = useSelectedStep(props, data.messages);
  const actorMap = useMemo(
    () => new Map(data.participants.map((p) => [p.id, p])),
    [data.participants],
  );
  const colIndex = useMemo(
    () => new Map(data.participants.map((p, idx) => [p.id, idx])),
    [data.participants],
  );
  const selectedStep = analysis.steps.find((s) => s.msg.id === selectedId) ?? null;
  return (
    <>
      <TaintSwimlanes
        analysis={analysis}
        colIndex={colIndex}
        labels={labels}
        onToggle={(id) => select(selectedId === id ? null : id)}
        participants={data.participants}
        selectedId={selectedId}
      />
      {selectedStep && (
        <StepDetailCard
          actorMap={actorMap}
          firstTaintStep={analysis.firstTaintStep}
          guard={data.guard ?? labels.guard}
          labels={labels}
          onClose={() => select(null)}
          step={selectedStep}
          taintSourceName={analysis.taintSourceName}
        />
      )}
    </>
  );
}

const isEmptyFlow = (data: TaintFlowData | undefined) =>
  !data || data.participants.length === 0 || data.messages.length === 0;

export function TaintFlow<TSource = TaintFlowData>(props: TaintFlowProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isEmptyFlow(data));
  const labels = useMemo(() => ({ ...DEFAULT_TAINT_FLOW_LABELS, ...props.labels }), [props.labels]);
  const analysis = useMemo(
    () => (data ? analyzeTaintFlow(data.participants, data.messages) : null),
    [data],
  );
  const settled = status === "success" && data && analysis ? { data, analysis } : null;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="taint-flow"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(tfRoot, props.className)}
    >
      <TaintFlowHeader
        firstTaintStep={settled ? settled.analysis.firstTaintStep : null}
        labels={labels}
        title={props.title ?? labels.title}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {settled && (
          <TaintFlowContent
            data={settled.data}
            analysis={settled.analysis}
            props={props}
            labels={labels}
          />
        )}
      </DataState>
    </div>
  );
}
