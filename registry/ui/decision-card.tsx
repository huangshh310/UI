// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DecisionCard：聊天输入框上方的待决策卡片。问题列表由使用者经 data 提供（可经 adapter 转换），
 * 组件负责分页、折叠、作答交互与加载 / 空 / 错误状态；作答经 onDecide 回传，未提供时只读展示。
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
import { ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const decisionCardVariants =
  "@container/decision box-border w-full min-w-0 rounded-xl bg-card font-sans text-[13px] leading-[18px] text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const cardAction =
  "m-0 inline-flex min-h-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-1 font-sans text-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-10 pointer-coarse:min-w-10";
export const optionClass =
  "group/choice relative flex min-h-9 min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-left outline-none hover:bg-muted focus-visible:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11";
export const digitClass =
  "inline-flex size-[22px] shrink-0 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground tabular-nums group-hover/choice:bg-card group-focus-visible/choice:bg-card";
export const cardMotion = `@keyframes decision-reveal {from {background:var(--ui-muted,var(--muted))} to {background:var(--ui-card,var(--card))}}
@media(prefers-reduced-motion:no-preference){[data-slot=decision-card] [data-revealed]{animation:decision-reveal var(--ui-duration-slow) ease-out}}`;
export interface DecisionOption {
  id: string;
  title: string;
  summary?: string;
  recommended?: boolean;
  preview?: ReactNode;
  blocks?: readonly (readonly number[])[];
}

/** 一条待用户决定的问题 */
export interface DecisionCardItem {
  id: string;
  question: string;
  task?: string;
  kind?: "decision" | "pick" | "approval";
  options?: readonly DecisionOption[];
  facts?: readonly { label: string; value: ReactNode }[];
}

export type DecisionAnswer = { option: string } | { text: string } | "approve" | "decline";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionCardLabels extends DataStateLabels {
  needsYou: string;
  later: string;
  show: string;
  recommended: string;
  approve: string;
  decline: string;
  own: string;
  send: string;
  previous: string;
  next: string;
  waiting: (count: number) => string;
  of: (index: number, count: number) => string;
}

export interface DecisionCardBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 作答回调；未提供时选项、审批与自定义回答只读不可提交 */
  onDecide?: (id: string, answer: DecisionAnswer) => void;
  /** 用户点击 Later / 按 Escape 折叠卡片时回传当前问题 ID */
  onLater?: (id: string) => void;
  /** 受控的折叠状态 */
  folded?: boolean;
  /** 非受控的初始折叠状态 */
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  /** 受控的当前问题 ID */
  activeId?: string;
  /** 非受控的初始问题 ID */
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  /** 受控的已作答问题 ID；已作答的问题不再展示 */
  answered?: readonly string[];
  /** 非受控的初始已作答 ID */
  defaultAnswered?: readonly string[];
  onAnsweredChange?: (ids: readonly string[]) => void;
  /** 改变数值时展开卡片并聚焦当前选项 */
  reveal?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionCardLabels>;
}

export type DecisionCardProps<TSource = DecisionCardItem[]> = DecisionCardBaseProps &
  DataSourceProps<DecisionCardItem[], TSource>;
interface ChoiceProps {
  decision: DecisionCardItem;
  labels: DecisionCardLabels;
  draft: string;
  update: (text: string) => void;
  answer: (choice: DecisionAnswer, name: string) => void;
}

