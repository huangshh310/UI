import { useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { CheckCircle2, Clock, User, X } from "lucide-react";
import { MailPixelMark, SourceGlyph, teamColor } from "./agent-mailroom.art.js";
import { mailStateLabel, mailStateOf, resolveDestination } from "./agent-mailroom.model.js";
import { mailroomStates } from "./agent-mailroom.variants.js";
import type {
  AgentMailroomLabels,
  MailroomDispatcher,
  MailroomMail,
  MailroomTeam,
} from "./agent-mailroom.types.js";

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

function SenderMeta({ item, labels }: { item: MailroomMail; labels: AgentMailroomLabels }) {
  return (
    <div className="flex flex-col gap-2">
      <MetaRow label={labels.fieldSender}>
        <User aria-hidden="true" size={12} className="shrink-0 text-muted-foreground" />
        <span className="truncate">{item.from}</span>
      </MetaRow>
      {item.source ? (
        <MetaRow label={labels.fieldSource}>
          <SourceGlyph source={item.source} />
          <span className="truncate">{item.source.label}</span>
        </MetaRow>
      ) : null}
      {item.at ? (
        <MetaRow label={labels.fieldReceivedAt}>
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
  labels: AgentMailroomLabels;
}) {
  const { item, teams, dispatcher, labels } = props;
  const state = mailStateOf(item);
  const dest = resolveDestination(teams, item.to);
  const teamIndex = dest.team ? Math.max(0, teams.indexOf(dest.team)) : 0;
  const color = dest.isYou ? "var(--mr-rose)" : teamColor(dest.team, teamIndex);
  const assignee = dest.isYou ? { id: "you", name: labels.youTitle } : dest.agent;
  return (
    <div className="flex flex-col gap-2">
      <MetaRow label={labels.fieldStatus}>
        <CheckCircle2 aria-hidden="true" size={12} className="shrink-0 text-muted-foreground" />
        <span>{mailStateLabel(state, dest.isYou, labels)}</span>
      </MetaRow>
      {dest.team ? (
        <MetaRow label={labels.fieldTeam}>
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="truncate">{dest.team.name}</span>
        </MetaRow>
      ) : null}
      {assignee ? (
        <MetaRow label={labels.fieldAssignee}>
          <MailPixelMark id={assignee.id} color={color} size={12} />
          <span className="truncate">{assignee.name}</span>
        </MetaRow>
      ) : null}
      {item.why ? (
        <MetaRow label={labels.fieldReason}>
          <span className="truncate">{item.why}</span>
        </MetaRow>
      ) : null}
      <MetaRow label={labels.fieldDispatcher}>
        <MailPixelMark id={dispatcher.id} color="var(--mr-blue)" size={12} />
        <span className="truncate">{dispatcher.name}</span>
      </MetaRow>
    </div>
  );
}

function DialogTopBar({
  item,
  labels,
  onClose,
}: {
  item: MailroomMail;
  labels: AgentMailroomLabels;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        {item.source ? <SourceGlyph source={item.source} /> : null}
        {item.source ? <span>{item.source.label}</span> : null}
        {item.at ? <span>{item.at}</span> : null}
      </span>
      <button
        type="button"
        aria-label={labels.dialogClose}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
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

interface DialogProps {
  item: MailroomMail;
  teams: MailroomTeam[];
  dispatcher: MailroomDispatcher;
  labels: AgentMailroomLabels;
  onClose: () => void;
}

export function MailroomDialog({ item, teams, dispatcher, labels, onClose }: DialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useDialogDismiss(dialogRef, onClose);
  function keyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    trapTab(event, dialogRef.current);
  }
  return (
    <div data-mailroom-backdrop="" className={mailroomStates.backdrop}>
      <dialog
        open
        data-slot="agent-mailroom-dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
        className={mailroomStates.dialog}
        onKeyDown={keyDown}
      >
        <DialogTopBar item={item} labels={labels} onClose={onClose} />
        <h2 id={titleId} className="m-0 text-base font-semibold text-foreground">
          {item.subject}
        </h2>
        {item.body ? (
          <p className="m-0 text-[13px] leading-relaxed text-foreground/90">{item.body}</p>
        ) : null}
        <div className="grid grid-cols-1 gap-4 border-t border-border/75 pt-3.5 sm:grid-cols-2">
          <SenderMeta item={item} labels={labels} />
          <RoutingMeta item={item} teams={teams} dispatcher={dispatcher} labels={labels} />
        </div>
      </dialog>
    </div>
  );
}
