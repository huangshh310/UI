// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DecisionInbox：白卡列表承载一组等待快速拍板的决策。
 * 每项给出两个快捷答案；回答后被选答案原地变为绿色确认，其余内容淡出，
 * 约一秒后整行折叠收起、计数递减，全部答完进入空态。确认期间可撤回。
 * 决策数据由使用者经 data 提供（可经 adapter 转换），作答经 onDecide / onCustomAnswer / onUndo 回传，
 * 回答集合可受控（answers / onAnswersChange），并内置加载 / 空 / 错误状态。
 */

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, CornerDownLeft, TriangleAlert, Undo2 } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const decisionInboxVariants = cva("w-full font-sans text-foreground");

/** 确认态停留时长：期间可撤回，之后整行折叠收起 */
export const DECISION_CONFIRM_MS = 900;
/** 折叠动画时长，与下方 transition 的 duration 对齐 */
export const DECISION_COLLAPSE_MS = 480;

export const DECISION_OPTION_TONE_CLASS: Record<DecisionInboxOptionTone, string> = {
  primary:
    "border-transparent bg-foreground text-background hover:bg-foreground/85 dark:bg-foreground dark:text-background",
  neutral:
    "border-border/85 bg-card text-foreground hover:bg-accent/70 dark:border-white/12 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]",
  destructive:
    "border-destructive/25 bg-destructive/8 text-destructive hover:bg-destructive/14 dark:border-destructive/35 dark:bg-destructive/12",
};

export const DECISION_INBOX_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 选项的强调级别 */
export type DecisionInboxOptionTone = "primary" | "neutral" | "destructive";

/** 单个快捷答案 */
export interface DecisionInboxOption {
  /** 稳定标识，会随 onDecide 回传 */
  id: string;
  /** 按钮文案 */
  label: string;
  /** 可选的补充说明 */
  description?: string;
  /** 强调级别，默认 neutral */
  tone?: DecisionInboxOptionTone;
}

/** 一条待决策事项 */
export interface DecisionInboxItem {
  /** 稳定标识 */
  id: string;
  /** 需要回答的问题 */
  question: string;
  /** 提问来源，例如「财务助手」；与 ago 一起拼成元信息行 */
  agent?: string;
  /** 相对时间，例如「2 分钟前」 */
  ago?: string;
  /** 背景上下文（拼在元信息行末尾） */
  context?: string;
  /** 自定义元信息节点，优先于 agent/ago/context 渲染 */
  meta?: ReactNode;
  /** 快捷答案，建议 2 个；超过 2 个时自动换行 */
  options: DecisionInboxOption[];
  /** 是否提供「自定义回答…」入口（还需提供 onCustomAnswer） */
  allowCustom?: boolean;
}

/** 一行的回答阶段：确认中（可撤回）→ 折叠中 → 已完成（从列表移除） */
export type DecisionInboxPhase = "confirming" | "collapsing" | "done";

/** 一条已作出的回答 */
export interface DecisionInboxAnswer {
  /** 选项 ID；自定义回答为 "custom" */
  optionId: string;
  /** 确认态展示的答案文案 */
  label: string;
  phase: DecisionInboxPhase;
}

/** 以决策 ID 为键的回答集合 */
export interface DecisionInboxAnswers {
  [decisionId: string]: DecisionInboxAnswer;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionInboxLabels extends DataStateLabels {
  /** 面板默认可访问名称 */
  title: string;
  /** 计数行：仍在等待的数量 */
  waiting: (count: number) => string;
  /** 计数行：没有等待项 */
  none: string;
  /** 空态说明 */
  emptyHint: string;
  /** 读屏播报：已选择某答案 */
  selected: (label: string) => string;
  undo: string;
  customEntry: string;
  customInput: string;
  customPlaceholder: string;
  customSubmit: string;
  customCancel: string;
  /** 自定义回答在确认态展示的文案 */
  customAnswer: (text: string) => string;
}

export interface DecisionInboxBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  /** 面板可访问名称，默认取 labels.title；不提供可视化标题 */
  title?: string;
  /** 计数行旁的说明 */
  description?: string;
  /** 受控的回答集合；传入 {} 可重置全部回答 */
  answers?: DecisionInboxAnswers;
  /** 非受控的初始回答集合 */
  defaultAnswers?: DecisionInboxAnswers;
  /** 回答集合变化（作答、阶段推进、撤回）时触发 */
  onAnswersChange?: (answers: DecisionInboxAnswers) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionInboxLabels>;
  /** 选择快捷答案时触发；未提供时不渲染答案按钮 */
  onDecide?: (decisionId: string, optionId: string) => void;
  /** 撤回选择时触发；未提供时确认态不渲染撤回按钮 */
  onUndo?: (decisionId: string) => void;
  /** 提交自定义回答时触发；未提供时不渲染自定义回答入口 */
  onCustomAnswer?: (decisionId: string, text: string) => void;
}

