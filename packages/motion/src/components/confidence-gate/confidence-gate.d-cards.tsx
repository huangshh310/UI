import { Mail, MessageSquare, Ticket, Webhook, Zap } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { HUMAN_PIXEL_CELLS, MODEL_PIXEL_CELLS } from "./confidence-gate.a-model.js";
import { GatePixelMark } from "./confidence-gate.c-plot.js";
import type {
  ConfidenceGateDecision,
  ConfidenceGateLabels,
  ConfidenceGateMetrics,
  ConfidenceGateRoute,
  ConfidenceGateSourceIcon,
  ConfidenceGateSurface,
  ConfidenceGateTarget,
  ConfidenceGateViewContext,
} from "./confidence-gate.types.js";
import { CGT_CLS, cgtCardClass, cgtScorePillClass } from "./confidence-gate.variants.js";

function SourceGlyph({ kind }: { kind?: ConfidenceGateSourceIcon }) {
  const cls = "size-3.5 text-foreground";
  if (kind === "chat") return <MessageSquare aria-hidden="true" className={cls} />;
  if (kind === "ticket") return <Ticket aria-hidden="true" className={cls} />;
  if (kind === "webhook") return <Webhook aria-hidden="true" className={cls} />;
  return <Mail aria-hidden="true" className={cls} />;
}

const pickText = (value: string | undefined, fallback: string): string => value ?? fallback;

const resolveIncomingFields = (
  decision: ConfidenceGateDecision | undefined,
  labels: ConfidenceGateLabels,
) => ({
  sourceName: pickText(decision?.sourceName, labels.defaultSourceName),
  arrived: pickText(decision?.arrivedLabel, labels.defaultArrived),
  title: pickText(decision?.title, labels.emptyDecisionTitle),
  body: pickText(decision?.body, labels.emptyDecisionBody),
  prediction: pickText(decision?.prediction, "intent: pending"),
  scoreText: decision ? decision.score.toFixed(2) : "—",
});

export interface GateIncomingCardProps {
  cardRef: RefObject<HTMLDivElement | null>;
  decision?: ConfidenceGateDecision;
  latestRoute: ConfidenceGateRoute;
  ctx: ConfidenceGateViewContext;
}

export function GateIncomingCard({ cardRef, decision, latestRoute, ctx }: GateIncomingCardProps) {
  const fields = resolveIncomingFields(decision, ctx.labels);
  const dotFill = latestRoute === "auto" ? "bg-palette-blue" : "bg-palette-pink";

  return (
    <div
      ref={cardRef}
      data-slot="cgt-incoming-card"
      className={`${cgtCardClass(ctx.surface)} p-3.5`}
    >
      <div className="flex items-center gap-2.5">
        <span className={CGT_CLS.iconBox}>
          <SourceGlyph kind={decision?.sourceIcon} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
            {fields.sourceName}
          </div>
          <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
            {fields.arrived}
          </div>
        </div>
      </div>

      <div className={CGT_CLS.eventBox}>
        <div className="truncate text-[13px] leading-5 font-semibold text-foreground">
          {fields.title}
        </div>
        <p className="mt-1 mb-0 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {fields.body}
        </p>
      </div>

      <div data-slot="cgt-prediction-bar" className={CGT_CLS.predictionBar}>
        <GatePixelMark cells={MODEL_PIXEL_CELLS} fillClass={dotFill} />
        <code className="min-w-0 flex-1 truncate font-mono text-[11px] leading-4 text-foreground">
          {fields.prediction}
        </code>
        <span
          data-slot="cgt-score-pill"
          data-route={latestRoute}
          className={cgtScorePillClass(latestRoute)}
        >
          {fields.scoreText}
        </span>
      </div>
    </div>
  );
}

interface GateTargetTileProps {
  cardRef: RefObject<HTMLDivElement | null>;
  slot: string;
  countSlot: string;
  title: string;
  subtitle: string;
  count: number;
  active: boolean;
  surface: ConfidenceGateSurface;
  iconWrapClass: string;
  icon: ReactNode;
}

function GateTargetTile({
  cardRef,
  slot,
  countSlot,
  title,
  subtitle,
  count,
  active,
  surface,
  iconWrapClass,
  icon,
}: GateTargetTileProps) {
  return (
    <div
      ref={cardRef}
      data-slot={slot}
      data-active={active ? "true" : "false"}
      className={`${cgtCardClass(surface, active)} flex items-center gap-2.5 p-3`}
    >
      <span className={iconWrapClass}>{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] leading-4 font-semibold text-foreground">{title}</div>
        <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
          {subtitle}
        </div>
      </div>
      <output data-slot={countSlot} className={CGT_CLS.countPill}>
        {count}
      </output>
    </div>
  );
}

export interface GateTargetsColumnProps {
  autoRef: RefObject<HTMLDivElement | null>;
  humanRef: RefObject<HTMLDivElement | null>;
  autoTarget?: ConfidenceGateTarget;
  humanTarget?: ConfidenceGateTarget;
  metrics: ConfidenceGateMetrics;
  latestRoute: ConfidenceGateRoute;
  ctx: ConfidenceGateViewContext;
}

export function GateTargetsColumn({
  autoRef,
  humanRef,
  autoTarget,
  humanTarget,
  metrics,
  latestRoute,
  ctx,
}: GateTargetsColumnProps) {
  const { labels, surface } = ctx;
  return (
    <div data-slot="cgt-targets" className="flex min-w-0 flex-col gap-3">
      <GateTargetTile
        cardRef={autoRef}
        slot="cgt-target-auto"
        countSlot="cgt-auto-count"
        title={pickText(autoTarget?.title, labels.autoExecuteLabel)}
        subtitle={pickText(autoTarget?.subtitle, labels.autoTargetSubtitle)}
        count={metrics.autoCount}
        active={latestRoute === "auto"}
        surface={surface}
        iconWrapClass={CGT_CLS.autoIconWrap}
        icon={<Zap aria-hidden="true" className="size-4" />}
      />
      <GateTargetTile
        cardRef={humanRef}
        slot="cgt-target-human"
        countSlot="cgt-human-count"
        title={pickText(humanTarget?.title, labels.humanReviewLabel)}
        subtitle={pickText(humanTarget?.subtitle, labels.humanTargetSubtitle)}
        count={metrics.humanCount}
        active={latestRoute === "human"}
        surface={surface}
        iconWrapClass={CGT_CLS.humanIconWrap}
        icon={<GatePixelMark cells={HUMAN_PIXEL_CELLS} fillClass="bg-palette-pink" />}
      />
    </div>
  );
}
