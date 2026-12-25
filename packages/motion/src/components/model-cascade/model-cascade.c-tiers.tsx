import { cn } from "@matt-ui/utils";
import { CircleDollarSign, Clock, FileText, Folder, Inbox, Mail, Webhook } from "lucide-react";
import { motion } from "motion/react";
import type { RefObject } from "react";
import { formatCurrency, formatLatency, getTierPixelCells } from "./model-cascade.a-model.js";
import type {
  ModelCascadeLabels,
  ModelCascadeRequest,
  ModelCascadeSourceIcon,
  ModelCascadeTierStat,
  ModelCascadeViewContext,
} from "./model-cascade.types.js";
import {
  MCAS_CLS,
  MCAS_TONE_FILL,
  MCAS_TONE_ICON_BOX,
  MCAS_TONE_PILL,
  mcasCardClass,
} from "./model-cascade.variants.js";

export function CascadePixelMark({
  cells,
  fillClass,
}: {
  cells: readonly boolean[];
  fillClass: string;
}) {
  return (
    <span aria-hidden="true" className="grid size-3.5 shrink-0 grid-cols-3 gap-[1.5px]">
      {cells.map((on, idx) => (
        <span key={idx} className={cn("rounded-[0.5px]", on ? fillClass : "bg-transparent")} />
      ))}
    </span>
  );
}

function SourceGlyph({ kind }: { kind?: ModelCascadeSourceIcon }) {
  const cls = "size-3.5";
  if (kind === "mail") return <Mail aria-hidden="true" className={cls} />;
  if (kind === "inbox") return <Inbox aria-hidden="true" className={cls} />;
  if (kind === "webhook") return <Webhook aria-hidden="true" className={cls} />;
  if (kind === "file") return <FileText aria-hidden="true" className={cls} />;
  return <Folder aria-hidden="true" className={cls} />;
}

const pickText = (value: string | undefined, fallback: string): string => value ?? fallback;

const resolveIncomingFields = (
  request: ModelCascadeRequest | undefined,
  labels: ModelCascadeLabels,
) => ({
  sourceName: pickText(request?.sourceName, labels.defaultSourceName),
  arrived: pickText(request?.arrivedLabel, labels.defaultArrived),
  title: pickText(request?.title, labels.emptyRequestTitle),
  body: pickText(request?.body, labels.emptyRequestBody),
  output: pickText(request?.output, labels.pendingOutput),
});

function IncomingSettledBar({
  output,
  settledTier,
}: {
  output: string;
  settledTier?: ModelCascadeTierStat;
}) {
  const tone = settledTier?.tone ?? "blue";
  const cells = getTierPixelCells(settledTier?.kind ?? "model", settledTier?.index ?? 0);
  return (
    <div data-slot="mcas-settled-bar" className={MCAS_CLS.settledBar}>
      <CascadePixelMark cells={cells} fillClass={MCAS_TONE_FILL[tone]} />
      <code className="min-w-0 flex-1 truncate font-mono text-[11px] leading-4 text-foreground">
        {output}
      </code>
      {settledTier ? (
        <span
          data-slot="mcas-settled-pill"
          data-tier-id={settledTier.tier.id}
          data-tone={tone}
          className={MCAS_TONE_PILL[tone]}
        >
          {settledTier.tier.name}
        </span>
      ) : null}
    </div>
  );
}

export interface CascadeIncomingCardProps {
  cardRef: RefObject<HTMLElement | null>;
  request?: ModelCascadeRequest;
  settledTier?: ModelCascadeTierStat;
  ctx: ModelCascadeViewContext;
}

export function CascadeIncomingCard({
  cardRef,
  request,
  settledTier,
  ctx,
}: CascadeIncomingCardProps) {
  const fields = resolveIncomingFields(request, ctx.labels);

  return (
    <article
      ref={cardRef}
      data-slot="mcas-incoming-card"
      className={cn(MCAS_CLS.incomingSlot, mcasCardClass(ctx.surface), "p-3.5")}
    >
      <div className="flex items-center gap-2.5">
        <span className={MCAS_CLS.sourceIconBox}>
          <SourceGlyph kind={request?.sourceIcon} />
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

      <div className={MCAS_CLS.eventBox}>
        <div className="truncate text-[13px] leading-5 font-semibold text-foreground">
          {fields.title}
        </div>
        <p className="mt-1 mb-0 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {fields.body}
        </p>
      </div>

      <IncomingSettledBar output={fields.output} settledTier={settledTier} />
    </article>
  );
}

const formatTierCost = (stat: ModelCascadeTierStat, labels: ModelCascadeLabels): string =>
  stat.kind === "person"
    ? labels.costEachFormat(formatCurrency(stat.tier.costPer1k / 1000))
    : labels.costPer1kFormat(formatCurrency(stat.tier.costPer1k));

function TierMatrixStrip({
  stat,
  reducedMotion,
}: {
  stat: ModelCascadeTierStat;
  reducedMotion: boolean;
}) {
  const fillClass = MCAS_TONE_FILL[stat.tone];
  return (
    <div data-slot="mcas-tier-matrix" className={MCAS_CLS.matrixStrip}>
      {stat.squares.map((sq) =>
        sq.isLatest && !reducedMotion ? (
          <motion.span
            key={sq.id}
            data-slot="mcas-square"
            data-latest="true"
            initial={{ scale: 0.4, opacity: 0.25 }}
            animate={{ scale: 1, opacity: sq.opacity }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className={cn(MCAS_CLS.squareBase, fillClass)}
          />
        ) : (
          <span
            key={sq.id}
            data-slot="mcas-square"
            data-latest={sq.isLatest ? "true" : "false"}
            style={{ opacity: sq.opacity }}
            className={cn(MCAS_CLS.squareBase, fillClass)}
          />
        ),
      )}
    </div>
  );
}

export interface CascadeTierCardProps {
  stat: ModelCascadeTierStat;
  ctx: ModelCascadeViewContext;
  setRef: (el: HTMLElement | null) => void;
}

export function CascadeTierCard({ stat, ctx, setRef }: CascadeTierCardProps) {
  const { labels, surface, reducedMotion } = ctx;
  const cells = getTierPixelCells(stat.kind, stat.index);

  return (
    <article
      ref={setRef}
      data-slot="mcas-tier-card"
      data-tier-id={stat.tier.id}
      data-kind={stat.kind}
      data-tone={stat.tone}
      data-active={stat.active ? "true" : "false"}
      data-traversed={stat.traversed ? "true" : "false"}
      className={cn(MCAS_CLS.tierSlot, mcasCardClass(surface, stat.active, stat.tone), "p-3.5")}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className={MCAS_TONE_ICON_BOX[stat.tone]}>
            <CascadePixelMark cells={cells} fillClass={MCAS_TONE_FILL[stat.tone]} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
              {stat.tier.name}
            </div>
            <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
              {stat.tier.subtitle}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span data-slot="mcas-tier-latency" className={MCAS_CLS.metaPill}>
            <Clock aria-hidden="true" className="size-3 shrink-0" />
            {formatLatency(stat.tier.latencyMs)}
          </span>
          <span data-slot="mcas-tier-cost" className={MCAS_CLS.metaPill}>
            <CircleDollarSign aria-hidden="true" className="size-3 shrink-0" />
            {formatTierCost(stat, labels)}
          </span>
          <output data-slot="mcas-tier-share" className={MCAS_CLS.shareOutput}>
            {stat.sharePct}%
          </output>
        </div>
      </div>

      <TierMatrixStrip stat={stat} reducedMotion={reducedMotion} />
    </article>
  );
}
