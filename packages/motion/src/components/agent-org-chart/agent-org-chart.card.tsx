import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { OrgAgentTile, OrgAvatar } from "./agent-org-chart.art.js";
import { orgStatusLabel, useOrgLabels } from "./agent-org-chart.context.js";
import type { OrgMeta } from "./agent-org-chart.model.js";
import type { AgentOrgChartLabels } from "./agent-org-chart.types.js";
import { orgStates } from "./agent-org-chart.variants.js";

export interface OrgCardProps {
  meta: OrgMeta;
  colors: Map<string, string>;
  activeId: string;
  selected: boolean;
  dimmed: boolean;
  onFocusNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  onOpen: (id: string) => void;
  onKeyMove: (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function EscalationStrip({ meta, colors }: { meta: OrgMeta; colors: Map<string, string> }) {
  const labels = useOrgLabels();
  const first = meta.escalations[0]!;
  const color = colors.get(first.from.id) ?? "var(--ui-warning)";
  const label =
    meta.escalations.length === 1
      ? labels.requestConfirm(first.from.name)
      : labels.waitingCount(meta.escalations.length);
  return (
    <span className={cn(orgStates.cardFooter, "font-medium text-warning")}>
      <span className="flex min-w-0 items-center gap-1.5">
        <OrgAgentTile seed={first.from.id} color={color} size="xs" />
        <span className="truncate">{label}</span>
      </span>
      <ArrowRight aria-hidden="true" className="size-3 shrink-0" />
    </span>
  );
}

function PersonFooter({ meta, colors }: { meta: OrgMeta; colors: Map<string, string> }) {
  const labels = useOrgLabels();
  if (meta.escalations.length > 0) return <EscalationStrip meta={meta} colors={colors} />;
  if (meta.directPeople.length > 0) {
    return (
      <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
        <span className="flex items-center -space-x-1">
          {meta.directPeople.slice(0, 3).map((p) => (
            <OrgAvatar key={p.id} node={p} size="xs" className="rounded-full ring-1 ring-card" />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">
          {labels.managesPeople(meta.directPeople.length)}
        </span>
      </span>
    );
  }
  if (meta.ownedAgents.length > 0) {
    return (
      <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
        <span className="flex items-center gap-0.5">
          {meta.ownedAgents.slice(0, 3).map((a) => (
            <OrgAgentTile
              key={a.id}
              seed={a.id}
              color={colors.get(a.id) ?? "var(--ui-palette-blue)"}
              size="xs"
            />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">
          {labels.ownsAgents(meta.ownedAgents.length)}
        </span>
      </span>
    );
  }
  return (
    <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
      <span className="truncate">{labels.independent}</span>
    </span>
  );
}

function AgentFooter({ meta }: { meta: OrgMeta }) {
  const labels = useOrgLabels();
  const tools = meta.node.tools ?? [];
  const extra = Math.max(0, tools.length - 3);
  const status = meta.effectiveStatus ?? "working";
  return (
    <span className={orgStates.cardFooter}>
      <span className="flex min-w-0 items-center gap-1">
        {tools.length > 0 ? (
          <span className="flex items-center -space-x-1">
            {tools.slice(0, 3).map((t) => (
              <span key={t.name} aria-hidden="true" className={orgStates.toolTile} title={t.name}>
                {t.logo ?? <span className="text-[9px] font-semibold">{t.name.slice(0, 1)}</span>}
              </span>
            ))}
          </span>
        ) : null}
        {extra > 0 ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">+{extra}</span>
        ) : null}
      </span>
      {status === "waiting" ? (
        <span className={orgStates.waitPill}>{orgStatusLabel(status, labels)}</span>
      ) : (
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {orgStatusLabel(status, labels)}
        </span>
      )}
    </span>
  );
}

function CardBody({ meta, color }: { meta: OrgMeta; color: string }) {
  const labels = useOrgLabels();
  const { node } = meta;
  const isPerson = node.kind === "person";
  return (
    <span className={orgStates.cardBody}>
      {isPerson ? (
        <OrgAvatar node={node} size="md" alert={meta.escalations.length > 0} />
      ) : (
        <OrgAgentTile
          seed={node.id}
          color={color}
          size="md"
          alert={meta.effectiveStatus === "waiting"}
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] font-semibold text-foreground">{node.name}</span>
        {isPerson ? (
          <span className="truncate text-[11px] text-muted-foreground">
            {node.role ?? labels.defaultRole}
          </span>
        ) : (
          <span className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
            {node.logo ? (
              <span
                aria-hidden="true"
                className="inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3"
              >
                {node.logo}
              </span>
            ) : null}
            <span className="truncate">{node.model ?? labels.defaultModel}</span>
          </span>
        )}
      </span>
    </span>
  );
}

function cardExtraSr(meta: OrgMeta, labels: AgentOrgChartLabels): string {
  const parts: string[] = [];
  if (meta.node.tools?.length) {
    parts.push(labels.toolsSummary(meta.node.tools.map((t) => t.name).join("、")));
  }
  if (meta.escalations.length) {
    parts.push(
      labels.pendingSummary(
        meta.escalations.map((e) => e.escalation.label ?? e.from.name).join("；"),
      ),
    );
  }
  return parts.join("，");
}

export function OrgCard(props: OrgCardProps) {
  const { meta, colors, activeId, selected, dimmed } = props;
  const { node } = meta;
  const labels = useOrgLabels();
  const color = colors.get(node.id) ?? "var(--ui-palette-blue)";
  const extra = cardExtraSr(meta, labels);

  return (
    <button
      type="button"
      role="treeitem"
      data-org-node={node.id}
      aria-level={meta.depth + 1}
      aria-posinset={meta.posInSet}
      aria-setsize={meta.setSize}
      aria-expanded={selected}
      tabIndex={activeId === node.id ? 0 : -1}
      onFocus={() => props.onFocusNode(node.id)}
      onMouseEnter={() => props.onHoverNode(node.id)}
      onMouseLeave={() => props.onHoverNode(null)}
      onClick={() => props.onOpen(node.id)}
      onKeyDown={(e) => props.onKeyMove(node.id, e)}
      className={cn(
        orgStates.cardShell,
        meta.escalations.length > 0 ? orgStates.cardEscalated : orgStates.cardNormal,
        dimmed && "saturate-50 ring-border/40 bg-muted/25",
      )}
    >
      <CardBody meta={meta} color={color} />
      {node.kind === "person" ? (
        <PersonFooter meta={meta} colors={colors} />
      ) : (
        <AgentFooter meta={meta} />
      )}
      {extra ? <span className="sr-only">，{extra}</span> : null}
    </button>
  );
}
