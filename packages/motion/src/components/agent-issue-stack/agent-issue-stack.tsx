"use client";
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { IssueLayers } from "./agent-issue-stack.layers.js";
import type { AgentIssueStackProps } from "./agent-issue-stack.types.js";
import { issueArrow, issueContainer } from "./agent-issue-stack.variants.js";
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
function useIssueSelection(
  issues: AgentIssueStackProps["issues"],
  onChange: AgentIssueStackProps["onChange"],
) {
  const [id, setId] = useState(issues[0]?.id);
  const index = Math.max(
    0,
    issues.findIndex((item) => item.id === id),
  );
  const current = issues[index];
  if (id !== current?.id) setId(current?.id);
  function move(target: number) {
    const next = (target + issues.length) % issues.length;
    if (next === index) return;
    const issue = issues[next]!;
    setId(issue.id);
    onChange?.(issue, next);
  }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (isModifiedKey(event)) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        move(index + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        move(index - 1);
        break;
      case "Home":
        move(0);
        break;
      case "End":
        move(issues.length - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }
  return { index, move, key };
}
function IssueNavigation({
  index,
  count,
  move,
}: {
  index: number;
  count: number;
  move: (target: number) => void;
}) {
  return (
    <div className="mt-3.5 flex items-center justify-center gap-3">
      <button
        type="button"
        aria-label="上一个问题"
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
        aria-label="下一个问题"
        className={issueArrow}
        onClick={() => move(index + 1)}
      >
        <ChevronRight aria-hidden size={14} />
      </button>
    </div>
  );
}
function useIssueControls(
  props: AgentIssueStackProps,
  key: (event: KeyboardEvent<HTMLElement>) => void,
) {
  const [hovered, hover] = useState(false);
  const [focused, focus] = useState(false);
  const controls: Pick<
    AgentIssueStackProps,
    "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur" | "onKeyDown" | "tabIndex"
  > = {
    tabIndex: props.issues.length > 1 ? 0 : undefined,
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
function IssueCarousel(input: AgentIssueStackProps) {
  const instanceId = useId();
  const {
    issues,
    variant = "stack",
    autoPlay = true,
    interval = 3200,
    label = "智能体问题",
    onChange,
    className,
    ...props
  } = input;
  const { index, move, key } = useIssueSelection(issues, onChange);
  const { paused, controls } = useIssueControls(input, key);
  const multiple = issues.length > 1;
  const cycle = variant === "cycle" && multiple;
  const { playing, reduced } = useIssueEnvironment(multiple && autoPlay, paused);
  useIssueRotation(playing, interval, () => move(index + 1));
  return (
    <section
      {...props}
      {...controls}
      data-slot="agent-issue-stack"
      aria-label={`${label} ${instanceId}`}
      aria-roledescription="轮播"
      className={cn(
        issueContainer,
        "rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
        <IssueLayers issues={issues} index={index} cycle={cycle} reduced={reduced} />
      </div>
      {multiple && !cycle && <IssueNavigation index={index} count={issues.length} move={move} />}
    </section>
  );
}
export function AgentIssueStack(props: AgentIssueStackProps) {
  return props.issues.length ? <IssueCarousel {...props} /> : null;
}