function Preview({ option }: { option: DecisionOption }) {
  return (
    <div
      aria-hidden
      className="flex aspect-[3/2] w-16 shrink-0 items-center justify-center rounded-md bg-muted/50 p-1.5 @min-[420px]/decision:w-full @min-[420px]/decision:p-2"
    >
      {option.preview ?? (
        <div className="relative size-full overflow-hidden rounded-md bg-card shadow-sm">
          {option.blocks?.map(([x, y, w, h, opacity], index) => (
            <span
              key={index}
              className="absolute rounded-sm bg-foreground"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${w}%`,
                height: `${h}%`,
                opacity: opacity ?? 0.15,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OptionContents({
  option,
  number,
  tile,
  labels,
}: {
  option: DecisionOption;
  number: number;
  tile: boolean;
  labels: DecisionCardLabels;
}) {
  return (
    <>
      {tile && <Preview option={option} />}
      <div className="flex min-w-0 flex-1 items-center gap-2 self-stretch">
        <span aria-hidden className={digitClass}>
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 font-medium break-words">{option.title}</div>
          {option.summary && (
            <div className="truncate text-xs leading-[18px] text-muted-foreground">
              {option.summary}
            </div>
          )}
        </div>
        {option.recommended && (
          <span
            className={cn(
              "max-w-[38%] truncate rounded-sm bg-muted px-1.5 py-0.5 text-[11px] leading-[15px] text-muted-foreground group-hover/choice:bg-card",
              tile &&
                "@min-[420px]/decision:absolute @min-[420px]/decision:top-2 @min-[420px]/decision:right-2 @min-[420px]/decision:max-w-[90%] @min-[420px]/decision:bg-card",
            )}
          >
            {labels.recommended}
          </span>
        )}
      </div>
    </>
  );
}

function OwnAnswer({
  decision,
  draft,
  update,
  answer,
  labels,
  number,
}: ChoiceProps & { number: number }) {
  const text = draft.trim();
  function submit() {
    if (text) answer({ text }, text);
  }
  return (
    <div className="mt-1 flex min-h-9 items-center gap-2 rounded-md px-1.5 focus-within:ring-1 focus-within:ring-input pointer-coarse:min-h-11">
      <span aria-hidden className={digitClass}>
        {number}
      </span>
      <input
        type="text"
        aria-label={`${labels.own}: ${decision.question}`}
        aria-keyshortcuts={String(number)}
        placeholder={`${labels.own}…`}
        value={draft}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          submit();
        }}
        className="m-0 min-h-8 w-full min-w-0 appearance-none border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none placeholder:text-muted-foreground"
      />
      <button
        type="button"
        className={cn(
          cardAction,
          "size-7 bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:invisible",
        )}
        aria-label={labels.send}
        onClick={submit}
        disabled={!text}
      >
        <ArrowUp size={16} aria-hidden />
      </button>
    </div>
  );
}

function moveChoice(e: KeyboardEvent<HTMLDivElement>, index: number, count: number) {
  const field = e.target instanceof HTMLInputElement ? e.target : null;
  if (field && (e.key !== "ArrowUp" || field.value)) return;
  const rows = e.currentTarget.querySelectorAll<HTMLElement>('[role="option"], input');
  const position = field ? count : index;
  const targets: Record<string, number> = {
    ArrowUp: position - 1,
    ArrowLeft: position - 1,
    ArrowRight: position + 1,
    ArrowDown: position + 1,
    Home: 0,
    End: count - 1,
  };
  if (!Object.hasOwn(targets, e.key)) return;
  e.preventDefault();
  rows[targets[e.key]!]?.focus();
}

function useOptions(props: ChoiceProps) {
  const { decision, labels, answer } = props;
  const tile = decision.kind === "pick";
  const approval = decision.kind === "approval";
  const options: readonly DecisionOption[] = approval
    ? [
        { id: "approve", title: labels.approve },
        { id: "decline", title: labels.decline },
      ]
    : (decision.options ?? []);
  const [selected, select] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.recommended),
    ),
  );
  const active = Math.min(selected, options.length - 1);
  function choose(index: number) {
    const option = options[index]!;
    answer(approval ? (index === 0 ? "approve" : "decline") : { option: option.id }, option.title);
  }
  return { active, select, choose, tile, options };
}
function handleKey(
  e: KeyboardEvent<HTMLDivElement>,
  active: number,
  count: number,
  choose: (index: number) => void,
) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return;
  if (e.target instanceof HTMLInputElement) return moveChoice(e, active, count);
  const key = Number(e.key);
  if (key > 0 && key <= count + 1) {
    e.preventDefault();
    if (key === count + 1) e.currentTarget.querySelector("input")?.focus();
    else choose(key - 1);
  } else moveChoice(e, active, count);
}

function DecisionChoices(props: ChoiceProps) {
  const { labels, decision } = props;
  const { active, select, choose, tile, options } = useOptions(props);
  return (
    <div onKeyDownCapture={(e) => handleKey(e, active, options.length, choose)}>
      {!!options.length && (
        <div
          {...{ role: "listbox", "aria-label": decision.question }}
          className={cn("grid min-w-0", tile && "gap-1 @min-[420px]/decision:grid-cols-3")}
        >
          {options.map((option, i) => (
            <button
              type="button"
              {...{ role: "option", "aria-selected": i === active }}
              key={option.id}
              aria-keyshortcuts={String(i + 1)}
              tabIndex={i === active ? 0 : -1}
              onFocus={() => select(i)}
              onClick={() => choose(i)}
              className={cn(
                optionClass,
                "m-0 appearance-none border-0 bg-transparent font-[inherit] text-inherit",
                tile && "gap-1 @min-[420px]/decision:flex-col @min-[420px]/decision:p-1",
              )}
            >
              <OptionContents option={option} number={i + 1} tile={tile} labels={labels} />
            </button>
          ))}
        </div>
      )}
      <OwnAnswer {...props} number={options.length + 1} />
    </div>
  );
}
export const DEFAULT_DECISION_CARD_LABELS: DecisionCardLabels = {
  loading: "Loading decisions",
  empty: "No decisions waiting",
  error: "Couldn't load decisions",
  retry: "Retry",
  needsYou: "Needs you",
  later: "Later",
  show: "Show",
  recommended: "Recommended",
  approve: "Approve",
  decline: "Decline",
  own: "Something else",
  send: "Send",
  previous: "Previous decision",
  next: "Next decision",
  waiting: (n) => `${n} ${n === 1 ? "decision" : "decisions"} waiting`,
  of: (i, n) => `${i} of ${n}`,
};

/** 受控 / 非受控二合一：传入 value 时以它为准，否则使用内部状态；变更总是回调 onChange */
function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}
/** 折叠状态与焦点：展开、折叠、外部唤起与外部移除问题时把焦点放到合适的位置 */
function useCardFocus(id: string | undefined, props: DecisionCardBaseProps) {
  const [folded, setFolded] = useControlled(
    props.folded,
    props.defaultFolded ?? false,
    props.onFoldedChange,
  );
  const body = useRef<HTMLDivElement>(null);
  const request = useRef(false);
  const within = useRef(false);
  const previous = useRef({ id, reveal: props.reveal });
  const { reveal } = props;
  useLayoutEffect(() => {
    const showing = previous.current.reveal !== reveal;
    const removed =
      previous.current.id !== id && within.current && document.activeElement === document.body;
    previous.current = { id, reveal };
    if (showing && folded) {
      request.current = true;
      setFolded(false);
      return;
    }
    if ([showing, request.current, removed].includes(true)) {
      request.current = false;
      const target = folded ? "button" : '[role=option][tabindex="0"],input';
      body.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
    }
    // setFolded 每次渲染都是新函数，只在问题、折叠或唤起变化时运行
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [id, folded, reveal]);
  const toggle = () => {
    request.current = true;
    setFolded(!folded);
  };
  const requestFocus = () => {
    request.current = true;
  };
  const container = {
    ref: body,
    onFocusCapture: () => {
      within.current = true;
    },
    onBlurCapture: (event: FocusEvent<HTMLDivElement>) => {
      within.current = event.currentTarget.contains(event.relatedTarget);
    },
  };
  return { container, folded, toggle, requestFocus };
}

/** 已作答集合：外部移除的问题同时从集合中剔除，保持集合只含现存问题 */
function useAnswered(items: readonly DecisionCardItem[], props: DecisionCardBaseProps) {
  const [answered, setAnswered] = useControlled<readonly string[]>(
    props.answered,
    props.defaultAnswered ?? [],
    props.onAnsweredChange,
  );
  const open = useMemo(() => items.filter((d) => !answered.includes(d.id)), [items, answered]);
  return { answered, setAnswered, open };
}

function useDecisions(items: readonly DecisionCardItem[], props: DecisionCardBaseProps) {
  const labels: DecisionCardLabels = useMemo(
    () => ({ ...DEFAULT_DECISION_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const { answered, setAnswered, open } = useAnswered(items, props);
  const [pageId, setPageId] = useControlled(
    props.activeId,
    props.defaultActiveId,
    props.onActiveIdChange as ((id: string | undefined) => void) | undefined,
  );
  const [announcement, announce] = useState("");
  const index = Math.max(
    0,
    open.findIndex((d) => d.id === pageId),
  );
  const decision = open[index];
  const focus = useCardFocus(decision?.id, props);
  const page = (by: number) => setPageId(open[(index + by + open.length) % open.length]!.id);
  const answer = (value: DecisionAnswer, name: string) => {
    if (!decision) return;
    if (open.length > 1) focus.requestFocus();
    setAnswered([...answered.filter((id) => items.some((d) => d.id === id)), decision.id]);
    const following = (open[index + 1] ?? open[index - 1])?.id;
    if (following) setPageId(following);
    announce(`${name}. ${labels.waiting(open.length - 1)}`);
    props.onDecide?.(decision.id, value);
  };
  const later = () => {
    if (!decision) return;
    focus.toggle();
    announce(`${labels.later}. ${labels.waiting(open.length)}`);
    props.onLater?.(decision.id);
  };
  return {
    labels,
    focus,
    decision,
    answer,
    announcement,
    header: { task: decision?.task, labels, index, count: open.length, page, later },
  };
}
const EMPTY: readonly DecisionCardItem[] = [];

interface CardHeaderProps {
  task?: string;
  labels: DecisionCardLabels;
  index: number;
  count: number;
  page: (by: number) => void;
  later: () => void;
}
function CardHeader({ task, labels, index, count, page, later }: CardHeaderProps) {
  return (
    <div
      data-slot="decision-card-header"
      className="flex min-w-0 items-center gap-1 px-1.5 pt-1.5 pb-1 text-xs text-muted-foreground"
    >
      <span className="shrink-0 rounded-sm bg-warning/10 px-1.5 py-0.5 text-[11px] font-medium text-warning">
        {labels.needsYou}
      </span>
      <span className="min-w-0 flex-1 truncate pl-1" title={task}>
        {task}
      </span>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label={labels.previous}
            className={cardAction}
            onClick={() => page(-1)}
          >
            <ChevronLeft size={13} aria-hidden />
          </button>
          <span className="shrink-0 tabular-nums">{labels.of(index + 1, count)}</span>
          <button
            type="button"
            aria-label={labels.next}
            className={cardAction}
            onClick={() => page(1)}
          >
            <ChevronRight size={13} aria-hidden />
          </button>
        </>
      )}
      <button type="button" className={cardAction} aria-keyshortcuts="Escape" onClick={later}>
        {labels.later}
      </button>
    </div>
  );
}

function Question({ decision, id }: { decision: DecisionCardItem; id: string }) {
  return (
    <div data-slot="decision-card-question" className="px-1.5 py-1">
      <div id={id} className="text-sm leading-5 font-medium break-words">
        {decision.question}
      </div>
      {decision.facts && (
        <dl className="mt-2 mb-1 grid gap-1">
          {decision.facts.map((f) => (
            <div key={f.label} className="grid grid-cols-[minmax(0,60px)_minmax(0,1fr)] gap-2">
              <dt className="truncate text-muted-foreground">{f.label}</dt>
              <dd className="m-0 line-clamp-2 break-words">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

interface ExpandedProps {
  decision: DecisionCardItem;
  header: CardHeaderProps;
  reveal?: number;
  /** 未提供 onDecide 时为 undefined，不渲染作答入口 */
  answer?: (choice: DecisionAnswer, name: string) => void;
  folded: boolean;
  toggle: () => void;
}
function CardPanel({ decision, header, reveal, answer, folded, toggle }: ExpandedProps) {
  const { labels } = header;
  const [drafts, setDrafts] = useState(new Map<string, string>());
  const id = useId();
  if (folded)
    return (
      <div
        data-slot="decision-card-folded"
        className="flex items-center justify-between gap-2 px-3 py-1.5 text-muted-foreground"
      >
        <span>{labels.waiting(header.count)}</span>
        <button type="button" className={cardAction} onClick={toggle}>
          {labels.show}
        </button>
      </div>
    );
  return (
    <fieldset
      key={reveal}
      data-revealed={reveal}
      aria-labelledby={id}
      className="m-0 min-w-0 rounded-xl border-0 px-1.5 pt-0 pb-1.5"
    >
      <CardHeader {...header} />
      <Question id={id} decision={decision} />
      {answer && (
        <DecisionChoices
          key={decision.id}
          decision={decision}
          labels={labels}
          draft={drafts.get(decision.id) ?? ""}
          update={(text) => setDrafts(new Map(drafts).set(decision.id, text))}
          answer={(choice, name) => {
            if (drafts.has(decision.id)) {
              const next = new Map(drafts);
              next.delete(decision.id);
              setDrafts(next);
            }
            answer(choice, name);
          }}
        />
      )}
    </fieldset>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: DecisionCardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onDecide: _onDecide,
    onLater: _onLater,
    folded: _folded,
    defaultFolded: _defaultFolded,
    onFoldedChange: _onFoldedChange,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    answered: _answered,
    defaultAnswered: _defaultAnswered,
    onAnsweredChange: _onAnsweredChange,
    reveal: _reveal,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function DecisionPanelShell({
  focus,
  decision,
  header,
  reveal,
  answer,
}: {
  focus: ReturnType<typeof useDecisions>["focus"];
  decision: DecisionCardItem;
  header: CardHeaderProps;
  reveal?: number;
  answer?: (choice: DecisionAnswer, name: string) => void;
}) {
  return (
    <div
      {...focus.container}
      onKeyDownCapture={(e) => {
        if (e.key !== "Escape" || focus.folded || e.nativeEvent.isComposing) return;
        e.preventDefault();
        e.stopPropagation();
        header.later();
      }}
    >
      <CardPanel
        decision={decision}
        header={header}
        reveal={reveal}
        answer={answer}
        folded={focus.folded}
        toggle={focus.toggle}
      />
    </div>
  );
}

export function DecisionCard<TSource = DecisionCardItem[]>(props: DecisionCardProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY;
  const { focus, decision, announcement, header, answer, labels } = useDecisions(items, props);
  const status = resolveDataStatus(props.status, !decision);
  return (
    <>
      <div
        {...nativeDivProps(props)}
        data-slot="decision-card"
        data-status={status}
        aria-busy={status === "loading" || undefined}
        className={cn(decisionCardVariants, props.className)}
      >
        <style>{cardMotion}</style>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={3}
        >
          {decision && (
            <DecisionPanelShell
              focus={focus}
              decision={decision}
              header={header}
              reveal={props.reveal}
              answer={props.onDecide ? answer : undefined}
            />
          )}
        </DataState>
      </div>
      <output className="sr-only" aria-atomic="true">
        {announcement}
      </output>
    </>
  );
}
