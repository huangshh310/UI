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
import { CheckCircle2, Clock, Inbox, LoaderCircle, Mail, User, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const mailroomStates = {
  shell:
    "@container [--mr-blue:var(--ui-info)] [--mr-rose:oklch(from_var(--ui-info,var(--info))_l_c_352)] relative box-border flex w-full min-w-0 flex-col gap-6 font-sans text-xs leading-4 text-foreground [&_*]:box-border",
  topCard:
    "relative flex min-w-0 flex-col gap-3 rounded-2xl bg-card p-3.5 text-card-foreground shadow-sm ring-1 ring-border/80",
  cardTitle: "m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground",
  cardSub: "truncate text-[11px] text-muted-foreground",
  countBadge:
    "ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground",
  rowButton:
    "m-0 flex h-7 w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 text-left font-sans text-xs text-foreground outline-none transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  activeSlot:
    "m-0 flex h-9 w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-muted/65 px-2.5 text-left font-sans text-xs text-foreground outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  column:
    "relative flex min-w-0 flex-col gap-2.5 rounded-2xl bg-muted/45 p-2.5 ring-1 ring-border/65 dark:bg-muted/35",
  mailCard:
    "m-0 flex min-h-[88px] w-full min-w-0 cursor-pointer appearance-none flex-col justify-between gap-2 rounded-xl border-0 bg-card p-3 text-left font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border/75 outline-none transition-[box-shadow,transform] duration-(--ui-duration-normal) hover:shadow-sm hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  backdrop:
    "absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-foreground/20 p-4 backdrop-blur-[1px] dark:bg-black/45",
  dialog:
    "relative m-0 flex max-h-[calc(100%-16px)] w-full max-w-[520px] flex-col gap-4 overflow-y-auto rounded-2xl border-0 bg-popover p-5 text-xs leading-5 text-popover-foreground shadow-2xl ring-1 ring-border outline-none",
};
export type MailroomState = "new" | "reading" | "routing" | "routed";

export interface MailroomSource {
  label: string;
  icon?: ReactNode;
}

export interface MailroomMail {
  id: string;
  from: string;
  subject: string;
  source?: MailroomSource;
  at?: string;
  state?: MailroomState;
  to?: string;
  why?: string;
  body?: string;
}

export interface MailroomAgent {
  id: string;
  name: string;
}

export interface MailroomTeam {
  id: string;
  name: string;
  color?: string;
  count?: number;
  agents: MailroomAgent[];
}

export interface MailroomDispatcher {
  id: string;
  name: string;
  role?: string;
}

export interface AgentMailroomData {
  mail: MailroomMail[];
  teams: MailroomTeam[];
  dispatcher?: MailroomDispatcher;
}

export interface AgentMailroomLabels extends DataStateLabels {
  defaultTitle: string;
  dispatcherName: string;
  dispatcherRole: string;
  inboxTitle: string;
  inboxSubtitle: string;
  inboxEmpty: string;
  inboxMore: (count: number) => string;
  dispatcherIdle: string;
  dispatcherWorking: string;
  dispatcherEmpty: string;
  dispatcherReading: string;
  dispatcherRoutingToYou: string;
  dispatcherRoutingToTeam: (name: string) => string;
  dispatcherTeamFallback: string;
  youTitle: string;
  youSubtitle: string;
  youEmpty: string;
  teamEmpty: string;
  stateNew: string;
  stateReading: string;
  stateRouting: string;
  stateRouted: string;
  stateNeedsYou: string;
  announceIdle: string;
  announceReading: (subject: string) => string;
  announceToYou: (subject: string) => string;
  announceToAgent: (agent: string, subject: string) => string;
  announceRouting: (subject: string) => string;
  dialogClose: string;
  fieldSender: string;
  fieldSource: string;
  fieldReceivedAt: string;
  fieldStatus: string;
  fieldTeam: string;
  fieldAssignee: string;
  fieldReason: string;
  fieldDispatcher: string;
}

export interface AgentMailroomBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  limit?: number;
  selectedMailId?: string | null;
  defaultSelectedMailId?: string | null;
  onSelectedMailIdChange?: (id: string | null) => void;
  onMailSelect?: (mail: MailroomMail | null) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentMailroomLabels>;
}

