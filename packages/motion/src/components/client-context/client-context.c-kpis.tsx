"use client";

import { motion, useReducedMotion } from "motion/react";
import { computeSparklineGeometry } from "./client-context.a-model.js";
import type { ClientContextKpi, ClientContextStyleVariant } from "./client-context.types.js";
import {
  CLIENT_CONTEXT_SPARK_STROKE,
  clientContextKpiCardClass,
} from "./client-context.variants.js";

const SPARK_STROKE_PROPS = {
  fill: "none",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const ClientContextSparkline = ({
  kpi,
  variant,
  width = 58,
  height = 22,
  animate = false,
}: {
  kpi: Pick<ClientContextKpi, "series" | "tone">;
  variant: ClientContextStyleVariant;
  width?: number;
  height?: number;
  animate?: boolean;
}) => {
  const reduced = useReducedMotion();
  const geo = computeSparklineGeometry(kpi.series, width, height);
  const stroke =
    variant === "classic" ? CLIENT_CONTEXT_SPARK_STROKE[kpi.tone ?? "signal"] : "var(--ui-signal)";
  if (!geo.path) return null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      {animate && !reduced ? (
        <motion.path
          {...SPARK_STROKE_PROPS}
          d={geo.path}
          stroke={stroke}
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : (
        <path {...SPARK_STROKE_PROPS} d={geo.path} stroke={stroke} />
      )}
      <circle cx={geo.endX} cy={geo.endY} r={2.2} fill={stroke} />
    </svg>
  );
};

export interface ClientContextKpiGridProps {
  clientId: string;
  kpis: readonly ClientContextKpi[];
  variant: ClientContextStyleVariant;
  focusedKpiId: string | null;
  onToggleFocus: (kpiId: string) => void;
}

export const ClientContextKpiGrid = ({
  clientId,
  kpis,
  variant,
  focusedKpiId,
  onToggleFocus,
}: ClientContextKpiGridProps) => {
  const reduced = useReducedMotion();
  if (kpis.length === 0) return null;

  return (
    <div data-slot="client-context-kpis" className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
      {kpis.map((kpi, index) => {
        const focused = focusedKpiId === kpi.id;
        const dimmed = focusedKpiId !== null && !focused;
        return (
          <motion.button
            key={`${clientId}-${kpi.id}`}
            type="button"
            aria-pressed={focused}
            data-slot="client-context-kpi-card"
            data-kpi-id={kpi.id}
            onClick={() => onToggleFocus(kpi.id)}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: dimmed ? 0.45 : 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.24,
              delay: reduced ? 0 : index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={clientContextKpiCardClass(variant, focused, dimmed)}
          >
            <span className="truncate text-xs font-medium text-muted-foreground">{kpi.label}</span>
            <span className="flex w-full items-end justify-between gap-2">
              <span className="font-mono text-[19px] leading-none font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                {kpi.value}
              </span>
              <ClientContextSparkline kpi={kpi} variant={variant} animate />
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};
