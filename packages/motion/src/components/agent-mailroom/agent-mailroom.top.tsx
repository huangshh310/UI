import { CheckCircle2, Inbox, LoaderCircle } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { MailPixelMark, SourceGlyph, teamColor } from "./agent-mailroom.art.js";
import { mailStateOf, resolveDestination, type OpenMail } from "./agent-mailroom.model.js";
import { mailroomStates } from "./agent-mailroom.variants.js";
import type { MailroomDispatcher, MailroomMail, MailroomTeam } from "./agent-mailroom.types.js";

export function InboxCard(props: { items: MailroomMail[]; limit: number; onOpen: OpenMail }) {
  const visible = props.items.slice(0, props.limit);
  const rest = Math.max(0, props.items.length - visible.length);
  return (
    <div data-mr-inbox="" className={mailroomStates.topCard}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--mr-blue)/10 text-(--mr-blue)"
        >
          <Inbox size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={mailroomStates.cardTitle}>收件箱</p>
          <p className={mailroomStates.cardSub}>邮件、会话与工单</p>
        </div>
        <span className={mailroomStates.countBadge}>{props.items.length}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        {visible.length === 0 ? (
          <div className="flex h-7 items-center px-1.5 text-[11px] text-muted-foreground">
            暂无待分拣请求
          </div>
        ) : (
          visible.map((item) => (
            <button
              key={item.id}
              type="button"
              className={mailroomStates.rowButton}
              onClick={(event) => props.onOpen(item, event.currentTarget)}
            >
              <SourceGlyph source={item.source} />
              <span className="min-w-0 flex-1 truncate">{item.subject}</span>
              {item.at ? (
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                  {item.at}
                </span>
              ) : null}
            </button>
          ))
        )}
        {rest > 0 ? (
          <span className="px-1.5 pt-0.5 text-[11px] text-muted-foreground">
            还有 {rest} 条待分拣
          </span>
        ) : null}
      </div>
    </div>
  );
}

function DispatcherStatus({ active }: { active?: MailroomMail }) {
  if (!active) {
    return (
      <span className="ml-auto inline-flex h-5 shrink-0 items-center rounded-full bg-muted px-2 text-[11px] font-medium text-muted-foreground">
        空闲
      </span>
    );
  }
  return (
    <span className="ml-auto inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-(--mr-blue)/10 px-2 text-[11px] font-medium text-(--mr-blue)">
      <LoaderCircle
        aria-hidden="true"
        size={11}
        className="animate-spin motion-reduce:animate-none"
      />
      分拣中
    </span>
  );
}

function RecentRow(props: { item: MailroomMail; teams: MailroomTeam[]; onOpen: OpenMail }) {
  const dest = resolveDestination(props.teams, props.item.to);
  const teamIndex = dest.team ? props.teams.indexOf(dest.team) : 0;
  const color = dest.isYou ? "var(--mr-rose)" : teamColor(dest.team, Math.max(0, teamIndex));
  const targetName = dest.isYou ? "待你处理" : (dest.agent?.name ?? "已分拣");
  const markId = dest.isYou ? "you" : (dest.agent?.id ?? props.item.id);
  return (
    <button
      type="button"
      className={cn(mailroomStates.rowButton, "h-6 px-1 text-[11px]")}
      onClick={(event) => props.onOpen(props.item, event.currentTarget)}
    >
      <MailPixelMark id={markId} color={color} size={11} />
      <span className="shrink-0 font-medium text-foreground">{targetName}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{props.item.subject}</span>
    </button>
  );
}

function DispatcherActiveSlot(props: {
  active?: MailroomMail;
  teams: MailroomTeam[];
  onOpen: OpenMail;
}) {
  const { active, teams } = props;
  if (!active) {
    return (
      <div className="flex h-9 items-center rounded-lg bg-muted/50 px-2.5 text-[11px] text-muted-foreground">
        等待新请求进入分拣
      </div>
    );
  }
  const state = mailStateOf(active);
  const dest = resolveDestination(teams, active.to);
  const hint =
    state === "routing"
      ? dest.isYou
        ? "转交给你…"
        : "发往 " + (dest.agent?.name ?? "团队") + "…"
      : "阅读中…";
  return (
    <button
      type="button"
      className={mailroomStates.activeSlot}
      onClick={(event) => props.onOpen(active, event.currentTarget)}
    >
      <SourceGlyph source={active.source} />
      <span className="min-w-0 flex-1 truncate font-medium">{active.subject}</span>
      <span className="shrink-0 text-[11px] text-muted-foreground">{hint}</span>
    </button>
  );
}

export function DispatcherCard(props: {
  dispatcher: MailroomDispatcher;
  active?: MailroomMail;
  recent: MailroomMail[];
  teams: MailroomTeam[];
  onOpen: OpenMail;
}) {
  const { dispatcher, active, teams } = props;
  return (
    <div data-mr-dispatcher="" className={mailroomStates.topCard}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--mr-blue)/10"
        >
          <MailPixelMark
            id={dispatcher.id}
            color="var(--mr-blue)"
            size={15}
            working={Boolean(active)}
          />
        </span>
        <div className="min-w-0 flex-1">
          <p className={mailroomStates.cardTitle}>{dispatcher.name}</p>
          {dispatcher.role ? <p className={mailroomStates.cardSub}>{dispatcher.role}</p> : null}
        </div>
        <DispatcherStatus active={active} />
      </div>
      <DispatcherActiveSlot active={active} teams={teams} onOpen={props.onOpen} />
      {props.recent.length > 0 ? (
        <div className="flex flex-col gap-0.5">
          {props.recent.map((item) => (
            <RecentRow key={item.id} item={item} teams={teams} onOpen={props.onOpen} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function YouCard(props: { items: MailroomMail[]; onOpen: OpenMail }) {
  return (
    <div data-mr-you="" className={mailroomStates.topCard}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--mr-rose)/12"
        >
          <MailPixelMark id="you-inbox" color="var(--mr-rose)" size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={mailroomStates.cardTitle}>待你处理</p>
          <p className={mailroomStates.cardSub}>拿不准时交给你</p>
        </div>
        {props.items.length > 0 ? (
          <span className={mailroomStates.countBadge}>{props.items.length}</span>
        ) : null}
      </div>
      {props.items.length === 0 ? (
        <div className="flex h-9 items-center gap-1.5 rounded-lg bg-muted/55 px-2.5 text-[11px] text-muted-foreground">
          <CheckCircle2 aria-hidden="true" size={13} />
          <span>暂无待确认事项</span>
        </div>
      ) : (
        <div className="flex flex-col gap-0.5">
          {props.items.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              className={mailroomStates.rowButton}
              onClick={(event) => props.onOpen(item, event.currentTarget)}
            >
              <SourceGlyph source={item.source} />
              <span className="min-w-0 flex-1 truncate">{item.subject}</span>
              {item.at ? (
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                  {item.at}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
