import { cn } from "@matt-ui/utils";
import { Hash, Mail, MessageSquare, Phone, Ticket } from "lucide-react";
import { useId } from "react";
import { resolveAgentColor } from "./agent-router.a-model.js";
import type {
  RouterAgent,
  RouterChannel,
  RouterRequestStatus,
  TopologyComputed,
} from "./agent-router.types.js";
import { AR_COLORS } from "./agent-router.variants.js";

export interface ChannelGlyphProps {
  channel?: RouterChannel;
}

export function ChannelGlyph({ channel }: ChannelGlyphProps) {
  const cls = "shrink-0 text-muted-foreground";
  if (channel === "email") return <Mail aria-hidden="true" size={12} className={cls} />;
  if (channel === "chat") return <MessageSquare aria-hidden="true" size={12} className={cls} />;
  if (channel === "call") return <Phone aria-hidden="true" size={12} className={cls} />;
  if (channel === "slack") return <Hash aria-hidden="true" size={12} className={cls} />;
  return <Ticket aria-hidden="true" size={12} className={cls} />;
}

export interface LaneRingProps {
  busy: boolean;
  color: string;
  reducedMotion: boolean;
}

export function LaneRing({ busy, color, reducedMotion }: LaneRingProps) {
  if (!busy) {
    return (
      <span
        aria-hidden="true"
        className="size-4 shrink-0 rounded-full border-[1.5px] border-dashed border-border-strong"
      />
    );
  }
  return (
    <svg aria-hidden="true" width={16} height={16} viewBox="0 0 16 16" className="shrink-0">
      <circle cx={8} cy={8} r={6} fill="none" stroke="var(--ui-border)" strokeWidth={1.75} />
      <circle
        data-slot={reducedMotion ? undefined : "ar-lane-spin"}
        cx={8}
        cy={8}
        r={6}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeDasharray="14 26"
      />
    </svg>
  );
}

export interface AgentRouterWiresProps {
  specialists: readonly RouterAgent[];
  topo: TopologyComputed;
  focusedAgentId: string | null;
  reducedMotion: boolean;
}

const CANVAS_W = 760;
const CENTER_X = 380;
const INCOMING_BOTTOM_Y = 132;
const HUB_TOP_Y = 184;
const HUB_MID_Y = 250;
const HUB_RIGHT_X = 492;
const HUB_BOTTOM_Y = 316;
const BUS_MID_Y = 348;
const LANE_TOP_Y = 382;
const LANE_GAP = 16;

const laneCenterX = (index: number, count: number): number => {
  if (count <= 1) return CENTER_X;
  const colW = (CANVAS_W - (count - 1) * LANE_GAP) / count;
  return index * (colW + LANE_GAP) + colW / 2;
};

const buildOrthogonalPath = (x1: number, y1: number, x2: number, y2: number): string => {
  if (Math.abs(x1 - x2) < 2) return `M ${x1} ${y1} V ${y2}`;
  const dir = x2 > x1 ? 1 : -1;
  const r = Math.min(8, Math.abs(x2 - x1) / 2);
  return `M ${x1} ${y1} V ${BUS_MID_Y - r} Q ${x1} ${BUS_MID_Y} ${x1 + dir * r} ${BUS_MID_Y} H ${x2 - dir * r} Q ${x2} ${BUS_MID_Y} ${x2} ${BUS_MID_Y + r} V ${y2}`;
};

interface WirePortProps {
  cx: number;
  cy: number;
  stroke: string;
}

function WirePort({ cx, cy, stroke }: WirePortProps) {
  return <circle cx={cx} cy={cy} r={3} fill="var(--ui-card)" stroke={stroke} strokeWidth={1.75} />;
}

interface WirePathProps {
  d: string;
  color: string;
  active: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  maskId?: string;
}

