// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DecisionInbox：白卡列表承载一组等待快速拍板的决策。
 * 每项给出两个快捷答案；回答后被选答案原地变为绿色确认，其余内容淡出，
 * 约一秒后整行折叠收起、计数递减，全部答完进入空态。确认期间可撤回。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, CornerDownLeft, TriangleAlert, Undo2 } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";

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
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 选项的强调级别 */
export type DecisionInboxOptionTone = "primary" | "neutral" | "destructive";

/** 单个快捷答案 */
export interface DecisionInboxOption {
  /** 稳定标识，会随 onDecide / onAnswer 回传 */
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
  /** 是否提供「自定义回答…」入口 */
  allowCustom?: boolean;
}

export interface DecisionInboxProps extends Omit<ComponentProps<"section">, "title"> {
  /** 决策事项 */
  decisions: DecisionInboxItem[];
  /** 面板可访问名称，默认「待你决定」；不提供可视化标题 */
  title?: string;
  /** 计数行旁的说明 */
  description?: string;
  /** 做出选择时触发 */
  onDecide?: (decisionId: string, optionId: string) => void;
  /** 做出选择时触发（onDecide 的别名；同时传入时两者都会触发） */
  onAnswer?: (decisionId: string, optionId: string) => void;
  /** 撤回选择时触发 */
  onUndo?: (decisionId: string) => void;
  /** 提交自定义回答时触发；未提供时回退为 onDecide(id, "custom") */
  onCustomAnswer?: (decisionId: string, text: string) => void;
}
type ChooseHandler = (
  decisionId: string,
  optionId: string,
  label: string,
  customText?: string,
) => void;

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

const FormInput = ({
  inputId,
  text,
  onChange,
}: {
  inputId: string;
  text: string;
  onChange: (value: string) => void;
}) => (
  <input
    id={inputId}
    // oxlint-disable-next-line jsx-a11y/no-autofocus -- 用户显式展开输入框，焦点应直接进入
    autoFocus
    value={text}
    onChange={(event) => onChange(event.target.value)}
    placeholder="输入你的回答…"
    aria-label="自定义回答"
    className={cn(
      "h-8 w-44 rounded-lg border border-solid border-input bg-card px-2.5 text-xs text-foreground placeholder:text-muted-foreground/70 dark:border-white/12 dark:bg-white/[0.03]",
      DECISION_INBOX_FOCUS_RING,
    )}
  />
);

const CustomAnswerForm = ({
  inputId,
  onSubmit,
  onCancel,
}: {
  inputId: string;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) => {
  const [text, setText] = useState("");
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim().length > 0) onSubmit(text.trim());
      }}
    >
      <FormInput inputId={inputId} text={text} onChange={setText} />
      <button
        type="submit"
        disabled={text.trim().length === 0}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-foreground px-3 text-xs font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-40",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        <CornerDownLeft aria-hidden="true" className="size-3" />
        确定
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          DECISION_INBOX_FOCUS_RING,
        )}
      >
        取消
      </button>
    </form>
  );
};

const MetaLine = ({ decision }: { decision: DecisionInboxItem }) => {
  if (decision.meta) return <>{decision.meta}</>;
  const parts = [decision.agent, decision.ago, decision.context].filter(Boolean);
  return <>{parts.join(" · ")}</>;
};