export type AgentMailroomProps<TSource = AgentMailroomData> = AgentMailroomBaseProps &
  DataSourceProps<AgentMailroomData, TSource>;
const teamPalette = [
  "var(--ui-palette-pink)",
  "var(--ui-palette-blue)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-amber)",
  "var(--ui-palette-purple)",
];

function teamColor(team: MailroomTeam | undefined, index: number): string {
  if (team?.color) return team.color;
  return teamPalette[index % teamPalette.length]!;
}

function hash(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

function MailPixelMark(props: { id: string; color?: string; size?: number; working?: boolean }) {
  const seed = hash(props.id);
  const size = props.size ?? 14;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 15 15"
      className="shrink-0 fill-current"
      style={{ color: props.color ?? "var(--mr-blue)" }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 1}
          y={Math.floor(i / 3) * 5 + 1}
          width="3.4"
          height="3.4"
          rx="0.7"
          opacity={(seed >> i) & 1 ? 1 : 0.22}
          className={cn(
            props.working && i === seed % 9 && "animate-pulse motion-reduce:animate-none",
          )}
        />
      ))}
    </svg>
  );
}

function SourceGlyph({ source }: { source?: MailroomSource }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5"
    >
      {source?.icon ?? <Mail size={13} />}
    </span>
  );
}
function TeamMailCard(props: {
  item: MailroomMail;
  team: MailroomTeam;
  color: string;
  reduced: boolean;
  onOpen: OpenMail;
}) {
  const { item, team } = props;
  const agent = team.agents.find((candidate) => candidate.id === item.to);
  return (
    <motion.button
      layout={!props.reduced}
      initial={props.reduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      type="button"
      data-slot="agent-mailroom-card"
      className={mailroomStates.mailCard}
      onClick={(event) => props.onOpen(item, event.currentTarget)}
    >
      <span className="flex min-w-0 items-start gap-2">
        <span className="mt-0.5">
          <SourceGlyph source={item.source} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[13px] font-semibold text-foreground">{item.subject}</span>
          <span className="truncate text-xs text-muted-foreground">{item.from}</span>
        </span>
      </span>
      <span className="flex min-w-0 items-center justify-between gap-2 pt-0.5 text-[11px] text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <MailPixelMark id={agent?.id ?? team.id} color={props.color} size={11} />
          <span className="truncate">{agent?.name ?? team.name}</span>
        </span>
        {item.at ? (
          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
            <Clock aria-hidden="true" size={11} />
            <span>{item.at}</span>
          </span>
        ) : null}
      </span>
      <span className="sr-only">，{team.name}</span>
    </motion.button>
  );
}

function TeamColumn(props: {
  team: MailroomTeam;
  index: number;
  items: MailroomMail[];
  reduced: boolean;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: OpenMail;
}) {
  const { team, items, labels } = props;
  const color = teamColor(team, props.index);
  const total = (team.count ?? 0) + items.length;
  return (
    <div data-slot="agent-mailroom-team" data-mr-team={team.id} className={mailroomStates.column}>
      <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
        <span className="inline-flex shrink-0 items-center gap-1" aria-hidden="true">
          {team.agents.slice(0, 3).map((agent) => (
            <MailPixelMark key={agent.id} id={agent.id} color={color} size={11} />
          ))}
        </span>
        <span className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {team.name}
        </span>
        <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">
          {formatMailCount(total, props.formatValue)}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {items.length === 0 ? (
          <div className="flex h-[88px] items-center justify-center rounded-xl border border-dashed border-border text-[11px] text-muted-foreground">
            {labels.teamEmpty}
          </div>
        ) : (
          items.map((item) => (
            <TeamMailCard
              key={item.id}
              item={item}
              team={team}
              color={color}
              reduced={props.reduced}
              onOpen={props.onOpen}
            />
          ))
        )}
      </div>
    </div>
  );
}

function MailroomBoard(props: {
  teams: MailroomTeam[];
  byTeam: Map<string, MailroomMail[]>;
  narrow: boolean;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: OpenMail;
}) {
  const reduced = Boolean(useReducedMotion());
  const cols = props.narrow
    ? "grid-cols-1"
    : props.teams.length === 2
      ? "grid-cols-2"
      : "grid-cols-3";
  return (
    <div data-slot="agent-mailroom-board" className={cn("grid gap-3.5", cols)}>
      {props.teams.map((team, index) => (
        <TeamColumn
          key={team.id}
          team={team}
          index={index}
          items={props.byTeam.get(team.id) ?? []}
          reduced={reduced}
          labels={props.labels}
          formatValue={props.formatValue}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}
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

function MailroomDialog({ item, teams, dispatcher, labels, onClose }: DialogProps) {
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
interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
}

interface LayoutBoxes {
  inbox?: Box;
  dispatcher?: Box;
  you?: Box;
  teams: Array<{ id: string; box: Box }>;
}

function measureBox(host: DOMRect, node: Element | null): Box | undefined {
  if (!node) return undefined;
  const r = node.getBoundingClientRect();
  return {
    left: r.left - host.left,
    right: r.right - host.left,
    top: r.top - host.top,
    bottom: r.bottom - host.top,
    cx: r.left - host.left + r.width / 2,
    cy: r.top - host.top + r.height / 2,
  };
}

function useMailroomBoxes(
  root: RefObject<HTMLElement | null>,
  teams: MailroomTeam[],
  narrow: boolean,
): LayoutBoxes {
  const [boxes, setBoxes] = useState<LayoutBoxes>({ teams: [] });
  useLayoutEffect(() => {
    if (narrow) return;
    const measure = () => {
      const el = root.current;
      if (!el) return;
      const host = el.getBoundingClientRect();
      const teamBoxes: Array<{ id: string; box: Box }> = [];
      for (const team of teams) {
        const box = measureBox(host, el.querySelector('[data-mr-team="' + team.id + '"]'));
        if (box) teamBoxes.push({ id: team.id, box });
      }
      setBoxes({
        inbox: measureBox(host, el.querySelector("[data-mr-inbox]")),
        dispatcher: measureBox(host, el.querySelector("[data-mr-dispatcher]")),
        you: measureBox(host, el.querySelector("[data-mr-you]")),
        teams: teamBoxes,
      });
    };
    const frame = requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined" || !root.current) {
      return () => cancelAnimationFrame(frame);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [root, teams, narrow]);
  return boxes;
}

function branchPath(x1: number, y1: number, x2: number, y2: number): string {
  if (Math.abs(x1 - x2) < 2) return `M ${x1} ${y1} V ${y2}`;
  const midY = y1 + (y2 - y1) * 0.52;
  const dir = x2 > x1 ? 1 : -1;
  const r = Math.min(6, Math.abs(x2 - x1) / 2, Math.abs(midY - y1));
  return `M ${x1} ${y1} V ${midY - r} Q ${x1} ${midY} ${x1 + dir * r} ${midY} H ${x2 - dir * r} Q ${x2} ${midY} ${x2} ${midY + r} V ${y2}`;
}

function Connector(props: {
  d: string;
  p1: [number, number];
  p2: [number, number];
  active: boolean;
  color: string;
  reduced: boolean;
}) {
  const stroke = props.active ? props.color : "var(--ui-border)";
  return (
    <g>
      <path d={props.d} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
      {props.active && !props.reduced ? (
        <motion.path
          d={props.d}
          fill="none"
          stroke={props.color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="12 160"
          initial={{ strokeDashoffset: 172 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.15, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        />
      ) : null}
      <circle
        cx={props.p1[0]}
        cy={props.p1[1]}
        r={3.2}
        fill="var(--ui-card)"
        stroke={stroke}
        strokeWidth={1.5}
      />
      <circle
        cx={props.p2[0]}
        cy={props.p2[1]}
        r={3.2}
        fill="var(--ui-card)"
        stroke={stroke}
        strokeWidth={1.5}
      />
    </g>
  );
}

function TeamBranches(props: {
  disp: Box;
  boxes: Array<{ id: string; box: Box }>;
  teams: MailroomTeam[];
  activeTeamId?: string;
  reduced: boolean;
}) {
  const count = props.boxes.length;
  return (
    <>
      {props.boxes.map(({ id, box }, index) => {
        const spread = count > 1 ? (index - (count - 1) / 2) * 52 : 0;
        const startX = props.disp.cx + spread;
        return (
          <Connector
            key={id}
            d={branchPath(startX, props.disp.bottom, box.cx, box.top)}
            p1={[startX, props.disp.bottom]}
            p2={[box.cx, box.top]}
            active={props.activeTeamId === id}
            color={teamColor(props.teams[index], index)}
            reduced={props.reduced}
          />
        );
      })}
    </>
  );
}

function TopConnectors(props: {
  boxes: LayoutBoxes;
  disp: Box;
  state?: ReturnType<typeof mailStateOf>;
  isYou: boolean;
  reduced: boolean;
}) {
  const { boxes, disp } = props;
  const portY = disp.top + 32;
  return (
    <>
      {boxes.inbox ? (
        <Connector
          d={`M ${boxes.inbox.right} ${portY} H ${disp.left}`}
          p1={[boxes.inbox.right, portY]}
          p2={[disp.left, portY]}
          active={props.state === "reading"}
          color="var(--mr-blue)"
          reduced={props.reduced}
        />
      ) : null}
      {boxes.you ? (
        <Connector
          d={`M ${disp.right} ${portY} H ${boxes.you.left}`}
          p1={[disp.right, portY]}
          p2={[boxes.you.left, portY]}
          active={props.state === "routing" && props.isYou}
          color="var(--mr-rose)"
          reduced={props.reduced}
        />
      ) : null}
    </>
  );
}

function MailroomLines(props: {
  root: RefObject<HTMLElement | null>;
  teams: MailroomTeam[];
  active?: MailroomMail;
  narrow: boolean;
}) {
  const reduced = Boolean(useReducedMotion());
  const boxes = useMailroomBoxes(props.root, props.teams, props.narrow);
  if (props.narrow || !boxes.dispatcher) return null;

  const state = props.active ? mailStateOf(props.active) : undefined;
  const dest = props.active ? resolveDestination(props.teams, props.active.to) : undefined;
  const disp = boxes.dispatcher;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible"
    >
      <TopConnectors
        boxes={boxes}
        disp={disp}
        state={state}
        isYou={Boolean(dest?.isYou)}
        reduced={reduced}
      />
      <TeamBranches
        disp={disp}
        boxes={boxes.teams}
        teams={props.teams}
        activeTeamId={state === "routing" ? dest?.team?.id : undefined}
        reduced={reduced}
      />
    </svg>
  );
}
type OpenMail = (item: MailroomMail, trigger: HTMLElement) => void;

const numberFormat = new Intl.NumberFormat();

export const DEFAULT_AGENT_MAILROOM_LABELS: AgentMailroomLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体收发室",
  dispatcherName: "分拣助手",
  dispatcherRole: "自动分拣每条请求",
  inboxTitle: "收件箱",
  inboxSubtitle: "邮件、会话与工单",
  inboxEmpty: "暂无待分拣请求",
  inboxMore: (count) => `还有 ${count} 条待分拣`,
  dispatcherIdle: "空闲",
  dispatcherWorking: "分拣中",
  dispatcherEmpty: "等待新请求进入分拣",
  dispatcherReading: "阅读中…",
  dispatcherRoutingToYou: "转交给你…",
  dispatcherRoutingToTeam: (name) => `发往 ${name}…`,
  dispatcherTeamFallback: "团队",
  youTitle: "待你处理",
  youSubtitle: "拿不准时交给你",
  youEmpty: "暂无待确认事项",
  teamEmpty: "等待分配请求",
  stateNew: "待分拣",
  stateReading: "阅读中",
  stateRouting: "分拣中",
  stateRouted: "已分拣",
  stateNeedsYou: "待你确认",
  announceIdle: "分拣助手空闲",
  announceReading: (subject) => `正在阅读：${subject}`,
  announceToYou: (subject) => `转交给你确认：${subject}`,
  announceToAgent: (agent, subject) => `正在发往 ${agent}：${subject}`,
  announceRouting: (subject) => `正在分拣：${subject}`,
  dialogClose: "关闭窗口",
  fieldSender: "发件人",
  fieldSource: "来源",
  fieldReceivedAt: "接收时间",
  fieldStatus: "状态",
  fieldTeam: "团队",
  fieldAssignee: "负责助手",
  fieldReason: "分拣依据",
  fieldDispatcher: "分拣员",
};

function formatMailCount(value: number, formatValue?: (value: number) => string): string {
  return formatValue ? formatValue(value) : numberFormat.format(value);
}

function resolveDispatcher(
  dispatcher: MailroomDispatcher | undefined,
  labels: AgentMailroomLabels,
): MailroomDispatcher {
  return (
    dispatcher ?? {
      id: "dispatcher",
      name: labels.dispatcherName,
      role: labels.dispatcherRole,
    }
  );
}

interface MailDestination {
  team?: MailroomTeam;
  agent?: MailroomAgent;
  isYou: boolean;
}

function resolveDestination(teams: MailroomTeam[], to: string | undefined): MailDestination {
  if (to === "you") return { isYou: true };
  if (!to) return { isYou: false };
  for (const team of teams) {
    const agent = team.agents.find((item) => item.id === to);
    if (agent) return { team, agent, isYou: false };
  }
  return { isYou: false };
}

function mailStateOf(item: MailroomMail): MailroomState {
  if (item.state) return item.state;
  return item.to ? "routed" : "new";
}

function mailStateLabel(
  state: MailroomState,
  isYou: boolean,
  labels: AgentMailroomLabels = DEFAULT_AGENT_MAILROOM_LABELS,
): string {
  if (state === "routed" && isYou) return labels.stateNeedsYou;
  return {
    new: labels.stateNew,
    reading: labels.stateReading,
    routing: labels.stateRouting,
    routed: labels.stateRouted,
  }[state];
}

interface MailroomBuckets {
  inbox: MailroomMail[];
  active?: MailroomMail;
  recent: MailroomMail[];
  you: MailroomMail[];
  byTeam: Map<string, MailroomMail[]>;
}

function partitionMail(mail: MailroomMail[], teams: MailroomTeam[]): MailroomBuckets {
  const inbox: MailroomMail[] = [];
  const routed: MailroomMail[] = [];
  const you: MailroomMail[] = [];
  const byTeam = new Map<string, MailroomMail[]>(teams.map((team) => [team.id, []]));
  let active: MailroomMail | undefined;

  for (const item of mail) {
    const state = mailStateOf(item);
    if (state === "new") {
      inbox.unshift(item);
      continue;
    }
    if (state === "reading" || state === "routing") {
      active = item;
      continue;
    }
    routed.unshift(item);
    const dest = resolveDestination(teams, item.to);
    if (dest.isYou) you.unshift(item);
    else if (dest.team) byTeam.get(dest.team.id)?.unshift(item);
  }

  return {
    inbox,
    active,
    recent: routed.slice(0, 2),
    you,
    byTeam,
  };
}

function dispatcherAnnouncement(
  active: MailroomMail | undefined,
  teams: MailroomTeam[],
  labels: AgentMailroomLabels = DEFAULT_AGENT_MAILROOM_LABELS,
): string {
  if (!active) return labels.announceIdle;
  const state = mailStateOf(active);
  if (state === "reading") return labels.announceReading(active.subject);
  const dest = resolveDestination(teams, active.to);
  if (dest.isYou) return labels.announceToYou(active.subject);
  if (dest.agent) return labels.announceToAgent(dest.agent.name, active.subject);
  return labels.announceRouting(active.subject);
}
function MailRowButton({ item, onOpen }: { item: MailroomMail; onOpen: OpenMail }) {
  return (
    <button
      type="button"
      className={mailroomStates.rowButton}
      onClick={(event) => onOpen(item, event.currentTarget)}
    >
      <SourceGlyph source={item.source} />
      <span className="min-w-0 flex-1 truncate">{item.subject}</span>
      {item.at ? (
        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{item.at}</span>
      ) : null}
    </button>
  );
}

interface InboxCardProps {
  items: MailroomMail[];
  limit: number;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: OpenMail;
}

function InboxCard({ items, limit, labels, formatValue, onOpen }: InboxCardProps) {
  const visible = items.slice(0, limit);
  const rest = Math.max(0, items.length - visible.length);
  return (
    <div data-slot="agent-mailroom-inbox" data-mr-inbox="" className={mailroomStates.topCard}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--mr-blue)/10 text-(--mr-blue)"
        >
          <Inbox size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={mailroomStates.cardTitle}>{labels.inboxTitle}</p>
          <p className={mailroomStates.cardSub}>{labels.inboxSubtitle}</p>
        </div>
        <span className={mailroomStates.countBadge}>
          {formatMailCount(items.length, formatValue)}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        {visible.length === 0 ? (
          <div className="flex h-7 items-center px-1.5 text-[11px] text-muted-foreground">
            {labels.inboxEmpty}
          </div>
        ) : (
          visible.map((item) => <MailRowButton key={item.id} item={item} onOpen={onOpen} />)
        )}
        {rest > 0 ? (
          <span className="px-1.5 pt-0.5 text-[11px] text-muted-foreground">
            {labels.inboxMore(rest)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function DispatcherStatus({
  active,
  labels,
}: {
  active?: MailroomMail;
  labels: AgentMailroomLabels;
}) {
  if (!active) {
    return (
      <span className="ml-auto inline-flex h-5 shrink-0 items-center rounded-full bg-muted px-2 text-[11px] font-medium text-muted-foreground">
        {labels.dispatcherIdle}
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
      {labels.dispatcherWorking}
    </span>
  );
}

function RecentRow(props: {
  item: MailroomMail;
  teams: MailroomTeam[];
  labels: AgentMailroomLabels;
  onOpen: OpenMail;
}) {
  const dest = resolveDestination(props.teams, props.item.to);
  const teamIndex = dest.team ? props.teams.indexOf(dest.team) : 0;
  const color = dest.isYou ? "var(--mr-rose)" : teamColor(dest.team, Math.max(0, teamIndex));
  const targetName = dest.isYou
    ? props.labels.youTitle
    : (dest.agent?.name ?? props.labels.stateRouted);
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
  labels: AgentMailroomLabels;
  onOpen: OpenMail;
}) {
  const { active, teams, labels } = props;
  if (!active) {
    return (
      <div className="flex h-9 items-center rounded-lg bg-muted/50 px-2.5 text-[11px] text-muted-foreground">
        {labels.dispatcherEmpty}
      </div>
    );
  }
  const state = mailStateOf(active);
  const dest = resolveDestination(teams, active.to);
  const routingHint = dest.isYou
    ? labels.dispatcherRoutingToYou
    : labels.dispatcherRoutingToTeam(dest.agent?.name ?? labels.dispatcherTeamFallback);
  const hint = state === "routing" ? routingHint : labels.dispatcherReading;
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

function DispatcherCard(props: {
  dispatcher: MailroomDispatcher;
  active?: MailroomMail;
  recent: MailroomMail[];
  teams: MailroomTeam[];
  labels: AgentMailroomLabels;
  onOpen: OpenMail;
}) {
  const { dispatcher, active, teams, labels } = props;
  return (
    <div
      data-slot="agent-mailroom-dispatcher"
      data-mr-dispatcher=""
      className={mailroomStates.topCard}
    >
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
        <DispatcherStatus active={active} labels={labels} />
      </div>
      <DispatcherActiveSlot active={active} teams={teams} labels={labels} onOpen={props.onOpen} />
      {props.recent.length > 0 ? (
        <div className="flex flex-col gap-0.5">
          {props.recent.map((item) => (
            <RecentRow
              key={item.id}
              item={item}
              teams={teams}
              labels={labels}
              onOpen={props.onOpen}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface YouCardProps {
  items: MailroomMail[];
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: OpenMail;
}

function YouCard({ items, labels, formatValue, onOpen }: YouCardProps) {
  return (
    <div data-slot="agent-mailroom-you" data-mr-you="" className={mailroomStates.topCard}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--mr-rose)/12"
        >
          <MailPixelMark id="you-inbox" color="var(--mr-rose)" size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={mailroomStates.cardTitle}>{labels.youTitle}</p>
          <p className={mailroomStates.cardSub}>{labels.youSubtitle}</p>
        </div>
        {items.length > 0 ? (
          <span className={mailroomStates.countBadge}>
            {formatMailCount(items.length, formatValue)}
          </span>
        ) : null}
      </div>
      {items.length === 0 ? (
        <div className="flex h-9 items-center gap-1.5 rounded-lg bg-muted/55 px-2.5 text-[11px] text-muted-foreground">
          <CheckCircle2 aria-hidden="true" size={13} />
          <span>{labels.youEmpty}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-0.5">
          {items.slice(0, 3).map((item) => (
            <MailRowButton key={item.id} item={item} onOpen={onOpen} />
          ))}
        </div>
      )}
    </div>
  );
}
function nativeSectionProps<TSource>(props: AgentMailroomProps<TSource>) {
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
    limit: _limit,
    selectedMailId: _selectedMailId,
    defaultSelectedMailId: _defaultSelectedMailId,
    onSelectedMailIdChange: _onSelectedMailIdChange,
    onMailSelect: _onMailSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useNarrow(root: RefObject<HTMLElement | null>): boolean {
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

function useMailSelection(
  mail: MailroomMail[],
  props: Pick<
    AgentMailroomBaseProps,
    "selectedMailId" | "defaultSelectedMailId" | "onSelectedMailIdChange" | "onMailSelect"
  >,
) {
  const controlled = props.selectedMailId !== undefined;
  const [innerId, setInnerId] = useState<string | null>(props.defaultSelectedMailId ?? null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const activeId = controlled ? props.selectedMailId : innerId;
  const selectedItem = useMemo(
    () => (activeId ? mail.find((item) => item.id === activeId) : undefined),
    [mail, activeId],
  );
  const open = useCallback(
    (item: MailroomMail, trigger: HTMLElement) => {
      triggerRef.current = trigger;
      if (!controlled) setInnerId(item.id);
      props.onSelectedMailIdChange?.(item.id);
      props.onMailSelect?.(item);
    },
    [controlled, props],
  );
  const close = useCallback(() => {
    triggerRef.current?.focus();
    triggerRef.current = null;
    if (!controlled) setInnerId(null);
    props.onSelectedMailIdChange?.(null);
    props.onMailSelect?.(null);
  }, [controlled, props]);
  return { selectedItem, open, close };
}

interface TopRowProps {
  narrow: boolean;
  limit: number;
  dispatcher: MailroomDispatcher;
  teams: MailroomTeam[];
  buckets: ReturnType<typeof partitionMail>;
  labels: AgentMailroomLabels;
  formatValue?: (value: number) => string;
  onOpen: (item: MailroomMail, trigger: HTMLElement) => void;
}

function MailroomTopRow({
  narrow,
  limit,
  dispatcher,
  teams,
  buckets,
  labels,
  formatValue,
  onOpen,
}: TopRowProps) {
  return (
    <div
      data-slot="agent-mailroom-top"
      className={cn(
        "relative z-2 grid gap-4",
        narrow
          ? "grid-cols-1"
          : "grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.95fr)] items-start gap-6",
      )}
    >
      <div className={cn("min-w-0", narrow ? "order-2" : "order-1")}>
        <InboxCard
          items={buckets.inbox}
          limit={limit}
          labels={labels}
          formatValue={formatValue}
          onOpen={onOpen}
        />
      </div>
      <div className={cn("min-w-0", narrow ? "order-1" : "order-2")}>
        <DispatcherCard
          dispatcher={dispatcher}
          active={buckets.active}
          recent={buckets.recent}
          teams={teams}
          labels={labels}
          onOpen={onOpen}
        />
      </div>
      <div className={cn("min-w-0", narrow ? "order-3" : "order-3")}>
        <YouCard items={buckets.you} labels={labels} formatValue={formatValue} onOpen={onOpen} />
      </div>
    </div>
  );
}

function MailroomContent(props: {
  root: RefObject<HTMLElement | null>;
  data: AgentMailroomData;
  baseProps: AgentMailroomBaseProps;
  labels: AgentMailroomLabels;
}) {
  const { root, data, baseProps, labels } = props;
  const narrow = useNarrow(root);
  const dispatcher = resolveDispatcher(data.dispatcher, labels);
  const buckets = useMemo(() => partitionMail(data.mail, data.teams), [data.mail, data.teams]);
  const { selectedItem, open, close } = useMailSelection(data.mail, baseProps);

  return (
    <>
      <MailroomLines root={root} teams={data.teams} active={buckets.active} narrow={narrow} />
      <MailroomTopRow
        narrow={narrow}
        limit={baseProps.limit ?? 3}
        dispatcher={dispatcher}
        teams={data.teams}
        buckets={buckets}
        labels={labels}
        formatValue={baseProps.formatValue}
        onOpen={open}
      />
      <div className="relative z-2">
        <MailroomBoard
          teams={data.teams}
          byTeam={buckets.byTeam}
          narrow={narrow}
          labels={labels}
          formatValue={baseProps.formatValue}
          onOpen={open}
        />
      </div>
      {selectedItem ? (
        <MailroomDialog
          item={selectedItem}
          teams={data.teams}
          dispatcher={dispatcher}
          labels={labels}
          onClose={close}
        />
      ) : null}
      <span aria-live="polite" className="sr-only">
        {dispatcherAnnouncement(buckets.active, data.teams, labels)}
      </span>
    </>
  );
}

export function AgentMailroom<TSource = AgentMailroomData>(props: AgentMailroomProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.mail.length === 0 && data.teams.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_MAILROOM_LABELS, ...props.labels }),
    [props.labels],
  );
  const root = useRef<HTMLElement>(null);
  const titleId = useId();
  const heading = props.title ?? labels.defaultTitle;

  return (
    <article
      ref={root}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-mailroom"
      data-status={status}
      className={cn(mailroomStates.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <header data-slot="agent-mailroom-header" className="relative z-2 flex items-center gap-2">
        <h2 id={titleId} className="m-0 text-sm font-semibold tracking-[-0.01em] text-foreground">
          {heading}
        </h2>
      </header>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {data ? (
          <MailroomContent root={root} data={data} baseProps={props} labels={labels} />
        ) : null}
      </DataState>
    </article>
  );
}
