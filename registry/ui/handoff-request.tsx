// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Globe, Inbox, Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** 状态文案与头像进出使用统一的缓出曲线 */
export const HOQ_EASE = [0.22, 1, 0.36, 1] as const;

export const HOQ_CHIP_SPRING = {
  type: "spring",
  stiffness: 480,
  damping: 30,
} as const;

export const HANDOFF_REQUEST_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-hoq-spin {
  to { transform: rotate(360deg); }
}
[data-slot="hoq-spin"] {
  animation: matt-hoq-spin 0.85s linear infinite;
  transform-origin: center;
}
}`;

export const hoqRootClass = (className?: string) =>
  cn(
    "relative box-border w-[360px] max-w-full @container/hoq font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const hoqCardClass = (surface: HandoffRequestSurface) =>
  cn(
    "relative flex flex-col gap-2.5 overflow-visible rounded-2xl bg-card p-3 text-card-foreground",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const hoqStateWrapClass = (surface: HandoffRequestSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const hoqChipButtonClass = (dimmed: boolean, raised: boolean, overflow = false) =>
  cn(
    "inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-full border border-border p-0 outline-none transition-[transform,opacity] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
    overflow
      ? "bg-muted text-[10px] leading-none font-medium text-muted-foreground tabular-nums"
      : "bg-card text-foreground",
    dimmed ? "opacity-40" : "opacity-100",
    raised ? "-translate-y-[3px] motion-reduce:translate-y-0" : "translate-y-0",
  );

export const hoqActionBtnClass = (isPrimary: boolean, busy: boolean) =>
  cn(
    "inline-flex h-7 min-w-[92px] shrink-0 appearance-none items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    busy ? "cursor-wait" : "cursor-pointer",
    isPrimary
      ? "border border-transparent bg-primary text-primary-foreground hover:bg-primary/90"
      : "border border-border-strong bg-card text-foreground hover:bg-accent",
  );

export const HOQ_CLS = {
  topRow: "flex h-6 items-center justify-between gap-2",
  topicPill:
    "inline-flex h-[22px] max-w-[180px] shrink-0 items-center gap-1.5 rounded-[6px] bg-info-soft px-2 text-xs leading-4 font-medium text-info",
  topicIconWrap: "inline-flex size-3.5 shrink-0 items-center justify-center",
  avatarList: "m-0 flex shrink-0 list-none items-center -space-x-1.5 p-0",
  avatarItem: "relative flex items-center justify-center",
  avatarTooltip:
    "pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-0.5 text-[11px] leading-4 font-medium text-primary-foreground shadow-sm",
  middleRow: "flex h-[22px] items-center",
  customerName:
    "m-0 min-w-0 flex-1 truncate text-[15px] leading-[22px] font-medium tracking-[-0.01em] text-foreground",
  bottomRow: "flex h-7 items-center justify-between gap-2",
  metaGroup: "flex min-w-0 flex-1 items-center gap-2 text-xs leading-4 text-muted-foreground",
  timerTrack: "relative inline-flex shrink-0 items-center overflow-hidden",
  timerText: "inline-flex shrink-0 items-center whitespace-nowrap tabular-nums",
  channelGroup: "inline-flex min-w-0 items-center gap-1",
  channelIcon: "inline-flex size-3.5 shrink-0 items-center justify-center",
  channelText: "truncate @max-[270px]/hoq:hidden",
  ticketText: "shrink-0 text-muted-foreground tabular-nums @max-[320px]/hoq:hidden",
} as const;
export type HandoffRequestSurface = "clean" | "classic";

export type HandoffChannelKind = "email" | "chat" | "phone" | "web" | "ticket";

export type HandoffActionPhase = "waiting" | "joining" | "taken" | "leaving";

export interface HandoffAgent {
  id?: string;
  name: string;
  icon?: ReactNode;
  color?: string;
}

export interface HandoffRequestData {
  customer: string;
  topic?: string;
  topicIcon?: ReactNode;
  agents?: readonly HandoffAgent[];
  waitSeconds?: number;
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
  ticket?: string;
}

export interface HandoffRequestLabels extends DataStateLabels {
  retry: string;
  defaultTopic: string;
  waitingPrefix: string;
  takenPrefix: string;
  takeOver: string;
  joining: string;
  handBack: string;
  leaving: string;
  humanName: string;
  agentsListLabel: string;
  overflowAgentsAria: (count: number, names: string) => string;
  joiningAnnouncement: (customer: string) => string;
  joinedAnnouncement: (customer: string) => string;
  leavingAnnouncement: (customer: string) => string;
  returnedAnnouncement: (customer: string) => string;
}

export interface HandoffRequestBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  customer?: string;
  topic?: string;
  topicIcon?: ReactNode;
  agents?: readonly HandoffAgent[];
  waitSeconds?: number;
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
  ticket?: string;
  surface?: HandoffRequestSurface;
  taken?: boolean;
  defaultTaken?: boolean;
  onTakeOver?: () => void | Promise<void>;
  onHandBack?: () => void | Promise<void>;
  labels?: Partial<HandoffRequestLabels>;
}

export type HandoffRequestProps<TSource = HandoffRequestData> = HandoffRequestBaseProps &
  DataSourceProps<HandoffRequestData, TSource>;
const HOQ_MAX_VISIBLE_AGENTS = 4;

const DEFAULT_HANDOFF_REQUEST_LABELS: HandoffRequestLabels = {
  loading: "加载中",
  empty: "暂无转人工请求",
  error: "转人工请求加载失败",
  retry: "重试",
  defaultTopic: "客户支持",
  waitingPrefix: "等待中",
  takenPrefix: "由你接待",
  takeOver: "立即接手",
  joining: "接入中",
  handBack: "交还智能体",
  leaving: "转交中",
  humanName: "你",
  agentsListLabel: "参与的智能体",
  overflowAgentsAria: (count: number, names: string) => `另外 ${count} 个智能体：${names}`,
  joiningAnnouncement: (customer: string) => `正在接入 ${customer} 的会话`,
  joinedAnnouncement: (customer: string) => `已接手 ${customer} 的会话`,
  leavingAnnouncement: (customer: string) => `正在将 ${customer} 的会话交还智能体`,
  returnedAnnouncement: (customer: string) => `已将 ${customer} 的会话交还智能体`,
};

const CHANNEL_KEYWORD_RULES: readonly {
  kind: HandoffChannelKind;
  keys: readonly string[];
}[] = [
  { kind: "email", keys: ["邮件", "mail"] },
  { kind: "chat", keys: ["会话", "聊天", "对话", "chat"] },
  { kind: "phone", keys: ["电话", "语音", "phone"] },
  { kind: "web", keys: ["网页", "门户", "web"] },
];

const hashHandoffSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 基于智能体标识生成左右对称的确定性 3×3 像素点阵 */
const buildHandoffPixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashHandoffSeed(seedKey || "handoff-agent");
  const cells = Array.from({ length: 9 }, () => false);

  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }

  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

const formatHandoffDuration = (seconds: number): string => {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const formatHandoffTicket = (ticket?: string): string => {
  if (!ticket) return "";
  const trimmed = ticket.trim();
  if (trimmed.length === 0) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
};

const inferHandoffChannelKind = (
  channel?: string,
  kind?: HandoffChannelKind,
): HandoffChannelKind => {
  if (kind) return kind;
  const text = (channel ?? "").toLowerCase();
  const matched = CHANNEL_KEYWORD_RULES.find((rule) => rule.keys.some((key) => text.includes(key)));
  return matched?.kind ?? "ticket";
};

const resolveHandoffButtonText = (
  phase: HandoffActionPhase,
  labels: HandoffRequestLabels,
): string => {
  const map: Record<HandoffActionPhase, string> = {
    waiting: labels.takeOver,
    joining: labels.joining,
    taken: labels.handBack,
    leaving: labels.leaving,
  };
  return map[phase];
};

const resolveHandoffAnnouncement = (
  nextTaken: boolean,
  pending: boolean,
  customer: string,
  labels: HandoffRequestLabels,
): string => {
  if (pending) {
    return nextTaken ? labels.joiningAnnouncement(customer) : labels.leavingAnnouncement(customer);
  }
  return nextTaken ? labels.joinedAnnouncement(customer) : labels.returnedAnnouncement(customer);
};

const buildHandoffScopeKey = (data: HandoffRequestData | undefined): string => {
  if (!data) return "empty";
  return `${data.customer}::${data.ticket ?? ""}::${data.waitSeconds ?? 0}`;
};

const isPromiseLike = (value: unknown): value is PromiseLike<void> =>
  value !== null &&
  (typeof value === "object" || typeof value === "function") &&
  "then" in value &&
  typeof (value as { then?: unknown }).then === "function";

interface HandoffDirectInputs {
  customer?: string;
  topic?: string;
  topicIcon?: ReactNode;
  agents?: readonly HandoffAgent[];
  waitSeconds?: number;
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
  ticket?: string;
}

const pickDefinedEntries = <T extends object>(source: T): Partial<T> => {
  const out: Partial<T> = {};
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      (out as Record<string, unknown>)[key] = value;
    }
  }
  return out;
};

const resolveHandoffRequestData = (
  direct: HandoffDirectInputs,
  adapted: HandoffRequestData | undefined,
): HandoffRequestData | undefined => {
  const merged = { ...adapted, ...pickDefinedEntries(direct) };
  if (!merged.customer || merged.customer.trim().length === 0) return undefined;
  return {
    ...merged,
    customer: merged.customer,
    agents: merged.agents ?? [],
    waitSeconds: merged.waitSeconds ?? 0,
  };
};

const omitHandoffRequestProps = (props: HandoffRequestProps<unknown>): ComponentProps<"div"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    customer: _c,
    topic: _tp,
    topicIcon: _ti,
    agents: _ag,
    waitSeconds: _ws,
    channel: _ch,
    channelKind: _ck,
    channelIcon: _ci,
    ticket: _tk,
    surface: _sf,
    taken: _t,
    defaultTaken: _dt,
    onTakeOver: _oto,
    onHandBack: _ohb,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
const PIXEL_CELL_POS = [1.4, 5.1, 8.8] as const;

function AgentPixelGridSvg({ seedKey, color }: { seedKey: string; color?: string }) {
  const cells = useMemo(() => buildHandoffPixelGrid(seedKey), [seedKey]);
  const fill = color ?? "var(--ui-palette-blue)";
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="hoq-agent-pixels"
      className="block size-3 shrink-0"
    >
      {cells.map((active, idx) =>
        active ? (
          <rect
            key={idx}
            x={PIXEL_CELL_POS[idx % 3]}
            y={PIXEL_CELL_POS[Math.floor(idx / 3)]}
            width={2.5}
            height={2.5}
            rx={0.55}
            fill={fill}
          />
        ) : null,
      )}
    </svg>
  );
}

function HumanPixelGridSvg() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="hoq-human-pixels"
      className="block size-3 shrink-0"
    >
      {PIXEL_CELL_POS.map((y, row) =>
        PIXEL_CELL_POS.map((x, col) => (
          <rect
            key={`${row}-${col}`}
            x={x}
            y={y}
            width={2.5}
            height={2.5}
            rx={0.55}
            fill="var(--ui-foreground)"
          />
        )),
      )}
    </svg>
  );
}

interface AvatarChipProps {
  chipKey: string;
  slot: string;
  label: string;
  ariaLabel?: string;
  dimmed: boolean;
  overflow?: boolean;
  hovered: boolean;
  tooltipId: string;
  zIndex: number;
  reducedMotion: boolean;
  animatedEntry?: boolean;
  onHoverChange: (key: string | null) => void;
  children: ReactNode;
}

function AvatarChip(p: AvatarChipProps) {
  const show = () => p.onHoverChange(p.chipKey);
  const hide = () => p.onHoverChange(null);
  const slideIn = p.animatedEntry && !p.reducedMotion;
  return (
    <motion.li
      layout={!p.reducedMotion}
      initial={slideIn ? { opacity: 0, x: -8, scale: 0.72 } : false}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={slideIn ? { opacity: 0, x: -8, scale: 0.72 } : { opacity: 0 }}
      transition={p.reducedMotion ? { duration: 0 } : HOQ_CHIP_SPRING}
      style={{ zIndex: p.hovered ? 25 : p.zIndex }}
      className={HOQ_CLS.avatarItem}
    >
      <button
        type="button"
        data-slot={p.slot}
        data-dimmed={p.dimmed ? "true" : "false"}
        aria-label={p.ariaLabel ?? p.label}
        aria-describedby={p.hovered ? p.tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={hoqChipButtonClass(p.dimmed, p.hovered, p.overflow)}
      >
        {p.children}
      </button>
      {p.hovered ? (
        <span
          id={p.tooltipId}
          role="tooltip"
          data-slot="hoq-chip-tooltip"
          className={HOQ_CLS.avatarTooltip}
        >
          {p.label}
        </span>
      ) : null}
    </motion.li>
  );
}

interface AgentChipListProps {
  visible: readonly HandoffAgent[];
  overflow: readonly HandoffAgent[];
  isTaken: boolean;
  hoveredKey: string | null;
  idPrefix: string;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
  onHoverChange: (key: string | null) => void;
}

function AgentChipList(p: AgentChipListProps) {
  const overflowNames = p.overflow.map((agent) => agent.name).join("、");
  return (
    <>
      {p.visible.map((agent, index) => {
        const key = agent.id ?? `${agent.name}-${index}`;
        const seed = agent.id ?? agent.name;
        return (
          <AvatarChip
            key={key}
            chipKey={key}
            slot="hoq-agent-chip"
            label={agent.name}
            dimmed={p.isTaken}
            hovered={p.hoveredKey === key}
            tooltipId={`${p.idPrefix}-agent-${index}`}
            zIndex={8 - index}
            reducedMotion={p.reducedMotion}
            onHoverChange={p.onHoverChange}
          >
            {agent.icon ?? <AgentPixelGridSvg seedKey={seed} color={agent.color} />}
          </AvatarChip>
        );
      })}
      {p.overflow.length > 0 ? (
        <AvatarChip
          chipKey="overflow"
          slot="hoq-overflow-chip"
          label={overflowNames}
          ariaLabel={p.labels.overflowAgentsAria(p.overflow.length, overflowNames)}
          dimmed={p.isTaken}
          overflow
          hovered={p.hoveredKey === "overflow"}
          tooltipId={`${p.idPrefix}-overflow`}
          zIndex={1}
          reducedMotion={p.reducedMotion}
          onHoverChange={p.onHoverChange}
        >
          +{p.overflow.length}
        </AvatarChip>
      ) : null}
    </>
  );
}

interface HandoffAvatarStackProps {
  agents: readonly HandoffAgent[];
  isTaken: boolean;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
}

function HandoffAvatarStack(p: HandoffAvatarStackProps) {
  const idPrefix = useId();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const visible = p.agents.slice(0, HOQ_MAX_VISIBLE_AGENTS);
  const overflow = p.agents.slice(HOQ_MAX_VISIBLE_AGENTS);
  if (!p.isTaken && visible.length === 0) return null;

  return (
    <ul
      aria-label={p.labels.agentsListLabel}
      data-slot="hoq-avatars"
      className={HOQ_CLS.avatarList}
    >
      <AnimatePresence initial={false}>
        {p.isTaken ? (
          <AvatarChip
            key="human"
            chipKey="human"
            slot="hoq-human-chip"
            label={p.labels.humanName}
            dimmed={false}
            hovered={hoveredKey === "human"}
            tooltipId={`${idPrefix}-human`}
            zIndex={10}
            reducedMotion={p.reducedMotion}
            animatedEntry
            onHoverChange={setHoveredKey}
          >
            <HumanPixelGridSvg />
          </AvatarChip>
        ) : null}
      </AnimatePresence>
      <AgentChipList
        visible={visible}
        overflow={overflow}
        isTaken={p.isTaken}
        hoveredKey={hoveredKey}
        idPrefix={idPrefix}
        labels={p.labels}
        reducedMotion={p.reducedMotion}
        onHoverChange={setHoveredKey}
      />
    </ul>
  );
}
const CHANNEL_ICON_MAP: Record<HandoffChannelKind, LucideIcon> = {
  email: Mail,
  chat: MessageCircle,
  phone: Phone,
  web: Globe,
  ticket: Inbox,
};

function HandoffTopicGlyph({ icon }: { icon?: ReactNode }) {
  if (icon) {
    return (
      <span className={HOQ_CLS.topicIconWrap} aria-hidden="true">
        {icon}
      </span>
    );
  }
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 14 14"
      aria-hidden="true"
      data-slot="hoq-topic-icon"
      className="block size-3.5 shrink-0"
    >
      <path
        d="M2.5 3.1A1.6 1.6 0 0 1 4.1 1.5h5.8a1.6 1.6 0 0 1 1.6 1.6v4.8a1.6 1.6 0 0 1-1.6 1.6H6.15L3.6 11.75a.55.55 0 0 1-.91-.41V9.5h-.19A1.6 1.6 0 0 1 2.5 7.9V3.1Z"
        fill="currentColor"
      />
      <rect x={4.6} y={4.2} width={4.8} height={1.05} rx={0.5} fill="var(--ui-card)" />
      <rect x={4.6} y={6.25} width={3.2} height={1.05} rx={0.5} fill="var(--ui-card)" />
    </svg>
  );
}

function HandoffChannelGlyph({
  channel,
  channelKind,
  channelIcon,
}: {
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
}) {
  if (channelIcon) {
    return (
      <span className={HOQ_CLS.channelIcon} aria-hidden="true">
        {channelIcon}
      </span>
    );
  }
  const Icon = CHANNEL_ICON_MAP[inferHandoffChannelKind(channel, channelKind)];
  return (
    <span className={HOQ_CLS.channelIcon} aria-hidden="true">
      <Icon size={13} strokeWidth={1.9} />
    </span>
  );
}

function HandoffSpinnerSvg() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="hoq-spinner"
      className="block size-3 shrink-0"
    >
      <circle
        cx={6}
        cy={6}
        r={4.25}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.25}
        strokeWidth={1.6}
      />
      <circle
        cx={6}
        cy={6}
        r={4.25}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray="8 20"
        data-slot="hoq-spin"
      />
    </svg>
  );
}

function HandoffTimerLabel({
  isTaken,
  formattedTime,
  labels,
  reducedMotion,
}: {
  isTaken: boolean;
  formattedTime: string;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
}) {
  const prefix = isTaken ? labels.takenPrefix : labels.waitingPrefix;
  return (
    <span className={HOQ_CLS.timerTrack} data-slot="hoq-timer">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={isTaken ? "taken" : "waiting"}
          initial={reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: HOQ_EASE }}
          className={HOQ_CLS.timerText}
        >
          {prefix} {formattedTime}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function HandoffChannelMeta({ data }: { data: HandoffRequestData }) {
  const ticketText = formatHandoffTicket(data.ticket);
  return (
    <>
      {data.channel || data.channelIcon ? (
        <span
          data-slot="hoq-channel"
          aria-label={data.channel}
          title={data.channel}
          className={HOQ_CLS.channelGroup}
        >
          <HandoffChannelGlyph
            channel={data.channel}
            channelKind={data.channelKind}
            channelIcon={data.channelIcon}
          />
          {data.channel ? <span className={HOQ_CLS.channelText}>{data.channel}</span> : null}
        </span>
      ) : null}
      {ticketText ? (
        <span data-slot="hoq-ticket" className={HOQ_CLS.ticketText}>
          {ticketText}
        </span>
      ) : null}
    </>
  );
}

function HandoffActionButton({
  phase,
  labels,
  onAction,
}: {
  phase: HandoffActionPhase;
  labels: HandoffRequestLabels;
  onAction: () => void;
}) {
  const busy = phase === "joining" || phase === "leaving";
  const isPrimary = phase === "waiting" || phase === "joining";
  return (
    <button
      type="button"
      data-slot="hoq-action-btn"
      data-phase={phase}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={onAction}
      className={hoqActionBtnClass(isPrimary, busy)}
    >
      {busy ? <HandoffSpinnerSvg /> : null}
      <span>{resolveHandoffButtonText(phase, labels)}</span>
    </button>
  );
}

interface HandoffRequestViewProps {
  data: HandoffRequestData;
  surface: HandoffRequestSurface;
  isTaken: boolean;
  phase: HandoffActionPhase;
  formattedTime: string;
  announcement: string;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
  onAction: () => void;
}

function HandoffRequestView(p: HandoffRequestViewProps) {
  const topicText = p.data.topic?.trim() || p.labels.defaultTopic;
  return (
    <section aria-label={p.data.customer} data-slot="hoq-card" className={hoqCardClass(p.surface)}>
      <div className={HOQ_CLS.topRow}>
        <span data-slot="hoq-topic" className={HOQ_CLS.topicPill}>
          <HandoffTopicGlyph icon={p.data.topicIcon} />
          <span className="truncate">{topicText}</span>
        </span>
        <HandoffAvatarStack
          agents={p.data.agents ?? []}
          isTaken={p.isTaken}
          labels={p.labels}
          reducedMotion={p.reducedMotion}
        />
      </div>
      <div className={HOQ_CLS.middleRow}>
        <h3 data-slot="hoq-customer" className={HOQ_CLS.customerName}>
          {p.data.customer}
        </h3>
      </div>
      <div className={HOQ_CLS.bottomRow}>
        <div className={HOQ_CLS.metaGroup}>
          <HandoffTimerLabel
            isTaken={p.isTaken}
            formattedTime={p.formattedTime}
            labels={p.labels}
            reducedMotion={p.reducedMotion}
          />
          <HandoffChannelMeta data={p.data} />
        </div>
        <HandoffActionButton phase={p.phase} labels={p.labels} onAction={p.onAction} />
      </div>
      <output className="sr-only" aria-live="polite">
        {p.announcement}
      </output>
    </section>
  );
}
interface HandoffClockState {
  scopeKey: string;
  isTaken: boolean;
  waitingDelta: number;
  takenSeconds: number;
}

const advanceHandoffClock = (
  prev: HandoffClockState,
  scopeKey: string,
  isTaken: boolean,
): HandoffClockState => {
  const same = prev.scopeKey === scopeKey;
  const waitingDelta = same ? prev.waitingDelta : 0;
  const takenSeconds = same ? prev.takenSeconds : 0;
  if (isTaken) {
    return {
      scopeKey,
      isTaken: true,
      waitingDelta,
      takenSeconds: same && prev.isTaken ? takenSeconds + 1 : 1,
    };
  }
  return { scopeKey, isTaken: false, waitingDelta: waitingDelta + 1, takenSeconds: 0 };
};

function useHandoffClock(active: boolean, isTaken: boolean, scopeKey: string, baseWait: number) {
  const [clock, setClock] = useState<HandoffClockState>({
    scopeKey,
    isTaken,
    waitingDelta: 0,
    takenSeconds: 0,
  });

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setClock((prev) => advanceHandoffClock(prev, scopeKey, isTaken));
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, isTaken, scopeKey]);

  const resetTakenClock = useCallback(() => {
    setClock((prev) => ({ ...prev, scopeKey, isTaken: false, takenSeconds: 0 }));
  }, [scopeKey]);

  const same = clock.scopeKey === scopeKey;
  const waitingTotal = baseWait + (same ? clock.waitingDelta : 0);
  const takenTotal = same && clock.isTaken && isTaken ? clock.takenSeconds : 0;
  return { displayedSeconds: isTaken ? takenTotal : waitingTotal, resetTakenClock };
}

interface TransitionOptions {
  taken?: boolean;
  defaultTaken?: boolean;
  customer: string;
  labels: HandoffRequestLabels;
  onTakeOver?: () => void | Promise<void>;
  onHandBack?: () => void | Promise<void>;
  resetTakenClock: () => void;
}

function useHandoffTransition(opt: TransitionOptions) {
  const { taken, defaultTaken, customer, labels, onTakeOver, onHandBack, resetTakenClock } = opt;
  const [internalTaken, setInternalTaken] = useState(Boolean(defaultTaken));
  const [pendingPhase, setPendingPhase] = useState<"joining" | "leaving" | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const mountedRef = useRef(true);
  const isControlled = taken !== undefined;
  const isTaken = taken ?? internalTaken;
  const phase: HandoffActionPhase = pendingPhase ?? (isTaken ? "taken" : "waiting");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const finish = useCallback(
    (nextTaken: boolean) => {
      resetTakenClock();
      if (!isControlled) setInternalTaken(nextTaken);
      setAnnouncement(resolveHandoffAnnouncement(nextTaken, false, customer, labels));
    },
    [customer, isControlled, labels, resetTakenClock],
  );

  const handleAction = useCallback(() => {
    if (pendingPhase !== null) return;
    const nextTaken = !isTaken;
    const result = nextTaken ? onTakeOver?.() : onHandBack?.();
    if (!isPromiseLike(result)) {
      finish(nextTaken);
      return;
    }
    setPendingPhase(nextTaken ? "joining" : "leaving");
    setAnnouncement(resolveHandoffAnnouncement(nextTaken, true, customer, labels));
    Promise.resolve(result).then(
      () => {
        if (!mountedRef.current) return;
        setPendingPhase(null);
        finish(nextTaken);
      },
      () => {
        if (mountedRef.current) setPendingPhase(null);
      },
    );
  }, [customer, finish, isTaken, labels, onHandBack, onTakeOver, pendingPhase]);

  return { isTaken, phase, announcement, handleAction };
}

function useHandoffModel<TSource>(props: HandoffRequestProps<TSource>) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<HandoffRequestData, TSource>(props);
  const resolved = resolveHandoffRequestData(props, adapted);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<HandoffRequestLabels>(
    () => ({ ...DEFAULT_HANDOFF_REQUEST_LABELS, ...props.labels }),
    [props.labels],
  );
  const clockRef = useRef<() => void>(() => {});
  const resetTakenClock = useCallback(() => clockRef.current(), []);
  const transition = useHandoffTransition({
    taken: props.taken,
    defaultTaken: props.defaultTaken,
    customer: resolved?.customer ?? "",
    labels,
    onTakeOver: props.onTakeOver,
    onHandBack: props.onHandBack,
    resetTakenClock,
  });
  const clock = useHandoffClock(
    status === "success" && resolved !== undefined,
    transition.isTaken,
    buildHandoffScopeKey(resolved),
    resolved?.waitSeconds ?? 0,
  );
  useEffect(() => {
    clockRef.current = clock.resetTakenClock;
  }, [clock.resetTakenClock]);

  return { surface, reducedMotion, resolved, status, labels, transition, clock };
}

export function HandoffRequest<TSource = HandoffRequestData>(props: HandoffRequestProps<TSource>) {
  const m = useHandoffModel(props);
  return (
    <div
      data-slot="handoff-request"
      data-surface={m.surface}
      data-status={m.status}
      data-phase={m.transition.phase}
      data-taken={m.transition.isTaken ? "true" : "false"}
      aria-busy={m.status === "loading" || undefined}
      className={hoqRootClass(props.className)}
      {...omitHandoffRequestProps(props as HandoffRequestProps<unknown>)}
    >
      <style>{HANDOFF_REQUEST_CSS}</style>
      <DataState
        status={m.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={3}
        className={hoqStateWrapClass(m.surface)}
      >
        {m.resolved ? (
          <HandoffRequestView
            data={m.resolved}
            surface={m.surface}
            isTaken={m.transition.isTaken}
            phase={m.transition.phase}
            formattedTime={formatHandoffDuration(m.clock.displayedSeconds)}
            announcement={m.transition.announcement}
            labels={m.labels}
            reducedMotion={m.reducedMotion}
            onAction={m.transition.handleAction}
          />
        ) : null}
      </DataState>
    </div>
  );
}
