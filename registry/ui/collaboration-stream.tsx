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
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  ArrowDown,
  ArrowUp,
  CodeXml,
  File,
  FileCode,
  FileSpreadsheet,
  FileText,
  Folder,
  Image as ImageIcon,
  Link2,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const collaborationStreamVariants =
  "@container relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 font-normal text-foreground antialiased [&_*]:box-border [&_button]:touch-manipulation";
export const streamButton =
  "inline-flex cursor-pointer appearance-none items-center border-0 bg-transparent p-0 font-sans text-inherit outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-default";
export const streamBubble =
  "relative flex w-fit min-w-0 max-w-[min(100%,560px)] flex-col gap-[7px] rounded-xl px-3 pt-[10px] pb-[11px] motion-safe:transition-shadow motion-safe:duration-(--ui-duration-fast) group-hover:shadow-sm";
export const streamTray =
  "flex w-fit max-w-full min-w-0 flex-col items-start gap-px rounded-lg py-1 pr-[10px] pl-2 text-left text-[11.5px] leading-4 text-muted-foreground";
export const streamMotion = `@media(prefers-reduced-motion:no-preference){
@keyframes matt-stream-write{from{background-position:100% 0}to{background-position:-100% 0}}
@keyframes matt-stream-enter{from{opacity:0;transform:translateY(4px)}}
[data-slot=stream-typing]{background:linear-gradient(100deg,currentColor 35%,var(--ui-foreground,var(--foreground)) 50%,currentColor 65%) 0 0/200% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:matt-stream-write calc(var(--ui-duration-slow)*4) linear infinite}
[data-slot=stream-detail]{animation:matt-stream-enter var(--ui-duration-normal) var(--ui-ease-out)}
}`;
export interface StreamAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface StreamAttachment {
  label: string;
  kind?: "file" | "folder" | "table" | "link" | "tool" | "image" | "code" | "document";
  preview?: ReactNode;
  meta?: string;
}

export interface StreamDetails {
  facts?: readonly { label: string; value: ReactNode }[];
  items?: readonly { label: string; detail?: string; icon?: ReactNode }[];
}

export interface StreamMessage {
  id: string;
  from: string;
  to: string;
  kind: "ask" | "reply" | "handoff" | "share" | "question" | "spawn";
  text: string;
  at?: Date | string | number;
  replyTo?: string;
  typing?: boolean;
  attachments?: readonly StreamAttachment[];
  details?: StreamDetails;
}

export interface StreamSend {
  text: string;
  to: string[];
  replyTo?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface CollaborationStreamData {
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
}

/** CollaborationStream 内部生成的全部文案；含变量的文案为函数 */
export interface CollaborationStreamLabels extends DataStateLabels {
  defaultTitle: string;
  everyone: string;
  self: string;
  live: string;
  handoffBadge: string;
  awaitingReplyBadge: string;
  replyButton: string;
  replyToSenderAria: (sender: string) => string;
  sentToPrefix: string;
  viewOriginalMessage: string;
  openAttachmentAria: (label: string) => string;
  typingAria: string;
  typingIndicator: string;
  spawnedText: (from: string, to: string) => string;
  sentToText: (from: string, to: string) => string;
  unreadMessages: (count: number) => string;
  composerAria: string;
  composerPlaceholder: string;
  replyPlaceholder: (sender: string) => string;
  replyingPrefix: string;
  cancelReplyAria: string;
  sendingToPrefix: string;
  sendingToEveryone: string;
  mentionButtonAria: string;
  mentionListboxAria: string;
  sendAria: string;
  closePreviewAria: string;
  noPreviewContent: string;
}

export interface CollaborationStreamBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 可选对话标题，用于构成区域无障碍名称 */
  title?: string;
  /** 可选任务名称，拼接在无障碍名称中 */
  task?: string;
  /** 是否开启实时流式模式 */
  live?: boolean;
  /** 受控选中消息 id */
  selected?: string | null;
  /** 非受控初始选中消息 id */
  defaultSelected?: string | null;
  /** 选中消息变化回调 */
  onSelectedChange?: (id: string | null) => void;
  /** 受控筛选参与者 id */
  focusAgent?: string | null;
  /** 非受控初始筛选参与者 id */
  defaultFocusAgent?: string | null;
  /** 筛选参与者变化回调 */
  onFocusAgentChange?: (id: string | null) => void;
  /** 发送消息回调；未提供时不渲染输入框 */
  onSend?: (value: StreamSend) => void;
  /** 输入框占位文本 */
  placeholder?: string;
  /** 按名称在正文中渲染品牌/工具图标 */
  logos?: Readonly<Record<string, ReactNode>>;
  /** 消息区域最大高度（像素） */
  maxHeight?: number;
  /** 覆盖消息时间的展示格式 */
  formatDate?: (value: Date | string | number) => string;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<CollaborationStreamLabels>;
}

export type CollaborationStreamProps<TSource = CollaborationStreamData> =
  CollaborationStreamBaseProps & DataSourceProps<CollaborationStreamData, TSource>;
type StreamComposerProps = {
  agents: readonly StreamAgent[];
  reply: StreamMessage | null;
  labels: CollaborationStreamLabels;
  onCancel: () => void;
  onSend: (value: StreamSend) => void;
  placeholder: string;
};

type StreamMention = { start: number; end: number; query: string };

