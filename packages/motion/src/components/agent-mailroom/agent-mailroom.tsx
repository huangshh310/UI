"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { cn } from "@matt-ui/utils";
import { MailroomBoard } from "./agent-mailroom.board.js";
import { MailroomDialog } from "./agent-mailroom.dialog.js";
import { MailroomLines } from "./agent-mailroom.lines.js";
import {
  defaultDispatcher,
  dispatcherAnnouncement,
  partitionMail,
} from "./agent-mailroom.model.js";
import { DispatcherCard, InboxCard, YouCard } from "./agent-mailroom.top.js";
import { mailroomStates } from "./agent-mailroom.variants.js";
import type { AgentMailroomProps, MailroomMail } from "./agent-mailroom.types.js";

function useNarrow(root: RefObject<HTMLDivElement | null>): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const sync = () => {
      const width = host.getBoundingClientRect().width;
      if (width > 0) setNarrow(width < 640);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, [root]);
  return narrow;
}

function MailroomTopRow(props: {
  narrow: boolean;
  limit: number;
  dispatcher: NonNullable<AgentMailroomProps["dispatcher"]>;
  teams: AgentMailroomProps["teams"];
  buckets: ReturnType<typeof partitionMail>;
  onOpen: (item: MailroomMail, trigger: HTMLElement) => void;
}) {
  const { narrow, buckets, onOpen } = props;
  return (
    <div
      className={cn(
        "relative z-2 grid gap-4",
        narrow
          ? "grid-cols-1"
          : "grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.95fr)] items-start gap-6",
      )}
    >
      <div className={cn("min-w-0", narrow ? "order-2" : "order-1")}>
        <InboxCard items={buckets.inbox} limit={props.limit} onOpen={onOpen} />
      </div>
      <div className={cn("min-w-0", narrow ? "order-1" : "order-2")}>
        <DispatcherCard
          dispatcher={props.dispatcher}
          active={buckets.active}
          recent={buckets.recent}
          teams={props.teams}
          onOpen={onOpen}
        />
      </div>
      <div className={cn("min-w-0", narrow ? "order-3" : "order-3")}>
        <YouCard items={buckets.you} onOpen={onOpen} />
      </div>
    </div>
  );
}

export function AgentMailroom({
  mail,
  teams,
  dispatcher = defaultDispatcher,
  limit = 3,
  title = "智能体收发室",
  className,
  ...rest
}: AgentMailroomProps) {
  const root = useRef<HTMLDivElement>(null);
  const narrow = useNarrow(root);
  const [opened, setOpened] = useState<{ item: MailroomMail; trigger: HTMLElement } | null>(null);
  const buckets = useMemo(() => partitionMail(mail, teams), [mail, teams]);
  const open = (item: MailroomMail, trigger: HTMLElement) => setOpened({ item, trigger });
  const close = () => {
    opened?.trigger.focus();
    setOpened(null);
  };
  return (
    <div
      ref={root}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="group"
      aria-label={title}
      data-slot="agent-mailroom"
      className={cn(mailroomStates.shell, className)}
      {...rest}
    >
      <MailroomLines root={root} teams={teams} active={buckets.active} narrow={narrow} />
      <MailroomTopRow
        narrow={narrow}
        limit={limit}
        dispatcher={dispatcher}
        teams={teams}
        buckets={buckets}
        onOpen={open}
      />
      <div className="relative z-2">
        <MailroomBoard teams={teams} byTeam={buckets.byTeam} narrow={narrow} onOpen={open} />
      </div>
      {opened ? (
        <MailroomDialog item={opened.item} teams={teams} dispatcher={dispatcher} onClose={close} />
      ) : null}
      <span aria-live="polite" className="sr-only">
        {dispatcherAnnouncement(buckets.active, teams)}
      </span>
    </div>
  );
}
