import { cn } from "@matt-ui/utils";
import { ArrowDown } from "lucide-react";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { StreamRow, type StreamEvents } from "./collaboration-stream.message.js";
import type { StreamMessage } from "./collaboration-stream.types.js";
import { streamButton } from "./collaboration-stream.variants.js";

interface LogProps {
  messages: readonly StreamMessage[];
  label: string;
  maxHeight: number;
  live: boolean;
  selected: string | null;
  active: string | null;
  events: Omit<StreamEvents, "jump">;
}

function useStreamScroll(props: LogProps, ref: RefObject<HTMLDivElement | null>) {
  const follow = useRef(true);
  const [seen, setSeen] = useState<string>();
  const [above, setAbove] = useState(false);
  const last = props.messages.at(-1);
  function measure() {
    const el = ref.current!;
    setAbove(el.scrollTop > 1);
    follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    setSeen((old) => (follow.current ? undefined : (old ?? last?.id)));
  }
  useLayoutEffect(() => {
    if (!props.live || !follow.current || props.selected) return;
    const el = ref.current!;
    el.scrollTop = el.scrollHeight;
  });
  function bottom() {
    const el = ref.current!;
    el.scrollTop = el.scrollHeight;
    measure();
  }
  const unread = seen
    ? props.messages.length - 1 - props.messages.findIndex((m) => m.id === seen)
    : 0;
  return { unread, above, measure, bottom };
}

function revealStreamRow(el: HTMLElement, row: HTMLElement) {
  const viewport = el.getBoundingClientRect();
  const box = row.getBoundingClientRect();
  const end =
    row.querySelector("[data-slot=stream-detail]")?.getBoundingClientRect().bottom ?? box.bottom;
  if (end > viewport.bottom - 16)
    el.scrollTop += Math.min(end - viewport.bottom + 16, box.top - viewport.top - 8);
  else if (box.top < viewport.top + 12) el.scrollTop += box.top - viewport.top - 12;
}

function useStreamNavigation(
  props: LogProps,
  ref: RefObject<HTMLDivElement | null>,
  measure: () => void,
) {
  const { messages, selected } = props;
  const positions = useMemo(() => new Map(messages.map((m, index) => [m.id, index])), [messages]);
  const [focus, setFocus] = useState<string>();
  const current = focus && positions.has(focus) ? focus : messages.at(-1)?.id;
  function jump(id: string) {
    const el = ref.current!,
      row = el.children[positions.get(id)!] as HTMLElement;
    row.querySelector<HTMLElement>("[data-slot=stream-message]")!.focus({ preventScroll: true });
    revealStreamRow(el, row);
    measure();
  }
  useLayoutEffect(() => {
    if (!selected) return;
    const el = ref.current!,
      row = el.children[positions.get(selected)!] as HTMLElement;
    if (row) revealStreamRow(el, row);
  }, [ref, positions, selected]);
  return { positions, current, setFocus, jump };
}

function navigateLog(
  e: KeyboardEvent<HTMLDivElement>,
  props: LogProps,
  jump: (id: string) => void,
) {
  if (e.key === "Escape") {
    e.preventDefault();
    props.events.pick(null);
    return;
  }
  if (!(e.target instanceof HTMLElement) || e.target.dataset.slot !== "stream-message") return;
  const index = Number(e.target.dataset.index);
  const end = props.messages.length - 1;
  const keys: Record<string, number> = {
    Home: 0,
    End: end,
    ArrowUp: Math.max(0, index - 1),
    ArrowDown: Math.min(end, index + 1),
  };
  if (!Object.hasOwn(keys, e.key)) return;
  e.preventDefault();
  jump(props.messages[keys[e.key]!]!.id);
}

function renderMessages(props: LogProps, nav: ReturnType<typeof useStreamNavigation>) {
  const { messages, active, selected } = props;
  const events = { ...props.events, jump: nav.jump };
  return messages.map((message, index) => {
    const source = message.replyTo ? nav.positions.get(message.replyTo) : undefined;
    const quoted = source !== undefined && source < index - 1 ? messages[source] : undefined;
    const dimmed =
      selected !== null
        ? message.id !== selected
        : active !== null && message.from !== active && message.to !== active;
    return (
      <StreamRow
        key={message.id}
        index={index}
        message={message}
        events={events}
        current={message.id === nav.current}
        selected={message.id === selected}
        dimmed={dimmed}
        quoted={quoted}
      />
    );
  });
}

export function StreamLog(props: LogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = useStreamScroll(props, ref);
  const nav = useStreamNavigation(props, ref, scroll.measure);
  return (
    <div
      className="relative min-w-0"
      onKeyDownCapture={(event) => navigateLog(event, props, nav.jump)}
    >
      <div
        ref={ref}
        role="log"
        aria-label={props.label}
        aria-live={props.live ? "polite" : "off"}
        data-slot="stream-log"
        onScroll={scroll.measure}
        onFocusCapture={(e) => {
          const row = e.target.closest<HTMLElement>("article[data-index]");
          if (row) nav.setFocus(props.messages[Number(row.dataset.index)]!.id);
        }}
        className={cn(
          "-mx-2 overflow-y-auto overscroll-contain px-2 pt-[18px] pb-5 [overflow-anchor:none] [scrollbar-width:thin]",
          scroll.above && "mask-t-from-[calc(100%-18px)]",
          scroll.unread > 0 && "mask-b-from-[calc(100%-18px)]",
        )}
        style={{
          height: props.events.reply ? props.maxHeight : undefined,
          maxHeight: props.maxHeight,
        }}
      >
        {renderMessages(props, nav)}
      </div>
      {scroll.unread > 0 && props.live && (
        <button
          type="button"
          onClick={scroll.bottom}
          className={cn(
            streamButton,
            "absolute bottom-3 left-1/2 z-20 -translate-x-1/2 gap-1 rounded-full bg-card px-3 py-1 text-xs shadow-sm ring-1 ring-border",
          )}
        >
          <ArrowDown aria-hidden size={13} />
          {props.events.labels.unreadMessages(scroll.unread)}
        </button>
      )}
    </div>
  );
}
