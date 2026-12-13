import { useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { CheckCircle2, Clock, User, X } from "lucide-react";
import { MailPixelMark, SourceGlyph, teamColor } from "./agent-mailroom.art.js";
import { mailStateLabel, mailStateOf, resolveDestination } from "./agent-mailroom.model.js";
import { mailroomStates } from "./agent-mailroom.variants.js";
import type { MailroomDispatcher, MailroomMail, MailroomTeam } from "./agent-mailroom.types.js";

function MetaRow(props: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-2 text-xs">
      <span className="text-muted-foreground">{props.label}</span>
      <span className="inline-flex min-w-0 items-center gap-1.5 text-foreground">
        {props.children}
      </span>
    </div>
  );
}

function trapTab(event: ReactKeyboardEvent<HTMLDialogElement>, dialog: HTMLDialogElement | null) {
  if (event.key !== "Tab" || !dialog) return;
  const focusables = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
  if (focusables.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusables[0]!;
  const last = focusables[focusables.length - 1]!;
  if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function SenderMeta({ item }: { item: MailroomMail }) {
  return (
    <div className="flex flex-col gap-2">
      <MetaRow label="发件人">
        <User aria-hidden="true" size={12} className="shrink-0 text-muted-foreground" />
        <span className="truncate">{item.from}</span>
      </MetaRow>
      {item.source ? (
        <MetaRow label="来源">
          <SourceGlyph source={item.source} />
          <span className="truncate">{item.source.label}</span>
        </MetaRow>
      ) : null}
      {item.at ? (
        <MetaRow label="接收时间">
          <Clock aria-hidden="true" size={12} className="shrink-0 text-muted-foreground" />
          <span>{item.at}</span>
        </MetaRow>
      ) : null}
    </div>
  );
}

function RoutingMeta(props: {
  item: MailroomMail;
  teams: MailroomTeam[];
  dispatcher: MailroomDispatcher;
}) {
  const { item, teams, dispatcher } = props;
  const state = mailStateOf(item);
  const dest = resolveDestination(teams, item.to);
  const teamIndex = dest.team ? Math.max(0, teams.indexOf(dest.team)) : 0;
  const color = dest.isYou ? "var(--mr-rose)" : teamColor(dest.team, teamIndex);
  const assignee = dest.isYou ? { id: "you", name: "待你处理" } : dest.agent;
  return (
    <div className="flex flex-col gap-2">
      <MetaRow label="状态">
        <CheckCircle2 aria-hidden="true" size={12} className="shrink-0 text-muted-foreground" />
        <span>{mailStateLabel(state, dest.isYou)}</span>
      </MetaRow>
      {dest.team ? (
        <MetaRow label="团队">
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="truncate">{dest.team.name}</span>
        </MetaRow>
      ) : null}
      {assignee ? (
        <MetaRow label="负责助手">
          <MailPixelMark id={assignee.id} color={color} size={12} />
          <span className="truncate">{assignee.name}</span>
        </MetaRow>
      ) : null}
      {item.why ? (
        <MetaRow label="分拣依据">
          <span className="truncate">{item.why}</span>
        </MetaRow>
      ) : null}
      <MetaRow label="分拣员">
        <MailPixelMark id={dispatcher.id} color="var(--mr-blue)" size={12} />
        <span className="truncate">{dispatcher.name}</span>
      </MetaRow>
    </div>
  );
}

function DialogTopBar({ item, onClose }: { item: MailroomMail; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        {item.source ? <SourceGlyph source={item.source} /> : null}
        {item.source ? <span>{item.source.label}</span> : null}
        {item.at ? <span>{item.at}</span> : null}
      </span>
      <button
        type="button"
        aria-label="关闭窗口"
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onClose}
      >
        <X aria-hidden="true" size={14} />
      </button>
    </div>
  );
}

function useDialogDismiss(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    dialogRef.current?.focus();
    const onOutside = (event: PointerEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [dialogRef, onClose]);
}

export function MailroomDialog(props: {
  item: MailroomMail;
  teams: MailroomTeam[];
  dispatcher: MailroomDispatcher;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useDialogDismiss(dialogRef, props.onClose);
  function keyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      props.onClose();
      return;
    }
    trapTab(event, dialogRef.current);
  }
  return (
    <div data-mailroom-backdrop="" className={mailroomStates.backdrop}>
      <dialog
        open
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
        className={mailroomStates.dialog}
        onKeyDown={keyDown}
      >
        <DialogTopBar item={props.item} onClose={props.onClose} />
        <h2 id={titleId} className="m-0 text-base font-semibold text-foreground">
          {props.item.subject}
        </h2>
        {props.item.body ? (
          <p className="m-0 text-[13px] leading-relaxed text-foreground/90">{props.item.body}</p>
        ) : null}
        <div className="grid grid-cols-1 gap-4 border-t border-border/75 pt-3.5 sm:grid-cols-2">
          <SenderMeta item={props.item} />
          <RoutingMeta item={props.item} teams={props.teams} dispatcher={props.dispatcher} />
        </div>
      </dialog>
    </div>
  );
}