export type DecisionInboxProps<TSource = DecisionInboxItem[]> = DecisionInboxBaseProps &
  DataSourceProps<DecisionInboxItem[], TSource>;
type ChooseHandler = (
  decisionId: string,
  optionId: string,
  label: string,
  customText?: string,
) => void;

const FormInput = ({
  inputId,
  text,
  labels,
  onChange,
}: {
  inputId: string;
  text: string;
  labels: DecisionInboxLabels;
  onChange: (value: string) => void;
}) => (
  <input
    id={inputId}
    // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户显式展开输入框，焦点应直接进入
    autoFocus
    value={text}
    onChange={(event) => onChange(event.target.value)}
    placeholder={labels.customPlaceholder}
    aria-label={labels.customInput}
    className={cn(
      "h-8 w-44 rounded-lg border border-solid border-transparent bg-card shadow-xs px-2.5 text-xs text-foreground placeholder:text-muted-foreground/70 dark:border-white/12 dark:bg-white/[0.03]",
      DECISION_INBOX_FOCUS_RING,
    )}
  />
);

const CustomAnswerForm = ({
  inputId,
  labels,
  onSubmit,
  onCancel,
}: {
  inputId: string;
  labels: DecisionInboxLabels;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) => {
  const [text, setText] = useState("");
  return (
    <form
      data-slot="decision-inbox-custom-form"
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim().length > 0) onSubmit(text.trim());
      }}
    >
      <FormInput inputId={inputId} text={text} labels={labels} onChange={setText} />
      <button
        type="submit"
        disabled={text.trim().length === 0}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-foreground px-3 text-xs font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-40",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        <CornerDownLeft aria-hidden="true" className="size-3" />
        {labels.customSubmit}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        {labels.customCancel}
      </button>
    </form>
  );
};

const CustomEntry = ({
  decision,
  inputId,
  labels,
  customOpen,
  onCustomOpen,
  onChoose,
}: {
  decision: DecisionInboxItem;
  inputId: string;
  labels: DecisionInboxLabels;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
  onChoose: ChooseHandler;
}) => {
  if (!decision.allowCustom) return null;
  if (customOpen) {
    return (
      <CustomAnswerForm
        inputId={inputId}
        labels={labels}
        onSubmit={(text) => onChoose(decision.id, "custom", labels.customAnswer(text), text)}
        onCancel={() => onCustomOpen(false)}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => onCustomOpen(true)}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-xs font-medium text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition-colors hover:text-foreground",
        DECISION_INBOX_FOCUS_RING,
      )}
    >
      {labels.customEntry}
    </button>
  );
};
export const DEFAULT_DECISION_INBOX_LABELS: DecisionInboxLabels = {
  loading: "加载中",
  empty: "全部处理完",
  error: "加载失败",
  retry: "重试",
  title: "待你决定",
  waiting: (count) => `${count} 条等待你的输入`,
  none: "没有待处理的决策",
  emptyHint: "新的决策会出现在这里。",
  selected: (label) => `已选择：${label}`,
  undo: "撤回",
  customEntry: "自定义回答…",
  customInput: "自定义回答",
  customPlaceholder: "输入你的回答…",
  customSubmit: "确定",
  customCancel: "取消",
  customAnswer: (text) => `自定义：${text}`,
};
/** 行内可用的业务动作：未提供对应回调的动作不渲染入口 */
interface RowActions {
  onChoose?: ChooseHandler;
  onCustom?: ChooseHandler;
  onUndo?: (decisionId: string) => void;
}

