"use client";

import { RouterModelLogo } from "./model-router.flow.js";
import { formatTokenPrice, resolveModelColor } from "./model-router.logic.js";
import { RollingValue } from "./model-router.roll.js";
import type { ModelRouterSurface, RouterModel } from "./model-router.types.js";

interface RouterTableProps {
  models: readonly RouterModel[];
  displayShares: Record<string, number>;
  surface: ModelRouterSurface;
  currencySymbol: string;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

interface RouterTableRowProps {
  model: RouterModel;
  index: number;
  share: number;
  showP95: boolean;
  currencySymbol: string;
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
  const { model, index, share, showP95, currencySymbol, isHovered, onEnter, onLeave } = props;
  const color = resolveModelColor(model, index);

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
          {model.p95.toFixed(2)} s
        </td>
      )}
      <td className="text-muted-foreground">{formatTokenPrice(model.cost, currencySymbol)}</td>
    </tr>
  );
}

export function RouterRoutesTable(props: RouterTableProps) {
  const { models, displayShares, surface, currencySymbol, hoveredId, onHoverChange } = props;
  const showP95 = surface === "clean";

  return (
    <table
      data-slot="model-router-table"
      data-hover={hoveredId ? "true" : undefined}
      className="mt-2 text-[12px]"
    >
      <thead>
        <tr className="text-muted-foreground">
          <th scope="col" className="text-foreground">
            路由
          </th>
          <th scope="col">占比</th>
          {showP95 && (
            <th scope="col" data-slot="model-router-p95">
              p95
            </th>
          )}
          <th scope="col">{currencySymbol} / 1K</th>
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
            currencySymbol={currencySymbol}
            isHovered={hoveredId === model.id}
            onEnter={() => onHoverChange(model.id)}
            onLeave={() => onHoverChange(null)}
          />
        ))}
      </tbody>
    </table>
  );
}
