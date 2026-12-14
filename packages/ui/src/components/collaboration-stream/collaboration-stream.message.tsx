import { cn } from "@matt-ui/utils";
import { MessageText, StreamDetail } from "./collaboration-stream.details.js";
import { StreamFileIcon, StreamMark, streamAgentName } from "./collaboration-stream.mark.js";
import type {
  CollaborationStreamProps,
  StreamAttachment,
  StreamMessage,
} from "./collaboration-stream.types.js";
import { streamButton, streamBubble, streamTray } from "./collaboration-stream.variants.js";

export interface StreamEvents extends Pick<CollaborationStreamProps, "agents" | "logos"> {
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
  const sender = streamAgentName(events.agents, message.from);
  const question = message.to === "you" && message.kind === "question";
  return (
    <div className="order-first flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
      <span className="truncate font-medium">{sender}</span>
      {message.kind === "handoff" && (
        <span className="rounded-sm bg-foreground/[.05] px-1.5 text-[11px] leading-[18px] text-muted-foreground">
          交接
        </span>
      )}
      {question && (
        <span className="rounded-sm bg-warning/10 px-1.5 text-[11px] leading-[18px] text-warning">
          待你回复
        </span>
      )}
      {question && events.reply && !message.typing && (
        <button
          type="button"
          tabIndex={current ? 0 : -1}
          aria-label={`回复${sender}`}
          className={cn(
            streamButton,
            "rounded-sm px-1.5 text-[11px] leading-[18px] text-muted-foreground hover:bg-foreground/[.06]",
          )}
          onClick={() => events.reply?.(message)}
        >
          回复
        </button>
      )}
      {message.at && (
        <span className="ml-auto pl-3 text-[12px] leading-4 text-muted-foreground tabular-nums">
          {message.at}
        </span>
      )}
    </div>
  );
}
function MessageTarget({ message, events, quoted, current }: MessageProps) {
  const { agents } = events;
  const recipient = streamAgentName(agents, message.to);
  const author = quoted && streamAgentName(agents, quoted.from);
  const tray = cn(
    streamTray,
    "order-first",
    message.from === "you" ? "bg-card" : "bg-foreground/[.04]",
  );
  const address = (
    <span className="flex max-w-full items-center gap-1.5 font-medium">
      {(!quoted || quoted.from === message.to) && (
        <>
          <span className="font-normal">发给</span>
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
      <span className="sr-only">查看原消息</span>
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
          aria-label={`打开 ${item.label}`}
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
  return (
    <button
      type="button"
      aria-label={[label, message.at, message.typing ? "正在输入" : message.text]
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
            <span data-slot="stream-typing">正在输入…</span>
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
export function StreamRow(props: MessageProps) {
  const { message, events, dimmed, selected } = props;
  const spawn = message.kind === "spawn";
  const from = streamAgentName(events.agents, message.from);
  const to = streamAgentName(events.agents, message.to);
  const label = `${from}${spawn ? " 启动了 " : " 发给 "}${to}`;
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
