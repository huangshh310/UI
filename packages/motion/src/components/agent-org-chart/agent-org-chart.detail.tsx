import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, type RefObject } from "react";
import { OrgAgentTile, OrgAvatar } from "./agent-org-chart.art.js";
import { orgStatusLabel, type OrgMeta, type OrgModel } from "./agent-org-chart.model.js";
import { AgentSubList, AgentToolsGrid, EscalationBox } from "./agent-org-chart.parts.js";
import type { OrgEscalation } from "./agent-org-chart.types.js";
import { orgStates } from "./agent-org-chart.variants.js";

export interface OrgDetailProps {
  root: RefObject<HTMLElement | null>;
  meta: OrgMeta;
  model: OrgModel;
  colors: Map<string, string>;
  anchor: { x: number; y: number; above: boolean };
  onApprove?: (escalation: OrgEscalation) => void;
  onReply?: (escalation: OrgEscalation) => void;
  onClose: () => void;
}

function useOrgDialogFocus(
  panelRef: RefObject<HTMLDialogElement | null>,
  root: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const target =
      panelRef.current?.querySelector<HTMLButtonElement>("[data-org-approve]") ?? panelRef.current;
    target?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    const onPointer = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node || panelRef.current?.contains(node)) return;
      if (root.current?.contains(node) && (node as HTMLElement).closest?.("[data-org-node]"))
        return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panelRef, root, onClose]);
}

function PersonDetailBody(
  props: Pick<OrgDetailProps, "meta" | "model" | "colors" | "onApprove" | "onReply">,
) {
  const { meta, model, colors, onApprove, onReply } = props;
  const parent = meta.parentId ? model.byId.get(meta.parentId)?.node : undefined;
  return (
    <div className="flex flex-col gap-3">
      {meta.escalations.map((item) => (
        <EscalationBox
          key={item.escalation.id}
          item={item}
          color={colors.get(item.from.id) ?? "var(--ui-warning)"}
          onApprove={onApprove}
          onReply={onReply}
        />
      ))}
      {parent ? (
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs">
          <span className="text-muted-foreground">汇报给</span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <OrgAvatar node={parent} size="xs" />
            <span>{parent.name}</span>
          </span>
        </div>
      ) : null}
      <AgentSubList
        title={`负责 ${meta.ownedAgents.length} 个智能体`}
        ids={meta.ownedAgents.map((a) => a.id)}
        model={model}
        colors={colors}
      />
    </div>
  );
}

function AgentDetailBody({
  meta,
  model,
  colors,
}: Pick<OrgDetailProps, "meta" | "model" | "colors">) {
  const subIds = meta.children.filter((id) => model.byId.get(id)?.node.kind === "agent");
  return (
    <div className="flex flex-col gap-3">
      {meta.owner ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">负责人</span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <OrgAvatar node={meta.owner} size="xs" />
            <span>{meta.owner.name}</span>
          </span>
        </div>
      ) : null}
      {meta.node.task ? (
        <div className="flex items-start justify-between gap-3 text-xs">
          <span className="shrink-0 text-muted-foreground">当前</span>
          <span className="text-right leading-snug text-foreground">{meta.node.task}</span>
        </div>
      ) : null}
      <AgentToolsGrid tools={meta.node.tools ?? []} />
      <AgentSubList
        title={`${subIds.length} 个子智能体`}
        ids={subIds}
        model={model}
        colors={colors}
      />
    </div>
  );
}

function DetailSubtitle({ meta }: { meta: OrgMeta }) {
  const { node } = meta;
  if (node.kind === "person") {
    return (
      <span className="truncate text-xs text-muted-foreground">{node.role ?? "团队成员"}</span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground">
      {node.logo ? (
        <span
          aria-hidden="true"
          className="inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3"
        >
          {node.logo}
        </span>
      ) : null}
      <span className="truncate">{node.model ?? "智能体"}</span>
    </span>
  );
}

function DetailHeader({
  meta,
  color,
  titleId,
  onClose,
}: {
  meta: OrgMeta;
  color: string;
  titleId: string;
  onClose: () => void;
}) {
  const st = meta.effectiveStatus;
  const stCls =
    st === "waiting"
      ? orgStates.waitPill
      : "rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground";
  return (
    <div className="mb-3 flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {meta.node.kind === "person" ? (
          <OrgAvatar node={meta.node} size="md" alert={meta.escalations.length > 0} />
        ) : (
          <OrgAgentTile seed={meta.node.id} color={color} size="md" alert={st === "waiting"} />
        )}
        <div className="flex min-w-0 flex-col">
          <h3 id={titleId} className="truncate text-sm font-semibold text-foreground">
            {meta.node.name}
          </h3>
          <DetailSubtitle meta={meta} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {st ? <span className={stCls}>{orgStatusLabel(st)}</span> : null}
        <button type="button" aria-label="关闭详情" onClick={onClose} className={orgStates.iconBtn}>
          <X aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

export function OrgDetail(props: OrgDetailProps) {
  const { meta, model, colors, anchor, onClose, root } = props;
  const panelRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reduced = useReducedMotion();
  useOrgDialogFocus(panelRef, root, onClose);
  const color = colors.get(meta.node.id) ?? "var(--ui-primary)";

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: anchor.above ? 4 : -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14 }}
      className="absolute z-30"
      style={{
        left: anchor.x,
        top: anchor.y,
        transform: anchor.above ? "translate(-50%, -100%)" : "translateX(-50%)",
      }}
    >
      <dialog
        ref={panelRef}
        open
        aria-labelledby={titleId}
        tabIndex={-1}
        className={orgStates.dialog}
      >
        <DetailHeader meta={meta} color={color} titleId={titleId} onClose={onClose} />
        {meta.node.kind === "person" ? (
          <PersonDetailBody
            meta={meta}
            model={model}
            colors={colors}
            onApprove={props.onApprove}
            onReply={props.onReply}
          />
        ) : (
          <AgentDetailBody meta={meta} model={model} colors={colors} />
        )}
      </dialog>
    </motion.div>
  );
}