function mentionAt(text: string, end: number): StreamMention | null {
  for (let start = end - 1; start >= 0; start--) {
    if (!text[start]!.trim()) break;
    if (text[start] === "@" && !text[start - 1]?.trim()) {
      return { start, end, query: text.slice(start + 1, end).toLowerCase() };
    }
  }
  return null;
}

function streamRecipients(
  agents: readonly StreamAgent[],
  body: string,
  reply: StreamMessage | null,
) {
  const to = reply ? [reply.from] : [];
  if (!body.includes("@")) return to;
  const lower = body.toLowerCase();
  const mentioned = agents.filter((agent) => {
    const token = "@" + agent.name.toLowerCase();
    for (let i = lower.indexOf(token); i !== -1; i = lower.indexOf(token, i + token.length)) {
      if (!lower[i - 1]?.trim() && !/[\p{L}\p{N}_]/u.test(lower[i + token.length] ?? ""))
        return true;
    }
    return false;
  });
  for (const agent of mentioned) if (agent.id !== reply?.from) to.push(agent.id);
  return to;
}

function useStreamField(reply: StreamMessage | null) {
  const field = useRef<HTMLTextAreaElement>(null);
  const insertionEnd = useRef<number | null>(null);
  const [text, setText] = useState("");
  const [mention, setMention] = useState<StreamMention | "button" | null>(null);
  const [index, setIndex] = useState(0);

  useLayoutEffect(() => {
    if (reply) field.current?.focus();
  }, [reply]);
  useLayoutEffect(() => {
    if (insertionEnd.current !== null) {
      field.current?.setSelectionRange(insertionEnd.current, insertionEnd.current);
      insertionEnd.current = null;
    }
  });

  function pick(agent: StreamAgent) {
    if (!mention) return;
    const input = field.current!;
    const start = mention === "button" ? input.selectionStart : mention.start;
    const end = mention === "button" ? input.selectionEnd : mention.end;
    const space = text[start - 1]?.trim() ? " " : "";
    const prefix = `${text.slice(0, start)}${space}@${agent.name} `;
    insertionEnd.current = prefix.length;
    setText(prefix + text.slice(end));
    setMention(null);
    input.focus();
  }

  return { field, text, setText, mention, setMention, pick, index, setIndex };
}

function useComposer(props: StreamComposerProps) {
  const { agents, reply, onCancel, onSend } = props;
  const draft = useStreamField(reply);
  const { mention, index, field, setText, setMention, text } = draft;
  const listId = useId();
  const query = mention && mention !== "button" ? mention.query : "";
  const choices = query
    ? agents.filter((agent) => agent.name.toLowerCase().includes(query))
    : agents;
  const open = !!mention && choices.length > 0;
  const selected = index < choices.length ? index : 0;
  const body = text.trim();

  const to = streamRecipients(agents, body, reply);
  function send() {
    if (!body) return;
    onSend({ text: body, to: to.length ? to : ["all"], ...(reply && { replyTo: reply.id }) });
    setText("");
    setMention(null);
    onCancel();
    field.current?.focus();
  }

  return { ...props, ...draft, choices, selected, open, body, to, listId, send };
}

type Draft = ReturnType<typeof useComposer>;

