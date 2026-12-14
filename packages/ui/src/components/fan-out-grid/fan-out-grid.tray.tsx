/**
 * FanoutGrid 的底部状态图例与重试按钮。
 */
import { cn } from "@matt-ui/utils";
import { RefreshCw } from "lucide-react";
import type { FanoutGridSummary } from "./fan-out-grid.model.js";
import type { FanoutTaskStatus } from "./fan-out-grid.types.js";
import {
  FANOUT_GRID_LEGEND_STATUSES,
  FANOUT_GRID_STATUS_META,
  fanoutGridFoot,
  fanoutGridKey,
  fanoutGridKeyCount,
  fanoutGridLegend,
  fanoutGridRetry,
  fanoutGridSwatch,
} from "./fan-out-grid.variants.js";

interface FanoutGridTrayProps {
  summary: FanoutGridSummary;
  filter: FanoutTaskStatus | null;
  onToggleFilter: (status: FanoutTaskStatus) => void;
  failedIds: string[];
  onRetry?: (ids: string[]) => void;
}

export function FanoutGridTray(props: FanoutGridTrayProps) {
  const { summary, filter, onToggleFilter, failedIds, onRetry } = props;
  return (
    <div data-slot="fan-out-grid-foot" className={fanoutGridFoot}>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 状态计数分组是 WAI-ARIA group；fieldset 会引入表单联想
        role="group"
        aria-label="Show only"
        className={fanoutGridLegend}
      >
        {FANOUT_GRID_LEGEND_STATUSES.map((status) => {
          const meta = FANOUT_GRID_STATUS_META[status];
          const count = summary[status];
          return (
            <button
              key={status}
              type="button"
              data-slot="fan-out-grid-key"
              data-status={status}
              data-zero={count === 0 ? "" : undefined}
              aria-pressed={filter === status}
              className={fanoutGridKey}
              onClick={() => onToggleFilter(status)}
            >
              <span aria-hidden="true" className={cn(fanoutGridSwatch, meta.swatch)} />
              <span className={fanoutGridKeyCount}>{count}</span> {status}
            </button>
          );
        })}
      </div>
      {onRetry && failedIds.length > 0 && (
        <button
          type="button"
          data-slot="fan-out-grid-retry"
          className={fanoutGridRetry}
          onClick={() => onRetry(failedIds)}
        >
          <RefreshCw aria-hidden="true" />
          Retry failed
        </button>
      )}
    </div>
  );
}
