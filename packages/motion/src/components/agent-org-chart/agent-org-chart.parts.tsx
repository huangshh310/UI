import { OrgAgentTile } from "./agent-org-chart.art.js";
import { orgStatusLabel, useOrgLabels } from "./agent-org-chart.context.js";
import type { OrgModel, ResolvedEscalation } from "./agent-org-chart.model.js";
import type { OrgEscalation, OrgTool } from "./agent-org-chart.types.js";
import { orgStates } from "./agent-org-chart.variants.js";

export function EscalationBox({
  item,
  color,
  onApprove,
  onReply,
}: {
  item: ResolvedEscalation;
  color: string;
  onApprove?: (esc: OrgEscalation) => void;
  onReply?: (esc: OrgEscalation) => void;
}) {
  const labels = useOrgLabels();
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-warning/10 p-3 ring-1 ring-warning/25">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-warning">
        <OrgAgentTile seed={item.from.id} color={color} size="xs" />
        <span>{labels.requestConfirm(item.from.name)}</span>
      </div>
      {item.escalation.label ? (
        <p className="text-[13px] font-medium leading-snug text-foreground">
          {item.escalation.label}
        </p>
      ) : null}
      {onApprove || onReply ? (
        <div className="flex items-center justify-end gap-2 pt-0.5">
          {onReply ? (
            <button
              type="button"
              onClick={() => onReply(item.escalation)}
              className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.reply}
            </button>
          ) : null}
          {onApprove ? (
            <button
              type="button"
              data-org-approve=""
              onClick={() => onApprove(item.escalation)}
              className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.approve}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface AgentSubListProps {
  title: string;
  ids: string[];
  model: OrgModel;
  colors: Map<string, string>;
}

export function AgentSubList({ title, ids, model, colors }: AgentSubListProps) {
  const labels = useOrgLabels();
  if (ids.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
      <div className="text-[11px] text-muted-foreground">{title}</div>
      {ids.map((id) => {
        const sub = model.byId.get(id);
        if (!sub) return null;
        const st = sub.effectiveStatus ?? "working";
        const tileColor = colors.get(id) ?? "var(--ui-palette-blue)";
        return (
          <div key={id} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <OrgAgentTile seed={id} color={tileColor} size="xs" />
              <span className="truncate font-medium text-foreground">{sub.node.name}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {sub.node.logo ? (
                <span
                  aria-hidden="true"
                  className="inline-flex size-3 items-center justify-center [&_svg]:size-3"
                >
                  {sub.node.logo}
                </span>
              ) : null}
              {st === "waiting" ? (
                <span className={orgStates.waitPill}>{orgStatusLabel(st, labels)}</span>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  {orgStatusLabel(st, labels)}
                </span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function AgentToolsGrid({ tools }: { tools: OrgTool[] }) {
  const labels = useOrgLabels();
  if (tools.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
      <div className="text-[11px] text-muted-foreground">{labels.toolsTitle}</div>
      <div className="grid grid-cols-2 gap-1.5">
        {tools.map((t) => (
          <span key={t.name} className="flex items-center gap-1.5 text-xs text-foreground">
            <span
              aria-hidden="true"
              className="inline-flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-3.5"
            >
              {t.logo ?? <span className="text-[9px] font-semibold">{t.name.slice(0, 1)}</span>}
            </span>
            <span className="truncate">{t.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