function WirePath({ d, color, active, dimmed, reducedMotion, maskId }: WirePathProps) {
  const stroke = active ? color : "var(--ui-border-strong)";
  return (
    <g
      mask={maskId ? `url(#${maskId})` : undefined}
      className={cn("transition-opacity duration-200", dimmed && "opacity-20")}
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {active && !reducedMotion ? (
        <path
          data-slot="ar-beam"
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </g>
  );
}

interface EscalationDefsProps {
  gradId: string;
  maskId: string;
}

function EscalationDefs({ gradId, maskId }: EscalationDefsProps) {
  return (
    <defs>
      <linearGradient
        id={gradId}
        gradientUnits="userSpaceOnUse"
        x1={HUB_RIGHT_X}
        y1={HUB_MID_Y}
        x2={CANVAS_W - 14}
        y2={HUB_MID_Y}
      >
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="68%" stopColor="white" stopOpacity={0.95} />
        <stop offset="100%" stopColor="white" stopOpacity={0} />
      </linearGradient>
      <mask id={maskId} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse">
        <rect
          x={HUB_RIGHT_X}
          y={HUB_MID_Y - 12}
          width={CANVAS_W - HUB_RIGHT_X}
          height={24}
          fill={`url(#${gradId})`}
        />
      </mask>
    </defs>
  );
}

interface TrunkWiresProps {
  maskId: string;
  topActive: boolean;
  escActive: boolean;
  escDimmed: boolean;
  reducedMotion: boolean;
}

function TrunkWires({ maskId, topActive, escActive, escDimmed, reducedMotion }: TrunkWiresProps) {
  return (
    <>
      <WirePath
        d={`M ${CENTER_X} ${INCOMING_BOTTOM_Y} V ${HUB_TOP_Y}`}
        color={AR_COLORS.blue}
        active={topActive}
        dimmed={false}
        reducedMotion={reducedMotion}
      />
      <WirePort cx={CENTER_X} cy={INCOMING_BOTTOM_Y} stroke={AR_COLORS.blue} />
      <WirePort cx={CENTER_X} cy={HUB_TOP_Y} stroke={AR_COLORS.blue} />
      <WirePath
        d={`M ${HUB_RIGHT_X} ${HUB_MID_Y} H ${CANVAS_W - 14}`}
        color={AR_COLORS.amber}
        active={escActive}
        dimmed={escDimmed}
        reducedMotion={reducedMotion}
        maskId={maskId}
      />
      <WirePort
        cx={HUB_RIGHT_X}
        cy={HUB_MID_Y}
        stroke={escActive ? AR_COLORS.amber : AR_COLORS.blue}
      />
    </>
  );
}

interface SpecialistBranchesProps {
  specialists: readonly RouterAgent[];
  dispatchedStatus?: RouterRequestStatus;
  dispatchedAgentId?: string;
  focusedAgentId: string | null;
  reducedMotion: boolean;
}

function SpecialistBranches(props: SpecialistBranchesProps) {
  const { specialists, dispatchedStatus, dispatchedAgentId, focusedAgentId, reducedMotion } = props;
  return (
    <>
      {specialists.map((agent, index) => {
        const cx = laneCenterX(index, specialists.length);
        const color = resolveAgentColor(agent, index);
        const active = dispatchedStatus === "routed" && dispatchedAgentId === agent.id;
        const dimmed = Boolean(focusedAgentId && focusedAgentId !== agent.id);
        return (
          <g key={agent.id}>
            <WirePath
              d={buildOrthogonalPath(CENTER_X, HUB_BOTTOM_Y, cx, LANE_TOP_Y)}
              color={color}
              active={active}
              dimmed={dimmed}
              reducedMotion={reducedMotion}
            />
            <WirePort cx={cx} cy={LANE_TOP_Y} stroke={active ? color : AR_COLORS.blue} />
          </g>
        );
      })}
      <WirePort cx={CENTER_X} cy={HUB_BOTTOM_Y} stroke={AR_COLORS.blue} />
    </>
  );
}

export function AgentRouterWires({
  specialists,
  topo,
  focusedAgentId,
  reducedMotion,
}: AgentRouterWiresProps) {
  const uid = useId();
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `${safeUid}-esc-grad`;
  const maskId = `${safeUid}-esc-mask`;
  return (
    <svg
      aria-hidden="true"
      data-slot="ar-wires"
      viewBox="0 0 760 620"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 hidden h-[620px] w-full overflow-visible @[600px]/ar:block"
    >
      <EscalationDefs gradId={gradId} maskId={maskId} />
      <TrunkWires
        maskId={maskId}
        topActive={topo.incoming?.status === "routing"}
        escActive={topo.latest?.status === "escalated"}
        escDimmed={Boolean(focusedAgentId && focusedAgentId !== topo.humanId)}
        reducedMotion={reducedMotion}
      />
      <SpecialistBranches
        specialists={specialists}
        dispatchedStatus={topo.latest?.status}
        dispatchedAgentId={topo.latest?.agentId}
        focusedAgentId={focusedAgentId}
        reducedMotion={reducedMotion}
      />
    </svg>
  );
}