const OptionButton = ({
  option,
  onChoose,
}: {
  option: DecisionInboxOption;
  onChoose: () => void;
}) => (
  <button
    type="button"
    onClick={onChoose}
    className={cn(
      "inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-solid px-3 text-xs font-medium transition-colors",
      DECISION_OPTION_TONE_CLASS[option.tone ?? "neutral"],
      DECISION_INBOX_FOCUS_RING,
    )}
  >
    {option.label}
  </button>
);

const MetaLine = ({ decision }: { decision: DecisionInboxItem }) => {
  if (decision.meta) return <>{decision.meta}</>;
  const parts = [decision.agent, decision.ago, decision.context].filter(Boolean);
  return <>{parts.join(" · ")}</>;
};

const ConfirmingView = ({
  answer,
  undoLabel,
  onUndo,
}: {
  answer: DecisionInboxAnswer;
  undoLabel: string;
  onUndo?: () => void;
}) => (
  <div className="flex items-center justify-between gap-3 py-1">
    <p className="m-0 flex min-w-0 items-center gap-2 text-[13px] font-medium text-success">
      <span
        aria-hidden="true"
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success"
      >
        <Check className="size-3" />
      </span>
      <span className="truncate">✓ {answer.label}</span>
    </p>
    {onUndo && (
      <button
        type="button"
        onClick={onUndo}
        className={cn(
          "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        <Undo2 aria-hidden="true" className="size-3" />
        {undoLabel}
      </button>
    )}
  </div>
);

const OpenActions = ({
  decision,
  labelId,
  inputId,
  labels,
  actions,
  customOpen,
  onCustomOpen,
}: {
  decision: DecisionInboxItem;
  labelId: string;
  inputId: string;
  labels: DecisionInboxLabels;
  actions: RowActions;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
}) => {
  if (!actions.onChoose && !actions.onCustom) return null;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 选项组以决策问题作为可访问名称；fieldset 会引入错误的表单提交语义
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap items-center gap-2"
    >
      {actions.onChoose &&
        decision.options.map((option) => (
          <OptionButton
            key={option.id}
            option={option}
            onChoose={() => actions.onChoose?.(decision.id, option.id, option.label)}
          />
        ))}
      {actions.onCustom && (
        <CustomEntry
          decision={decision}
          inputId={inputId}
          labels={labels}
          customOpen={customOpen}
          onCustomOpen={onCustomOpen}
          onChoose={actions.onCustom}
        />
      )}
    </div>
  );
};

const OpenView = (props: {
  decision: DecisionInboxItem;
  labelId: string;
  inputId: string;
  labels: DecisionInboxLabels;
  actions: RowActions;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
}) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-col gap-1">
      <h3 id={props.labelId} className="m-0 text-[13px] font-semibold leading-snug text-foreground">
        {props.decision.question}
      </h3>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">
        <MetaLine decision={props.decision} />
      </p>
    </div>
    <OpenActions {...props} />
  </div>
);

const resolveRowPhase = (answer?: DecisionInboxAnswer) => {
  const phase = answer?.phase ?? "open";
  const collapsing = phase === "collapsing" || phase === "done";
  const confirming = answer !== undefined && !collapsing;
  return { phase, collapsing, confirming };
};

const DecisionRow = ({
  decision,
  answer,
  labels,
  actions,
}: {
  decision: DecisionInboxItem;
  answer?: DecisionInboxAnswer;
  labels: DecisionInboxLabels;
  actions: RowActions;
}) => {
  const labelId = useId();
  const inputId = useId();
  const [customOpen, setCustomOpen] = useState(false);
  const { phase, collapsing, confirming } = resolveRowPhase(answer);
  const handleUndo = actions.onUndo ? () => actions.onUndo?.(decision.id) : undefined;

  return (
    <div
      data-slot="decision-inbox-item"
      data-state={phase}
      className={cn(
        "grid border-b border-solid border-border/70 transition-[grid-template-rows] duration-480 ease-in-out last:border-b-0 motion-reduce:transition-none dark:border-white/8",
        confirming && "border-transparent",
      )}
      style={{ gridTemplateRows: collapsing ? "0fr" : "1fr" }}
    >
      <div className="min-h-0 overflow-hidden" inert={collapsing} aria-hidden={collapsing}>
        <article
          aria-labelledby={labelId}
          data-slot="decision-inbox-question"
          className="px-4 py-3.5"
        >
          {confirming && answer ? (
            <ConfirmingView answer={answer} undoLabel={labels.undo} onUndo={handleUndo} />
          ) : (
            <OpenView
              decision={decision}
              labelId={labelId}
              inputId={inputId}
              labels={labels}
              actions={actions}
              customOpen={customOpen}
              onCustomOpen={setCustomOpen}
            />
          )}
        </article>
      </div>
    </div>
  );
};

