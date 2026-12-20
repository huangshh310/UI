"use client";

import { RouterModelLogo } from "./model-router.flow.js";
import { formatTokenPrice, resolveModelColor } from "./model-router.logic.js";
import { RollingValue } from "./model-router.roll.js";
import type { RouterViewConfig } from "./model-router.state.js";
import type { RouterModel } from "./model-router.types.js";

interface RouterTableProps {
  models: readonly RouterModel[];
  displayShares: Record<string, number>;
  view: RouterViewConfig;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

interface RouterTableRowProps {
  model: RouterModel;
  index: number;
  share: number;
  showP95: boolean;
  view: RouterViewConfig;
  isHovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

function ShareMeterCell({ share, color }: { share: number; color: string }) {
  return (
    <td aria-label={`${share}%`}>
      <div className="inline-flex items-center justify-end gap-2">
        <span
          aria-hidden="true"
          data-slot="model-router-share-track"
          className="inline-block bg-muted"
        >
          <span
            data-slot="model-router-share-fill"
            style={{ width: `${share}%`, backgroundColor: color }}
          />
        </span>
        <RollingValue value={`${share}%`} className="font-medium text-foreground" />
      </div>
    </td>
  );
}

function RouterTableRow(props: RouterTableRowProps) {
  const { model, index, share, showP95, view, isHovered, onEnter, onLeave } = props;
  const color = resolveModelColor(model, index, view.palette);

  return (
    <tr
      data-on={isHovered ? "true" : undefined}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className="cursor-pointer"
    >
      <th scope="row" className="text-foreground">
        <div className="flex min-w-0 items-center gap-2">
          <RouterModelLogo model={model} color={color} />
          <span className="min-w-0 truncate text-[13px] font-medium" title={model.name}>
            {model.name}
          </span>
          {isHovered && model.provider && (
            <span className="shrink-0 text-[11px] text-muted-foreground">{model.provider}</span>
          )}
        </div>
      </th>
      <ShareMeterCell share={share} color={color} />
      {showP95 && (
        <td data-slot="model-router-p95" className="text-muted-foreground">
          {model.p95.toFixed(2)} {view.labels.latencyUnit}
        </td>
      )}
      <td className="text-muted-foreground">
        {formatTokenPrice(model.cost, view.currencySymbol, view.formatValue)}
      </td>
    </tr>
  );
}

export function RouterRoutesTable(props: RouterTableProps) {
  const { models, displayShares, view, hoveredId, onHoverChange } = props;
  const showP95 = view.surface === "clean";

  return (
    <table
      data-slot="model-router-table"
      data-hover={hoveredId ? "true" : undefined}
      className="mt-2 text-[12px]"
    >
      <thead>
        <tr className="text-muted-foreground">
          <th scope="col" className="text-foreground">
            {view.labels.routeColumn}
          </th>
          <th scope="col">{view.labels.shareColumn}</th>
          {showP95 && (
            <th scope="col" data-slot="model-router-p95">
              {view.labels.p95Column}
            </th>
          )}
          <th scope="col">{view.labels.costColumn(view.currencySymbol)}</th>
        </tr>
      </thead>
      <tbody>
        {models.map((model, index) => (
          <RouterTableRow
            key={model.id}
            model={model}
            index={index}
            share={displayShares[model.id] ?? 0}
            showP95={showP95}
            view={view}
            isHovered={hoveredId === model.id}
            onEnter={() => onHoverChange(model.id)}
            onLeave={() => onHoverChange(null)}
          />
        ))}
      </tbody>
    </table>
  );
}