function navigateMentions(event: KeyboardEvent<HTMLTextAreaElement>, state: Draft) {
  const { choices, selected, setIndex, pick, setMention } = state;
  const key = event.key;
  if (key === "ArrowUp" || key === "ArrowDown") {
    event.preventDefault();
    setIndex((selected + (key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length);
    return true;
  }
  if ((key === "Enter" || key === "Tab") && !event.shiftKey) {
    event.preventDefault();
    pick(choices[selected]!);
    return true;
  }
  if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) setMention(null);

  return false;
}

function StreamEditor({ state }: { state: Draft }) {
  const { reply, agents, field, open, selected, listId, text, labels } = state;
  const replyName = reply ? streamAgentName(agents, reply.from, labels) : "";
  return (
    <div className="relative mx-1 grid min-h-10 text-[13px] leading-5">
      <div
        aria-hidden
        dir="auto"
        className="invisible max-h-[120px] overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
      >
        {text}
        {"\u200b"}
      </div>
      <textarea
        aria-label={labels.composerAria}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${selected}` : undefined}
        aria-autocomplete="list"
        ref={field}
        placeholder={reply ? labels.replyPlaceholder(replyName) : state.placeholder}
        rows={2}
        dir="auto"
        value={text}
        onChange={(event) => {
          const { value, selectionStart } = event.currentTarget;
          state.setText(value);
          state.setMention(mentionAt(value, selectionStart));
          state.setIndex(0);
        }}
        onClick={() => state.setMention(null)}
        onBlur={() => state.setMention(null)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          if (open && navigateMentions(event, state)) return;
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            state.send();
          }
        }}
        className="absolute inset-0 m-0 block size-full resize-none appearance-none overflow-y-auto rounded-none border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] text-inherit shadow-none outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

function ReplyContext({ state }: { state: Draft }) {
  const { reply, agents, labels, onCancel, field } = state;
  if (!reply) return null;
  const replyName = streamAgentName(agents, reply.from, labels);
  return (
    <div className="rounded-lg bg-muted px-2 py-1 text-xs leading-[18px] text-muted-foreground">
      <div className="flex items-center gap-1">
        <span className="shrink-0">{labels.replyingPrefix}</span>
        <StreamMark agents={agents} id={reply.from} size={10} />
        <span className="truncate text-foreground">{replyName}</span>
        <button
          type="button"
          aria-label={labels.cancelReplyAria}
          className={cn(
            streamButton,
            "-my-0.5 -mr-1 ml-auto size-6 shrink-0 justify-center rounded-md hover:bg-background hover:text-foreground",
          )}
          onClick={() => {
            onCancel();
            field.current?.focus();
          }}
        >
          <X aria-hidden size={12} />
        </button>
      </div>
      <div className="truncate">{reply.text}</div>
    </div>
  );
}

function StreamRecipients({ state }: { state: Draft }) {
  const { to, agents, labels } = state;
  return (
    <div
      className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden whitespace-nowrap"
      aria-live="polite"
    >
      {to.length ? labels.sendingToPrefix : labels.sendingToEveryone}
      {to.map((id) => (
        <span key={id} className="inline-flex min-w-0 items-center gap-1 text-foreground">
          <StreamMark agents={agents} id={id} size={10} />
          <span className="truncate">{streamAgentName(agents, id, labels)}</span>
        </span>
      ))}
    </div>
  );
}

function StreamActions({ state }: { state: Draft }) {
  const { agents, open, listId, setMention, setIndex, field, body, send, labels } = state;
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
      <button
        type="button"
        aria-label={labels.mentionButtonAria}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={!agents.length}
        className={cn(
          streamButton,
          "size-7 shrink-0 justify-center rounded-full text-sm hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        )}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          setMention(open ? null : "button");
          setIndex(0);
          field.current?.focus();
        }}
      >
        @
      </button>
      <StreamRecipients state={state} />
      <button
        type="button"
        aria-label={labels.sendAria}
        className={cn(
          streamButton,
          "size-7 shrink-0 justify-center rounded-full bg-foreground text-background motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) hover:bg-foreground/85 disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground",
        )}
        disabled={!body}
        onClick={send}
      >
        <ArrowUp aria-hidden size={15} strokeWidth={1.75} />
      </button>
    </div>
  );
}

function StreamComposer(props: StreamComposerProps) {
  const state = useComposer(props);
  const {
    agents,
    open,
    choices,
    listId,
    selected,
    setIndex,
    pick,
    reply,
    setMention,
    onCancel,
    field,
    labels,
  } = state;
  return (
    <div
      data-slot="stream-composer"
      className="relative min-w-0 shrink-0 pt-1.5"
      onKeyDownCapture={(event) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing || (!open && !reply)) return;
        event.preventDefault();
        event.stopPropagation();
        if (open) setMention(null);
        else onCancel();
        field.current?.focus();
      }}
    >
      {open && (
        <StreamMentions
          agents={agents}
          choices={choices}
          listId={listId}
          listboxLabel={labels.mentionListboxAria}
          selected={selected}
          onHighlight={setIndex}
          onPick={pick}
        />
      )}
      <div className="flex flex-col gap-2 rounded-2xl bg-card px-2.5 pt-3 pb-2.5 text-card-foreground shadow-xs ring-1 ring-border has-[textarea:focus-visible]:ring-ring">
        <ReplyContext state={state} />
        <StreamEditor state={state} />
        <StreamActions state={state} />
      </div>
    </div>
  );
}
function StreamTile({ icon, small }: { icon: ReactNode; small: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-sm bg-card align-middle shadow-xs ring-1 ring-border",
        small ? "size-4 [&>svg]:size-3" : "size-5 [&>svg]:size-3.5",
      )}
    >
      {icon}
    </span>
  );
}
function MessageText({
  text,
  logos,
}: {
  text: string;
  logos?: Readonly<Record<string, ReactNode>>;
}) {
  if (!logos) return text;
  const names = Object.keys(logos).filter(Boolean);
  const parts: ReactNode[] = [];
  let offset = 0;
  while (offset < text.length) {
    let first = text.length,
      match = "";
    for (const name of names) {
      const position = text.indexOf(name, offset);
      if (
        position >= 0 &&
        (position < first || (position === first && name.length > match.length))
      ) {
        first = position;
        match = name;
      }
    }
    parts.push(text.slice(offset, first));
    if (!match) break;
    parts.push(
      <span key={first} className="inline-flex max-w-full items-center gap-1 align-bottom">
        <StreamTile icon={logos[match]} small />
        {match}
      </span>,
    );
    offset = first + match.length;
  }
  return parts;
}
function StreamDetail({ facts, items }: StreamDetails) {
  return (
    <div
      data-slot="stream-detail"
      className="flex w-full max-w-[560px] flex-col gap-[10px] rounded-xl bg-card px-3 pt-[10px] pb-3 shadow-sm ring-1 ring-border [overflow-wrap:anywhere]"
    >
      {!!facts?.length && (
        <dl className="m-0 flex flex-wrap gap-x-5 gap-y-1.5">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-[10.5px] leading-[15px] tracking-wide text-muted-foreground uppercase">
                {fact.label}
              </dt>
              <dd className="m-0 text-[12.5px] leading-[19px] font-medium tabular-nums">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {!!items?.length && (
        <ul
          className={cn(
            "m-0 grid list-none gap-0.5 p-0",
            !!facts?.length && "border-0 border-t border-solid border-border pt-2",
          )}
        >
          {items.map((item, index) => (
            <li
              key={index}
              className="flex min-h-[26px] min-w-0 items-center gap-2 @max-[420px]:grid @max-[420px]:grid-cols-[20px_1fr] @max-[420px]:gap-y-0"
            >
              <StreamTile icon={item.icon ?? <FileText />} small={false} />
              <span className="text-[12.5px]">{item.label}</span>
              <span className="text-[12px] text-muted-foreground @max-[420px]:col-start-2">
                {item.detail}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
const DEFAULT_COLLABORATION_STREAM_LABELS: CollaborationStreamLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体对话",
  everyone: "所有人",
  self: "你",
  live: "实时",
  handoffBadge: "交接",
  awaitingReplyBadge: "待你回复",
  replyButton: "回复",
  replyToSenderAria: (sender) => `回复${sender}`,
  sentToPrefix: "发给",
  viewOriginalMessage: "查看原消息",
  openAttachmentAria: (label) => `打开 ${label}`,
  typingAria: "正在输入",
  typingIndicator: "正在输入…",
  spawnedText: (from, to) => `${from} 启动了 ${to}`,
  sentToText: (from, to) => `${from} 发给 ${to}`,
  unreadMessages: (count) => `${count} 条新消息`,
  composerAria: "消息",
  composerPlaceholder: "给智能体发消息，输入 @ 提及成员",
  replyPlaceholder: (sender) => `回复${sender}…`,
  replyingPrefix: "回复",
  cancelReplyAria: "取消回复",
  sendingToPrefix: "发送给",
  sendingToEveryone: "发送给所有人",
  mentionButtonAria: "提及智能体",
  mentionListboxAria: "提及智能体",
  sendAria: "发送",
  closePreviewAria: "关闭预览",
  noPreviewContent: "暂无预览内容",
};

function defaultStreamFormatDate(value: Date | string | number): string {
  if (typeof value === "string") return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(date);
}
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

function StreamLog(props: LogProps) {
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
const patterns = ["111010101", "111000111", "000111111", "101101010", "110011110", "101010101"];
const ink = [
  "text-primary",
  "text-[oklch(from_var(--ui-info,var(--primary))_0.74_0.138_225)]",
  "text-[oklch(from_var(--ui-info,var(--primary))_0.62_0.18_255)]",
  "text-[oklch(from_var(--ui-warning,var(--primary))_0.75_0.16_60)]",
  "text-success",
  "text-destructive",
];
function streamAgentName(
  agents: readonly StreamAgent[],
  id: string,
  labels?: Pick<CollaborationStreamLabels, "self" | "everyone">,
) {
  if (id === "you") return labels?.self ?? "你";
  if (id === "all") return labels?.everyone ?? "所有人";
  return agents.find((agent) => agent.id === id)?.name ?? id;
}
function StreamMark({
  agents,
  id,
  size,
  typing,
}: {
  agents: readonly StreamAgent[];
  id: string;
  size: number;
  typing?: boolean;
}) {
  const index = agents.findIndex((agent) => agent.id === id);
  const shape = index < 0 ? "111111111" : patterns[index % patterns.length]!;
  const avatar = agents[index]?.avatar;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 align-middle",
        avatar ? "place-items-center overflow-hidden [&>svg]:size-full" : "grid-cols-3 grid-rows-3",
        index < 0 ? "text-foreground" : ink[index % ink.length],
      )}
      style={{ width: size, height: size, gap: size / 10 }}
    >
      {avatar ??
        Array.from(shape, (cell, i) => (
          <span
            key={i}
            className={cn(cell === "1" && "bg-current", typing && "motion-safe:animate-pulse")}
            style={
              typing ? { animationDelay: `calc(var(--ui-duration-slow) * ${i / 3})` } : undefined
            }
          />
        ))}
    </span>
  );
}
const fileIcons = {
  folder: Folder,
  table: FileSpreadsheet,
  file: File,
  code: FileCode,
  tool: CodeXml,
  link: Link2,
  document: FileText,
  image: ImageIcon,
};
function streamFileKind({ kind, label }: StreamAttachment): NonNullable<StreamAttachment["kind"]> {
  if (kind) return kind;
  if (label.endsWith("/")) return "folder";
  const suffix = label.slice(-6).toLowerCase();
  if (/\.(csv|xlsx?|tsv)$/.test(suffix)) return "table";
  if (/\.(jpg|jpeg|png|webp|gif)$/.test(suffix)) return "image";
  if (/\.(md|docx?|pdf|txt)$/.test(suffix)) return "document";
  return "file";
}
function StreamFileIcon({ attachment, size }: { attachment: StreamAttachment; size: number }) {
  const Icon = fileIcons[streamFileKind(attachment)];
  return <Icon size={size} className="shrink-0" aria-hidden />;
}
interface MentionProps {
  agents: readonly StreamAgent[];
  choices: readonly StreamAgent[];
  listId: string;
  listboxLabel: string;
  selected: number;
  onHighlight: (index: number) => void;
  onPick: (agent: StreamAgent) => void;
}

function useMentionScroll(selected: number) {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const menu = list.current!;
    const row = menu.children[selected] as HTMLButtonElement;
    if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight;
    }
  }, [selected]);

  return list;
}

function StreamMentions({
  agents,
  choices,
  listId,
  listboxLabel,
  selected,
  onHighlight,
  onPick,
}: MentionProps) {
  const list = useMentionScroll(selected);
  return (
    <div
      ref={list}
      id={listId}
      data-slot="stream-mentions"
      {...{ role: "listbox" }}
      aria-label={listboxLabel}
      className="absolute bottom-[calc(100%-2px)] left-2 z-(--ui-z-overlay) m-0 flex max-h-48 w-[220px] max-w-[calc(100%-16px)] list-none flex-col gap-px overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border"
    >
      {choices.map((agent, index) => (
        <button
          type="button"
          tabIndex={-1}
          key={agent.id}
          id={`${listId}-${index}`}
          {...{ role: "option", "aria-selected": selected === index }}
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={() => onHighlight(index)}
          onClick={() => onPick(agent)}
          className="flex h-[30px] w-full shrink-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left font-sans text-[12.5px] text-inherit aria-selected:bg-accent aria-selected:text-accent-foreground"
        >
          <StreamMark agents={agents} id={agent.id} size={14} />
          <span className="truncate">{agent.name}</span>
          {agent.model && (
            <span className="ml-auto max-w-1/2 truncate text-[11.5px] text-muted-foreground">
              {agent.model}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
interface StreamEvents extends Pick<CollaborationStreamBaseProps, "logos"> {
  agents: readonly StreamAgent[];
  labels: CollaborationStreamLabels;
  formatDate: (value: Date | string | number) => string;
  pick: (id: string | null) => void;
  jump: (id: string) => void;
  reply?: (message: StreamMessage) => void;
  preview: (message: StreamMessage, file: StreamAttachment) => void;
}

interface MessageProps {
  index: number;
  events: StreamEvents;
  message: StreamMessage;
  quoted?: StreamMessage;
  current: boolean;
  selected: boolean;
  dimmed: boolean;
}

function MessageHeader({ message, events, current }: MessageProps) {
  const { labels, formatDate } = events;
  const sender = streamAgentName(events.agents, message.from, labels);
  const question = message.to === "you" && message.kind === "question";
  const formattedAt = message.at !== undefined ? formatDate(message.at) : undefined;
  return (
    <div className="order-first flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
      <span className="truncate font-medium">{sender}</span>
      {message.kind === "handoff" && (
        <span className="rounded-sm bg-foreground/[.05] px-1.5 text-[11px] leading-[18px] text-muted-foreground">
          {labels.handoffBadge}
        </span>
      )}
      {question && (
        <span className="rounded-sm bg-warning/10 px-1.5 text-[11px] leading-[18px] text-warning">
          {labels.awaitingReplyBadge}
        </span>
      )}
      {question && events.reply && !message.typing && (
        <button
          type="button"
          tabIndex={current ? 0 : -1}
          aria-label={labels.replyToSenderAria(sender)}
          className={cn(
            streamButton,
            "rounded-sm px-1.5 text-[11px] leading-[18px] text-muted-foreground hover:bg-foreground/[.06]",
          )}
          onClick={() => events.reply?.(message)}
        >
          {labels.replyButton}
        </button>
      )}
      {formattedAt && (
        <span className="ml-auto pl-3 text-[12px] leading-4 text-muted-foreground tabular-nums">
          {formattedAt}
        </span>
      )}
    </div>
  );
}

function MessageTarget({ message, events, quoted, current }: MessageProps) {
  const { agents, labels } = events;
  const recipient = streamAgentName(agents, message.to, labels);
  const author = quoted && streamAgentName(agents, quoted.from, labels);
  const tray = cn(
    streamTray,
    "order-first",
    message.from === "you" ? "bg-card" : "bg-foreground/[.04]",
  );
  const address = (
    <span className="flex max-w-full items-center gap-1.5 font-medium">
      {(!quoted || quoted.from === message.to) && (
        <>
          <span className="font-normal">{labels.sentToPrefix}</span>
          {message.to !== "all" && <StreamMark agents={agents} id={message.to} size={10} />}
          <bdi className="truncate">{recipient}</bdi>
        </>
      )}
      {quoted && quoted.from !== message.to && (
        <>
          <StreamMark agents={agents} id={quoted.from} size={10} />
          <bdi className="truncate">{author}</bdi>
        </>
      )}
    </span>
  );
  if (!quoted) return <span className={tray}>{address}</span>;
  return (
    <button
      type="button"
      tabIndex={current ? 0 : -1}
      className={cn(streamButton, tray, "hover:bg-foreground/[.075]")}
      onClick={() => events.jump(quoted.id)}
    >
      <span className="sr-only">{labels.viewOriginalMessage}</span>
      {address}
      <span className="block max-w-full truncate text-[12px] leading-[17px]">{quoted.text}</span>
    </button>
  );
}

function MessageFiles({ message, events, current }: MessageProps) {
  if (!message.attachments?.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-px">
      {message.attachments.map((item, i) => (
        <button
          key={i}
          type="button"
          tabIndex={current ? 0 : -1}
          aria-label={events.labels.openAttachmentAria(item.label)}
          title={item.label}
          className={cn(
            streamButton,
            "h-6 max-w-full gap-[5px] rounded-md bg-foreground/[.04] pr-2 pl-[7px] text-[12px] leading-[18px] text-muted-foreground hover:bg-foreground/[.08]",
          )}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            events.preview(message, item);
          }}
        >
          <StreamFileIcon attachment={item} size={12} />
          <bdi className="truncate">{item.label}</bdi>
        </button>
      ))}
    </div>
  );
}

function StreamToggle({ props, label }: { props: MessageProps; label: string }) {
  const { message, current, selected, events } = props;
  const { labels, formatDate } = events;
  const formattedAt = message.at !== undefined ? formatDate(message.at) : undefined;
  return (
    <button
      type="button"
      aria-label={[label, formattedAt, message.typing ? labels.typingAria : message.text]
        .filter(Boolean)
        .join("，")}
      tabIndex={current ? 0 : -1}
      data-slot="stream-message"
      data-index={props.index}
      aria-pressed={selected}
      onClick={() => events.pick(selected ? null : message.id)}
      className={cn(
        streamButton,
        "justify-start text-left text-[13px] leading-5 outline-none before:absolute before:inset-0 before:rounded-xl focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:outline-ring",
      )}
    >
      {message.kind === "spawn" ? (
        <span className="[overflow-wrap:anywhere]">{label}</span>
      ) : (
        <span
          className={cn(
            "m-0 whitespace-pre-wrap [overflow-wrap:anywhere]",
            !selected && "text-muted-foreground",
          )}
        >
          {message.typing ? (
            <span data-slot="stream-typing">{labels.typingIndicator}</span>
          ) : (
            <MessageText text={message.text} logos={events.logos} />
          )}
        </span>
      )}
    </button>
  );
}

function MessageBody(props: MessageProps & { label: string }) {
  const { message, events, selected } = props;
  const own = message.from === "you";
  return (
    <>
      {!own && (
        <span className="mt-[13px] inline-flex">
          <StreamMark id={message.from} agents={events.agents} size={14} typing={message.typing} />
        </span>
      )}
      <div className={cn("relative flex min-w-0 flex-1 flex-col", own && "items-end")}>
        <div
          className={cn(
            streamBubble,
            "[&_button:not([data-slot])]:relative [&_button:not([data-slot])]:z-10",
            own
              ? "bg-foreground/[.035] inset-ring inset-ring-border"
              : "bg-card shadow-xs ring-1 ring-border",
            selected && "shadow-sm",
          )}
        >
          <StreamToggle props={props} label={props.label} />
          <MessageHeader {...props} />
          <MessageTarget {...props} />
          {!message.typing && <MessageFiles {...props} />}
        </div>
        {selected && message.details && (
          <div
            className={cn(
              "absolute top-full z-10 mt-0.5 w-full max-w-[560px] cursor-auto",
              own ? "right-0" : "left-0",
            )}
          >
            <StreamDetail {...message.details} />
          </div>
        )}
      </div>
    </>
  );
}

function StreamRow(props: MessageProps) {
  const { message, events, dimmed, selected } = props;
  const spawn = message.kind === "spawn";
  const from = streamAgentName(events.agents, message.from, events.labels);
  const to = streamAgentName(events.agents, message.to, events.labels);
  const label = spawn ? events.labels.spawnedText(from, to) : events.labels.sentToText(from, to);
  return (
    <article
      data-index={props.index}
      data-selected={selected || undefined}
      data-dimmed={dimmed || undefined}
      className={cn(
        "group relative flex min-w-0 gap-[10px] rounded-xl motion-safe:transition-opacity motion-safe:duration-(--ui-duration-fast)",
        spawn
          ? "min-h-[30px] items-center pl-6.5 text-xs text-muted-foreground"
          : "items-start py-1",
        selected && "z-10",
        dimmed && "opacity-30 hover:opacity-100 focus-within:opacity-100",
      )}
    >
      {spawn ? (
        <StreamToggle props={props} label={label} />
      ) : (
        <MessageBody {...props} label={label} />
      )}
    </article>
  );
}
type StreamPreviewProps = {
  agents: readonly StreamAgent[];
  message?: StreamMessage;
  attachment: StreamAttachment | null;
  labels: CollaborationStreamLabels;
  formatDate: (value: Date | string | number) => string;
  onClose: () => void;
};

function StreamPreview({
  agents,
  message,
  attachment,
  labels,
  formatDate,
  onClose,
}: StreamPreviewProps) {
  const container = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  return (
    <div ref={container} className="contents">
      <BaseDialog.Root
        open={attachment !== null}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <BaseDialog.Portal container={container}>
          <BaseDialog.Backdrop className="absolute inset-0 z-(--ui-z-overlay) bg-background/75 motion-safe:transition-opacity motion-safe:duration-(--ui-duration-fast) data-starting-style:opacity-0 data-ending-style:opacity-0" />
          <BaseDialog.Viewport className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center px-4 py-6">
            <BaseDialog.Popup
              data-slot="stream-preview"
              initialFocus={close}
              className="flex max-h-[min(100%,440px,90dvh)] w-full max-w-[560px] min-w-0 flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-lg ring-1 ring-border outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-(--ui-duration-fast) data-starting-style:scale-[.98] data-starting-style:opacity-0 data-ending-style:opacity-0"
            >
              <PreviewHeading
                agents={agents}
                message={message}
                attachment={attachment}
                labels={labels}
                formatDate={formatDate}
                close={close}
              />
              <FileContents attachment={attachment} emptyLabel={labels.noPreviewContent} />
            </BaseDialog.Popup>
          </BaseDialog.Viewport>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    </div>
  );
}

function PreviewDescription({
  agents,
  message,
  meta,
  labels,
  formatDate,
}: {
  agents: readonly StreamAgent[];
  message?: StreamMessage;
  meta?: string;
  labels: CollaborationStreamLabels;
  formatDate: (value: Date | string | number) => string;
}) {
  if (!message && !meta) return null;
  const formattedAt = message?.at !== undefined ? formatDate(message.at) : undefined;
  return (
    <BaseDialog.Description className="m-0 truncate text-xs leading-4 text-muted-foreground">
      {message && (
        <>
          <StreamMark agents={agents} id={message.from} size={10} />{" "}
          {streamAgentName(agents, message.from, labels)}
          {formattedAt && ` · ${formattedAt}`}
        </>
      )}
      {message && meta && " · "}
      {meta}
    </BaseDialog.Description>
  );
}

function PreviewHeading({
  agents,
  message,
  attachment,
  labels,
  formatDate,
  close,
}: Omit<StreamPreviewProps, "onClose"> & { close: RefObject<HTMLButtonElement | null> }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5 py-3 pr-3 pl-3.5">
      <span className="inline-grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        {attachment && <StreamFileIcon attachment={attachment} size={14} />}
      </span>
      <div className="min-w-0 flex-1">
        <BaseDialog.Title className="m-0 truncate text-[13px] leading-5 font-medium">
          {attachment?.label}
        </BaseDialog.Title>
        <PreviewDescription
          agents={agents}
          message={message}
          meta={attachment?.meta}
          labels={labels}
          formatDate={formatDate}
        />
      </div>
      <BaseDialog.Close
        ref={close}
        aria-label={labels.closePreviewAria}
        className={cn(
          streamButton,
          "size-7 shrink-0 justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        )}
      >
        <X size={15} strokeWidth={1.75} aria-hidden />
      </BaseDialog.Close>
    </div>
  );
}

function FileContents({
  attachment,
  emptyLabel,
}: Pick<StreamPreviewProps, "attachment"> & { emptyLabel: string }) {
  return (
    <div
      {...{ tabIndex: 0 }}
      className="min-h-0 overflow-auto overscroll-contain p-3.5 pt-2 text-[13px] leading-5 [overflow-wrap:anywhere] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {typeof attachment?.preview === "string" ? (
        <div className="whitespace-pre-wrap">{attachment.preview}</div>
      ) : (
        (attachment?.preview ?? (
          <div className="py-6 text-center text-muted-foreground">{emptyLabel}</div>
        ))
      )}
    </div>
  );
}
interface StreamTabsProps {
  label: string;
  agents: readonly StreamAgent[];
  live: boolean;
  active: string | null;
  labels: CollaborationStreamLabels;
  pick: (id: string | null) => void;
}

function useStreamEdges() {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState(0);
  const measure = useCallback(() => {
    const el = ref.current!;
    setEdges(
      Number(el.scrollLeft > 1) + 2 * Number(el.scrollWidth - el.scrollLeft - el.clientWidth > 1),
    );
  }, []);
  useLayoutEffect(() => {
    const el = ref.current!;
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    return () => observer.disconnect();
  }, [measure]);
  return { ref, edges, measure };
}

function cycleTab(event: KeyboardEvent<HTMLButtonElement>, index: number, total: number) {
  const positions: Record<string, number> = {
    ArrowRight: (index + 1) % total,
    ArrowLeft: (index + total - 1) % total,
    Home: 0,
    End: total - 1,
  };
  if (!Object.hasOwn(positions, event.key)) return;
  event.preventDefault();
  const tab = event.currentTarget.parentElement!.querySelectorAll("button")[positions[event.key]!]!;
  tab.focus({ preventScroll: true });
  tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  tab.click();
}

function AgentFilter({
  agent,
  index,
  total,
  options,
}: {
  agent: StreamAgent;
  index: number;
  total: number;
  options: StreamTabsProps;
}) {
  const id = index === 0 ? null : agent.id;
  const chosen = options.active === id;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      tabIndex={chosen ? 0 : -1}
      title={agent.model ? `${agent.name} · ${agent.model}` : agent.name}
      className={cn(
        streamButton,
        "h-7 max-w-48 shrink-0 gap-[7px] rounded-md px-2 text-[12.5px] leading-4 whitespace-nowrap text-muted-foreground hover:bg-foreground/[.04] aria-pressed:bg-foreground/[.06] aria-pressed:text-foreground focus-visible:-outline-offset-2",
      )}
      onClick={() => options.pick(chosen ? null : id)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          options.pick(null);
          e.currentTarget.parentElement!.querySelector("button")?.focus();
          return;
        }
        cycleTab(e, index, total);
      }}
    >
      {id && <StreamMark id={id} agents={options.agents} size={12} />}
      <span className="truncate">{agent.name}</span>
    </button>
  );
}

function StreamTabs(props: StreamTabsProps) {
  const { ref, edges, measure } = useStreamEdges();
  const tabs: StreamAgent[] = [
    { id: "all", name: props.labels.everyone },
    { id: "you", name: props.labels.self },
    ...props.agents,
  ];
  return (
    <div data-slot="stream-tabs" className="flex min-w-0 items-center gap-3 pb-1">
      <div
        ref={ref}
        onScroll={measure}
        className={cn(
          "min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none]",
          edges & 1 && "mask-l-from-[calc(100%-16px)]",
          edges & 2 && "mask-r-from-[calc(100%-16px)]",
        )}
      >
        <div role="toolbar" aria-label={props.label} className="flex w-max gap-0.5">
          {tabs.map((agent, index) => (
            <AgentFilter
              key={agent.id}
              agent={agent}
              index={index}
              total={tabs.length}
              options={props}
            />
          ))}
        </div>
      </div>
      {props.live && (
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-[oklch(from_var(--ui-info,var(--primary))_0.63_0.19_257)] motion-safe:animate-pulse" />
          {props.labels.live}
        </span>
      )}
    </div>
  );
}
const EMPTY_AGENTS: readonly StreamAgent[] = [];
const EMPTY_MESSAGES: readonly StreamMessage[] = [];

function nativeDivProps<TSource>(props: CollaborationStreamProps<TSource>) {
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
    task: _task,
    live: _live,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    focusAgent: _focusAgent,
    defaultFocusAgent: _defaultFocusAgent,
    onFocusAgentChange: _onFocusAgentChange,
    onSend: _onSend,
    placeholder: _placeholder,
    logos: _logos,
    maxHeight: _maxHeight,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useStreamChoice(
  controlled: string | null | undefined,
  defaultValue: string | null | undefined,
  notify: ((id: string | null) => void) | undefined,
) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const value = controlled === undefined ? internal : controlled;
  function change(next: string | null) {
    if (next === value) return;
    if (controlled === undefined) setInternal(next);
    notify?.(next);
  }
  return [value, change] as const;
}

function useStreamSelection(
  props: CollaborationStreamBaseProps,
  agents: readonly StreamAgent[],
  messages: readonly StreamMessage[],
) {
  const [selected, select] = useStreamChoice(
    props.selected,
    props.defaultSelected,
    props.onSelectedChange,
  );
  const [focus, setFocus] = useStreamChoice(
    props.focusAgent,
    props.defaultFocusAgent,
    props.onFocusAgentChange,
  );
  const active = focus === "you" || agents.some((a) => a.id === focus) ? focus : null;
  function pick(id: string | null) {
    setFocus(null);
    select(id);
  }
  function filter(id: string | null) {
    select(null);
    setFocus(id);
  }
  return {
    selected: messages.some((m) => m.id === selected) ? selected : null,
    active,
    pick,
    filter,
  };
}

function useStreamView<TSource>(props: CollaborationStreamProps<TSource>) {
  const adapted = useAdaptedData(props);
  const agents = adapted?.agents ?? EMPTY_AGENTS;
  const messages = adapted?.messages ?? EMPTY_MESSAGES;
  const status = resolveDataStatus(props.status, !adapted || messages.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_COLLABORATION_STREAM_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatDate = props.formatDate ?? defaultStreamFormatDate;
  const selection = useStreamSelection(props, agents, messages);
  const [reply, setReply] = useState<StreamMessage | null>(null);
  const [file, setFile] = useState<{ message: StreamMessage; attachment: StreamAttachment } | null>(
    null,
  );
  const title = props.title ?? labels.defaultTitle;
  const label = props.task ? `${title} · ${props.task}` : title;
  const events = {
    agents,
    labels,
    formatDate,
    logos: props.logos,
    pick: selection.pick,
    reply: props.onSend ? setReply : undefined,
    preview: (message: StreamMessage, attachment: StreamAttachment) =>
      setFile({ message, attachment }),
  };
  return {
    agents,
    messages,
    status,
    labels,
    formatDate,
    selection,
    reply,
    setReply,
    file,
    setFile,
    label,
    events,
  };
}

function StreamDataRegion({
  props,
  view,
  live,
}: {
  props: CollaborationStreamBaseProps;
  view: ReturnType<typeof useStreamView>;
  live: boolean;
}) {
  return (
    <DataState
      status={view.status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      <StreamLog
        messages={view.messages}
        label={view.label}
        live={live}
        maxHeight={props.maxHeight ?? 520}
        selected={view.selection.selected}
        active={view.selection.active}
        events={view.events}
      />
    </DataState>
  );
}

export function CollaborationStream<TSource = CollaborationStreamData>(
  props: CollaborationStreamProps<TSource>,
) {
  const view = useStreamView(props);
  const live = props.live ?? false;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={view.status === "loading" || undefined}
      data-slot="collaboration-stream"
      data-status={view.status}
      className={cn(collaborationStreamVariants, props.className)}
    >
      <style>{streamMotion}</style>
      <StreamTabs
        label={view.label}
        agents={view.agents}
        live={live}
        active={view.selection.active}
        labels={view.labels}
        pick={view.selection.filter}
      />
      <StreamDataRegion props={props} view={view} live={live} />
      {props.onSend && (
        <StreamComposer
          agents={view.agents}
          reply={view.reply}
          labels={view.labels}
          onCancel={() => view.setReply(null)}
          onSend={props.onSend}
          placeholder={props.placeholder ?? view.labels.composerPlaceholder}
        />
      )}
      <StreamPreview
        agents={view.agents}
        message={view.file?.message}
        attachment={view.file?.attachment ?? null}
        labels={view.labels}
        formatDate={view.formatDate}
        onClose={() => view.setFile(null)}
      />
    </div>
  );
}