const InboxEmpty = ({ labels }: { labels: DecisionInboxLabels }) => (
  <div data-slot="decision-inbox-empty" className="flex flex-col items-center gap-1.5 text-center">
    <span
      aria-hidden="true"
      className="inline-flex size-8 items-center justify-center rounded-full bg-success/12 text-success"
    >
      <Check className="size-4" />
    </span>
    <p className="m-0 text-xs font-medium text-foreground">{labels.empty}</p>
    <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyHint}</p>
  </div>
);
type Update = (prev: DecisionInboxAnswers) => DecisionInboxAnswers;

const EMPTY_ANSWERS: DecisionInboxAnswers = {};

const advance =
  (decisionId: string, from: DecisionInboxPhase, to: DecisionInboxPhase): Update =>
  (prev) => {
    const entry = prev[decisionId];
    if (!entry || entry.phase !== from) return prev;
    return { ...prev, [decisionId]: { ...entry, phase: to } };
  };

const useTimerCleanup = (timersRef: RefObject<Map<string, number[]>>) => {
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const ids of timers.values()) {
        for (const id of ids) window.clearTimeout(id);
      }
      timers.clear();
    };
  }, [timersRef]);
};

/** 受控 / 非受控的回答集合；定时器回调经 latest 引用读取最新值，避免闭包读到旧集合 */
const useAnswersStore = ({
  answers,
  defaultAnswers,
  onAnswersChange,
}: Pick<DecisionInboxBaseProps, "answers" | "defaultAnswers" | "onAnswersChange">) => {
  const [inner, setInner] = useState(defaultAnswers ?? EMPTY_ANSWERS);
  const current = answers ?? inner;
  const latest = useRef(current);
  useEffect(() => {
    latest.current = current;
  }, [current]);
  const commit = (update: Update) => {
    const next = update(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    if (answers === undefined) setInner(next);
    onAnswersChange?.(next);
  };
  return { current, commit };
};

const useDecisionAnswers = (
  props: Pick<
    DecisionInboxBaseProps,
    "answers" | "defaultAnswers" | "onAnswersChange" | "onDecide" | "onUndo" | "onCustomAnswer"
  >,
) => {
  const { current, commit } = useAnswersStore(props);
  const timersRef = useRef<Map<string, number[]>>(new Map());
  useTimerCleanup(timersRef);

  const schedule = (decisionId: string) => {
    const ids = [
      window.setTimeout(
        () => commit(advance(decisionId, "confirming", "collapsing")),
        DECISION_CONFIRM_MS,
      ),
      window.setTimeout(
        () => commit(advance(decisionId, "collapsing", "done")),
        DECISION_CONFIRM_MS + DECISION_COLLAPSE_MS,
      ),
    ];
    timersRef.current.set(decisionId, ids);
  };

  const choose = (decisionId: string, optionId: string, label: string, customText?: string) => {
    commit((prev) => ({ ...prev, [decisionId]: { optionId, label, phase: "confirming" } }));
    if (customText === undefined) props.onDecide?.(decisionId, optionId);
    else props.onCustomAnswer?.(decisionId, customText);
    schedule(decisionId);
  };

  const undo = (decisionId: string) => {
    for (const id of timersRef.current.get(decisionId) ?? []) window.clearTimeout(id);
    timersRef.current.delete(decisionId);
    commit((prev) => {
      const next = { ...prev };
      delete next[decisionId];
      return next;
    });
    props.onUndo?.(decisionId);
  };

  return { answers: current, choose, undo };
};
const PixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3 motion-safe:animate-pulse", className)}
  >
    <path
      fill="currentColor"
      d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0Z"
      fillRule="evenodd"
    />
  </svg>
);

