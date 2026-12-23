"use client";

import {
  AGENT_USAGE_CHART_H,
  AGENT_USAGE_CHART_W,
  AGENT_USAGE_PAD_L,
  AGENT_USAGE_PAD_R,
  type AgentUsageChartGeometry,
} from "./agent-usage-screen.a-chart-model.js";
import { formatAgentUsageCurrency } from "./agent-usage-screen.a-model.js";

interface UsageSvgSharedProps {
  geo: AgentUsageChartGeometry;
  currencySymbol: string;
  formatValue?: (val: number) => string;
}

const AgentUsageSvgGrid = ({ geo, currencySymbol, formatValue }: UsageSvgSharedProps) => (
  <>
    {geo.ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={AGENT_USAGE_PAD_L}
          x2={AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_R}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.55}
          strokeWidth={1}
        />
        <text
          x={AGENT_USAGE_PAD_L - 8}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
          className="font-mono tabular-nums"
        >
          {formatAgentUsageCurrency(tick.value, currencySymbol, formatValue)}
        </text>
      </g>
    ))}
    {geo.points.map((pt) => (
      <text
        key={pt.id}
        x={pt.x}
        y={AGENT_USAGE_CHART_H - 8}
        textAnchor="middle"
        fill="var(--ui-muted-foreground)"
        fontSize={10}
        className="font-mono tabular-nums"
      >
        {pt.dateLabel}
      </text>
    ))}
  </>
);

const AgentUsageSvgBaseline = ({
  budgetY,
  baselineTag,
  overBudget,
}: {
  budgetY: number;
  baselineTag: string;
  overBudget: boolean;
}) => {
  const stroke = overBudget ? "var(--ui-destructive)" : "var(--ui-warning)";
  return (
    <g data-slot="agent-usage-budget-baseline">
      <line
        x1={AGENT_USAGE_PAD_L}
        x2={AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_R}
        y1={budgetY}
        y2={budgetY}
        stroke={stroke}
        strokeWidth={1.75}
        strokeDasharray="6 4"
      />
      <text
        x={AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_R}
        y={Math.max(12, budgetY - 6)}
        textAnchor="end"
        fill={stroke}
        fontSize={10}
        fontWeight={600}
        className="font-mono tabular-nums"
      >
        {baselineTag}
      </text>
    </g>
  );
};

interface AgentUsageSvgSeriesProps {
  geo: AgentUsageChartGeometry;
  focusedPointId?: string;
  overBudget: boolean;
}

const AgentUsageSvgDots = ({ geo, focusedPointId, overBudget }: AgentUsageSvgSeriesProps) => {
  const projectedStroke = overBudget ? "var(--ui-destructive)" : "var(--ui-warning)";
  return (
    <>
      {geo.points.map((pt) => {
        const focused = pt.id === focusedPointId;
        const stroke = pt.isProjected ? projectedStroke : "var(--ui-primary)";
        return (
          <circle
            key={pt.id}
            cx={pt.x}
            cy={pt.y}
            r={focused ? 4.5 : 3}
            fill={focused ? stroke : "var(--ui-card)"}
            stroke={stroke}
            strokeWidth={1.75}
          />
        );
      })}
    </>
  );
};

const AgentUsageSvgSeries = ({ geo, focusedPointId, overBudget }: AgentUsageSvgSeriesProps) => {
  const projectedStroke = overBudget ? "var(--ui-destructive)" : "var(--ui-warning)";
  return (
    <g data-slot="agent-usage-cumulative-series">
      {geo.actualAreaPath && (
        <path d={geo.actualAreaPath} fill="var(--ui-primary)" fillOpacity={0.14} />
      )}
      {geo.actualLinePath && (
        <path
          d={geo.actualLinePath}
          fill="none"
          stroke="var(--ui-primary)"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {geo.projectedLinePath && (
        <path
          d={geo.projectedLinePath}
          fill="none"
          stroke={projectedStroke}
          strokeWidth={2}
          strokeDasharray="5 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <AgentUsageSvgDots geo={geo} focusedPointId={focusedPointId} overBudget={overBudget} />
    </g>
  );
};

export interface AgentUsageSvgFigureProps extends UsageSvgSharedProps {
  ariaLabel: string;
  baselineTag: string;
  focusedPointId?: string;
  overBudget: boolean;
}

export const AgentUsageSvgFigure = (props: AgentUsageSvgFigureProps) => (
  <figure aria-label={props.ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${AGENT_USAGE_CHART_W} ${AGENT_USAGE_CHART_H}`}
      className="h-60 w-full overflow-visible"
    >
      <AgentUsageSvgGrid
        geo={props.geo}
        currencySymbol={props.currencySymbol}
        formatValue={props.formatValue}
      />
      <AgentUsageSvgBaseline
        budgetY={props.geo.budgetY}
        baselineTag={props.baselineTag}
        overBudget={props.overBudget}
      />
      <AgentUsageSvgSeries
        geo={props.geo}
        focusedPointId={props.focusedPointId}
        overBudget={props.overBudget}
      />
    </svg>
  </figure>
);