const ConfirmingView = ({
  answer,
  onUndo,
}: {
  answer: DecisionInboxAnswer;
  onUndo: () => void;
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
    <button
      type="button"
      onClick={onUndo}
      className={cn(
        "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        DECISION_INBOX_FOCUS_RING,
      )}
    >
      <Undo2 aria-hidden="true" className="size-3" />
      撤回
    </button>
  </div>
);

const CustomEntry = ({
  decision,
  inputId,
  customOpen,
  onCustomOpen,
  onChoose,
}: {
  decision: DecisionInboxItem;
  inputId: string;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
  onChoose: ChooseHandler;
}) => {
  if (!decision.allowCustom) return null;
  if (customOpen) {
    return (
      <CustomAnswerForm
        inputId={inputId}
        onSubmit={(text) => onChoose(decision.id, "custom", `自定义：${text}`, text)}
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
      自定义回答…
    </button>
  );
};

const OpenView = ({
  decision,
  labelId,
  inputId,
  customOpen,
  onCustomOpen,
  onChoose,
}: {
  decision: DecisionInboxItem;
  labelId: string;
  inputId: string;
  customOpen: boolean;
  onCustomOpen: (open: boolean) => void;
  onChoose: ChooseHandler;
}) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-col gap-1">
      <h3 id={labelId} className="m-0 text-[13px] font-semibold leading-snug text-foreground">
        {decision.question}
      </h3>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">
        <MetaLine decision={decision} />
      </p>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 选项组以决策问题作为可访问名称；fieldset 会引入错误的表单提交语义
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap items-center gap-2"
    >
      {decision.options.map((option) => (
        <OptionButton
          key={option.id}
          option={option}
          onChoose={() => onChoose(decision.id, option.id, option.label)}
        />
      ))}
      <CustomEntry
        decision={decision}
        inputId={inputId}
        customOpen={customOpen}
        onCustomOpen={onCustomOpen}
        onChoose={onChoose}
      />
    </div>
  </div>
);

const DecisionRow = ({
  decision,
  answer,
  onChoose,
  onUndo,
}: {
  decision: DecisionInboxItem;
  answer?: DecisionInboxAnswer;
  onChoose: ChooseHandler;
  onUndo: (decisionId: string) => void;
}) => {
  const labelId = useId();
  const inputId = useId();
  const [customOpen, setCustomOpen] = useState(false);
  const collapsing = answer?.phase === "collapsing" || answer?.phase === "done";
  const confirming = answer !== undefined && !collapsing;

  return (
    <div
      data-slot="decision-inbox-item"
      data-state={answer?.phase ?? "open"}
      className={cn(
        "grid border-b border-solid border-border/70 transition-[grid-template-rows] duration-480 ease-in-out last:border-b-0 motion-reduce:transition-none dark:border-white/8",
        confirming && "border-transparent",
      )}
      style={{ gridTemplateRows: collapsing ? "0fr" : "1fr" }}
    >
      <div className="min-h-0 overflow-hidden" inert={collapsing} aria-hidden={collapsing}>
        <article aria-labelledby={labelId} className="px-4 py-3.5">
          {confirming ? (
            <ConfirmingView answer={answer} onUndo={() => onUndo(decision.id)} />
          ) : (
            <OpenView
              decision={decision}
              labelId={labelId}
              inputId={inputId}
              customOpen={customOpen}
              onCustomOpen={setCustomOpen}
              onChoose={onChoose}
            />
          )}
        </article>
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="flex flex-col items-center gap-1.5 px-4 py-8 text-center">
    <span
      aria-hidden="true"
      className="inline-flex size-8 items-center justify-center rounded-full bg-success/12 text-success"
    >
      <Check className="size-4" />
    </span>
    <p className="m-0 text-xs font-medium text-foreground">全部处理完</p>
    <p className="m-0 text-[11px] text-muted-foreground">新的决策会出现在这里。</p>
  </div>
);
type RowPhase = "open" | "confirming" | "collapsing" | "done";

interface DecisionInboxAnswer {
  optionId: string;
  label: string;
  phase: RowPhase;
}

interface AnswersState {
  [decisionId: string]: DecisionInboxAnswer;
}

const patchEntryPhase = (prev: AnswersState, decisionId: string, phase: RowPhase): AnswersState => {
  const entry = prev[decisionId];
  if (!entry) return prev;
  return { ...prev, [decisionId]: { ...entry, phase } };
};

const useTimerCleanup = (timersRef: React.RefObject<Map<string, number[]>>) => {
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

const useDecisionAnswers = ({
  onDecide,
  onAnswer,
  onUndo,
  onCustomAnswer,
}: Pick<DecisionInboxProps, "onDecide" | "onAnswer" | "onUndo" | "onCustomAnswer">) => {
  const [answers, setAnswers] = useState<AnswersState>({});
  const timersRef = useRef<Map<string, number[]>>(new Map());
  useTimerCleanup(timersRef);

  const patchPhase = (decisionId: string, phase: RowPhase) => {
    setAnswers((prev) => patchEntryPhase(prev, decisionId, phase));
  };

  const markDone = (decisionId: string) => {
    setAnswers((prev) => {
      const entry = prev[decisionId];
      if (!entry || entry.phase !== "collapsing") return prev;
      return { ...prev, [decisionId]: { ...entry, phase: "done" as RowPhase } };
    });
  };

  const schedule = (decisionId: string) => {
    const ids = [
      window.setTimeout(() => patchPhase(decisionId, "collapsing"), DECISION_CONFIRM_MS),
      window.setTimeout(() => markDone(decisionId), DECISION_CONFIRM_MS + DECISION_COLLAPSE_MS),
    ];
    timersRef.current.set(decisionId, ids);
  };

  const notify = (decisionId: string, optionId: string, customText?: string) => {
    onDecide?.(decisionId, optionId);
    onAnswer?.(decisionId, optionId);
    if (optionId === "custom" && customText !== undefined) {
      onCustomAnswer?.(decisionId, customText);
    }
  };

  const choose = (decisionId: string, optionId: string, label: string, customText?: string) => {
    setAnswers((prev) => ({ ...prev, [decisionId]: { optionId, label, phase: "confirming" } }));
    notify(decisionId, optionId, customText);
    schedule(decisionId);
  };

  const undo = (decisionId: string) => {
    for (const id of timersRef.current.get(decisionId) ?? []) window.clearTimeout(id);
    timersRef.current.delete(decisionId);
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[decisionId];
      return next;
    });
    onUndo?.(decisionId);
  };

  return { answers, choose, undo };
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

const CountRow = ({ waiting, description }: { waiting: number; description?: string }) => (
  <header className="flex items-center gap-2 border-b border-solid border-border/70 px-4 py-2.5 dark:border-white/8">
    <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-amber-500" />
    <h2 className="m-0 text-xs font-medium text-foreground tabular-nums">
      {waiting > 0 ? `${waiting} 条等待你的输入` : "没有待处理的决策"}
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
  onChoose,
  onUndo,
}: {
  decisions: DecisionInboxItem[];
  answers: { [decisionId: string]: DecisionInboxAnswer };
  onChoose: ChooseHandler;
  onUndo: (decisionId: string) => void;
}) => (
  <>
    {decisions.map((decision) => {
      const answer = answers[decision.id];
      if (answer?.phase === "done") return null;
      return (
        <DecisionRow
          key={decision.id}
          decision={decision}
          answer={answer}
          onChoose={onChoose}
          onUndo={onUndo}
        />
      );
    })}
    {decisions.every((decision) => answers[decision.id]?.phase === "done") && <EmptyState />}
  </>
);

export const DecisionInbox = ({
  decisions,
  title = "待你决定",
  description,
  onDecide,
  onAnswer,
  onUndo,
  onCustomAnswer,
  className,
  ...props
}: DecisionInboxProps) => {
  const { answers, choose, undo } = useDecisionAnswers({
    onDecide,
    onAnswer,
    onUndo,
    onCustomAnswer,
  });
  const [announcement, setAnnouncement] = useState<ReactNode>("");

  const answeredCount = decisions.filter((decision) => answers[decision.id] !== undefined).length;
  const waiting = decisions.length - answeredCount;

  const chooseAndAnnounce = (
    decisionId: string,
    optionId: string,
    label: string,
    customText?: string,
  ) => {
    setAnnouncement(`已选择：${label}`);
    choose(decisionId, optionId, label, customText);
  };

  const landmarkId = useId();

  return (
    <section
      data-slot="decision-inbox"
      aria-label={`${title} ${landmarkId}`}
      className={cn(decisionInboxVariants(), className)}
      {...props}
    >
      <div className="overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm dark:border-white/10">
        <CountRow waiting={waiting} description={description} />
        <DecisionList
          decisions={decisions}
          answers={answers}
          onChoose={chooseAndAnnounce}
          onUndo={undo}
        />
        <output className="sr-only">{announcement}</output>
      </div>
    </section>
  );
};
