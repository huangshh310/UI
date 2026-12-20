"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { IssueViewConfig } from "./agent-issue-stack.card.js";
import { IssueLayers } from "./agent-issue-stack.layers.js";
import { DEFAULT_AGENT_ISSUE_STACK_LABELS, formatIssueValue } from "./agent-issue-stack.model.js";
import type {
  AgentIssue,
  AgentIssueStackBaseProps,
  AgentIssueStackData,
  AgentIssueStackLabels,
  AgentIssueStackProps,
} from "./agent-issue-stack.types.js";
import { issueArrow, issueContainer } from "./agent-issue-stack.variants.js";

const EMPTY_ISSUES: readonly AgentIssue[] = [];

function nativeSectionProps<TSource>(props: AgentIssueStackProps<TSource>) {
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
    variant: _variant,
    autoPlay: _autoPlay,
    interval: _interval,
    label: _label,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onChange: _onChange,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useIssueEnvironment(enabled: boolean, paused: boolean) {
  const [hidden, setHidden] = useState(true);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media?.matches ?? false);
      setHidden(document.hidden);
    };
    update();
    document.addEventListener("visibilitychange", update);
    media?.addEventListener("change", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      media?.removeEventListener("change", update);
    };
  }, []);
  return { playing: enabled && !hidden && !reduced && !paused, reduced };
}

function useIssueRotation(playing: boolean, delay: number, advance: () => void) {
  const callback = useRef(advance);
  useLayoutEffect(() => {
    callback.current = advance;
  });
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => callback.current(), Math.max(1200, delay));
    return () => clearInterval(timer);
  }, [playing, delay]);
}

function isModifiedKey(event: KeyboardEvent<HTMLElement>) {
  return event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey;
}

function nextIndexForKey(key: string, index: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return index + 1;
    case "ArrowLeft":
    case "ArrowUp":
      return index - 1;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

function useIssueSelection(
  issues: readonly AgentIssue[],
  props: Pick<
    AgentIssueStackBaseProps,
    "activeId" | "defaultActiveId" | "onActiveIdChange" | "onChange"
  >,
) {
  const [innerId, setInnerId] = useState(props.defaultActiveId ?? issues[0]?.id);
  const controlled = props.activeId !== undefined;
  const activeId = controlled ? props.activeId : innerId;
  const index = Math.max(
    0,
    issues.findIndex((item) => item.id === activeId),
  );
  const current = issues[index];
  if (!controlled && innerId !== current?.id) setInnerId(current?.id);

  function move(target: number) {
    if (issues.length === 0) return;
    const next = (target + issues.length) % issues.length;
    if (next === index) return;
    const issue = issues[next]!;
    if (!controlled) setInnerId(issue.id);
    props.onActiveIdChange?.(issue.id);
    props.onChange?.(issue, next);
  }

  function key(event: KeyboardEvent<HTMLElement>) {
    if (isModifiedKey(event) || issues.length <= 1) return;
    const target = nextIndexForKey(event.key, index, issues.length);
    if (target === null) return;
    move(target);
    event.preventDefault();
    event.stopPropagation();
  }
  return { index, move, key };
}

function IssueNavigation({
  index,
  count,
  move,
  labels,
}: {
  index: number;
  count: number;
  move: (target: number) => void;
  labels: AgentIssueStackLabels;
}) {
  return (
    <div
      data-slot="agent-issue-stack-nav"
      className="mt-3.5 flex items-center justify-center gap-3"
    >
      <button
        type="button"
        aria-label={labels.previousIssue}
        className={issueArrow}
        onClick={() => move(index - 1)}
      >
        <ChevronLeft aria-hidden size={14} />
      </button>
      <span className="min-w-9 text-center tabular-nums">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        aria-label={labels.nextIssue}
        className={issueArrow}
        onClick={() => move(index + 1)}
      >
        <ChevronRight aria-hidden size={14} />
      </button>
    </div>
  );
}

function useIssueControls(
  props: AgentIssueStackBaseProps,
  interactive: boolean,
  key: (event: KeyboardEvent<HTMLElement>) => void,
) {
  const [hovered, hover] = useState(false);
  const [focused, focus] = useState(false);
  const controls: Pick<
    AgentIssueStackBaseProps,
    "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur" | "onKeyDown" | "tabIndex"
  > = {
    tabIndex: interactive ? 0 : undefined,
    onMouseEnter(event) {
      hover(true);
      props.onMouseEnter?.(event);
    },
    onMouseLeave(event) {
      hover(false);
      props.onMouseLeave?.(event);
    },
    onFocus(event) {
      focus(true);
      props.onFocus?.(event);
    },
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) focus(false);
      props.onBlur?.(event);
    },
    onKeyDown(event) {
      props.onKeyDown?.(event);
      key(event);
    },
  };
  return { paused: hovered || focused, controls };
}

function useIssueStackState<TSource>(props: AgentIssueStackProps<TSource>) {
  const adapted = useAdaptedData(props);
  const issues = adapted ?? EMPTY_ISSUES;
  const status: DataStatus = resolveDataStatus(props.status, issues.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_ISSUE_STACK_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: IssueViewConfig = { labels, formatValue: props.formatValue ?? formatIssueValue };
  const multiple = status === "success" && issues.length > 1;
  const cycle = props.variant === "cycle" && multiple;
  const { index, move, key } = useIssueSelection(issues, props);
  const { paused, controls } = useIssueControls(props, multiple, key);
  const autoPlayEnabled = multiple && props.autoPlay !== false;
  const { playing, reduced } = useIssueEnvironment(autoPlayEnabled, paused);
  useIssueRotation(playing, props.interval ?? 3200, () => move(index + 1));
  return { issues, status, labels, view, multiple, cycle, index, move, controls, playing, reduced };
}

function IssueStackBody({ state }: { state: ReturnType<typeof useIssueStackState<unknown>> }) {
  return (
    <>
      <div aria-live={state.playing ? "off" : "polite"} aria-atomic="true">
        <IssueLayers
          issues={state.issues}
          index={state.index}
          cycle={state.cycle}
          reduced={state.reduced}
          view={state.view}
        />
      </div>
      {state.multiple && !state.cycle && (
        <IssueNavigation
          index={state.index}
          count={state.issues.length}
          move={state.move}
          labels={state.labels}
        />
      )}
    </>
  );
}

export function AgentIssueStack<TSource = AgentIssueStackData>(
  props: AgentIssueStackProps<TSource>,
) {
  const instanceId = useId();
  const state = useIssueStackState(props);
  return (
    <section
      {...nativeSectionProps(props)}
      {...state.controls}
      data-slot="agent-issue-stack"
      data-status={state.status}
      aria-busy={state.status === "loading" || undefined}
      aria-label={`${props.label ?? state.labels.regionLabel} ${instanceId}`}
      aria-roledescription={state.labels.carouselRoleDescription}
      className={cn(
        issueContainer,
        "rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        props.className,
      )}
    >
      {props.title && (
        <div
          data-slot="agent-issue-stack-header"
          className="mb-2.5 text-[13px] leading-5 font-medium text-foreground"
        >
          {props.title}
        </div>
      )}
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={3}
      >
        <IssueStackBody state={state} />
      </DataState>
    </section>
  );
}