const EMPTY_ITEMS: DecisionInboxItem[] = [];

const CountRow = ({
  waiting,
  description,
  labels,
}: {
  waiting: number;
  description?: string;
  labels: DecisionInboxLabels;
}) => (
  <header
    data-slot="decision-inbox-header"
    className="flex items-center gap-2 border-b border-solid border-border/70 px-4 py-2.5 dark:border-white/8"
  >
    <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
    <h2 className="m-0 text-xs font-medium text-foreground tabular-nums">
      {waiting > 0 ? labels.waiting(waiting) : labels.none}
    </h2>
    {description && <p className="m-0 truncate text-[11px] text-muted-foreground">{description}</p>}
    <span className="ml-auto inline-flex shrink-0 items-center">
      <PixelSparkle className="text-info" />
    </span>
  </header>
);

const DecisionList = ({
  decisions,
  answers,
  labels,
  actions,
}: {
  decisions: DecisionInboxItem[];
  answers: DecisionInboxAnswers;
  labels: DecisionInboxLabels;
  actions: RowActions;
}) => (
  <div data-slot="decision-inbox-list">
    {decisions.map((decision) => {
      const answer = answers[decision.id];
      if (answer?.phase === "done") return null;
      return (
        <DecisionRow
          key={decision.id}
          decision={decision}
          answer={answer}
          labels={labels}
          actions={actions}
        />
      );
    })}
  </div>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: DecisionInboxProps<TSource>) {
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
    description: _description,
    answers: _answers,
    defaultAnswers: _defaultAnswers,
    onAnswersChange: _onAnswersChange,
    labels: _labels,
    onDecide: _onDecide,
    onUndo: _onUndo,
    onCustomAnswer: _onCustomAnswer,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 绑定读屏播报的行内动作；未提供业务回调的动作不渲染入口 */
function useRowActions<TSource>(props: DecisionInboxProps<TSource>, labels: DecisionInboxLabels) {
  const { answers, choose, undo } = useDecisionAnswers(props);
  const [announcement, setAnnouncement] = useState("");
  const chooseAndAnnounce: ChooseHandler = (decisionId, optionId, label, customText) => {
    setAnnouncement(labels.selected(label));
    choose(decisionId, optionId, label, customText);
  };
  const actions: RowActions = {
    onChoose: props.onDecide && chooseAndAnnounce,
    onCustom: props.onCustomAnswer && chooseAndAnnounce,
    onUndo: props.onUndo && undo,
  };
  return { answers, actions, announcement };
}

export function DecisionInbox<TSource = DecisionInboxItem[]>(props: DecisionInboxProps<TSource>) {
  const decisions = useAdaptedData(props) ?? EMPTY_ITEMS;
  const labels = useMemo(
    () => ({ ...DEFAULT_DECISION_INBOX_LABELS, ...props.labels }),
    [props.labels],
  );
  const { answers, actions, announcement } = useRowActions(props, labels);
  const waiting = decisions.filter((decision) => answers[decision.id] === undefined).length;
  const remaining = decisions.some((decision) => answers[decision.id]?.phase !== "done");
  const status = resolveDataStatus(props.status, !remaining);
  const landmarkId = useId();

  return (
    <section
      data-slot="decision-inbox"
      data-status={status}
      aria-label={`${props.title ?? labels.title} ${landmarkId}`}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionInboxVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <div className="overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm dark:border-white/10">
        <CountRow
          waiting={status === "success" ? waiting : 0}
          description={props.description}
          labels={labels}
        />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState ?? <InboxEmpty labels={labels} />}
          errorState={props.errorState}
          labels={labels}
          className="rounded-none"
        >
          <DecisionList decisions={decisions} answers={answers} labels={labels} actions={actions} />
        </DataState>
        <output className="sr-only">{announcement}</output>
      </div>
    </section>
  );
}
