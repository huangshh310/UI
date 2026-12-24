"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { ChevronDown } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { type RefObject, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  buildCollapsedAria,
  buildCollapsedStack,
  countAgentStates,
  DEFAULT_AGENT_GROUP_LABELS,
  omitAgentGroupProps,
  resolveAgentGroupData,
  resolveAgentState,
} from "./agent-group.a-model.js";
import { GroupAgentFace } from "./agent-group.b-avatar.js";
import { AgentGroupOpenPanel } from "./agent-group.c-open.js";
import type {
  AgentGroupData,
  AgentGroupLabels,
  AgentGroupProps,
  AgentGroupSurface,
  GroupAgent,
  OpenPanelContext,
} from "./agent-group.types.js";
import {
  AGENT_GROUP_CSS,
  AGP_SPRING,
  agpPillClass,
  agpRootClass,
  agpStateWrapClass,
} from "./agent-group.variants.js";

interface PillAvatarStackProps {
  visible: readonly GroupAgent[];
  idPrefix: string;
  reducedMotion: boolean;
}

function PillAvatarStack({ visible, idPrefix, reducedMotion }: PillAvatarStackProps) {
  return (
    <span className="flex items-center -space-x-2">
      {visible.map((agent, idx) => (
        <GroupAgentFace
          key={agent.id}
          agent={agent}
          size={30}
          stacked
          layoutId={`${idPrefix}-avatar-${agent.id}`}
          live={resolveAgentState(agent.state) === "working"}
          reducedMotion={reducedMotion}
          zIndex={visible.length - idx}
        />
      ))}
    </span>
  );
}

interface CollapsedPillProps {
  visible: readonly GroupAgent[];
  overflow: number;
  ariaLabel: string;
  surface: AgentGroupSurface;
  ctx: OpenPanelContext;
  pillBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

function CollapsedPill({
  visible,
  overflow,
  ariaLabel,
  surface,
  ctx,
  pillBtnRef,
  onExpand,
}: CollapsedPillProps) {
  return (
    <motion.button
      ref={pillBtnRef}
      type="button"
      aria-expanded={false}
      aria-label={ariaLabel}
      data-slot="agp-pill"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : AGP_SPRING}
      onClick={onExpand}
      className={agpPillClass(surface)}
    >
      <PillAvatarStack
        visible={visible}
        idPrefix={ctx.idPrefix}
        reducedMotion={ctx.reducedMotion}
      />
      {overflow > 0 ? (
        <span
          data-slot="agp-overflow"
          className="ml-1.5 text-xs leading-4 font-medium text-muted-foreground tabular-nums"
        >
          +{overflow}
        </span>
      ) : null}
      <ChevronDown
        size={14}
        strokeWidth={1.8}
        aria-hidden="true"
        className="ml-1 shrink-0 text-muted-foreground"
      />
    </motion.button>
  );
}

function useGroupOpenState(
  controlledOpen: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return { isOpen, setOpen };
}

function useAgentGroupModel<TSource>(props: AgentGroupProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<AgentGroupData, TSource>(props);
  const resolved = useMemo(
    () =>
      resolveAgentGroupData(
        { title: props.title, lead: props.lead, agents: props.agents, message: props.message },
        adapted,
      ),
    [props.title, props.lead, props.agents, props.message, adapted],
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentGroupLabels>(
    () => ({ ...DEFAULT_AGENT_GROUP_LABELS, ...props.labels }),
    [props.labels],
  );
  const openState = useGroupOpenState(props.open, props.defaultOpen, props.onOpenChange);
  const pillBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(openState.isOpen);

  useEffect(() => {
    if (wasOpenRef.current && !openState.isOpen) pillBtnRef.current?.focus();
    wasOpenRef.current = openState.isOpen;
  }, [openState.isOpen]);

  const ctx = useMemo<OpenPanelContext>(
    () => ({ idPrefix, labels, reducedMotion }),
    [idPrefix, labels, reducedMotion],
  );
  return { resolved, status, labels, ctx, pillBtnRef, ...openState };
}

interface AgentGroupViewProps {
  resolved: AgentGroupData;
  max?: number;
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  surface: AgentGroupSurface;
  ctx: OpenPanelContext;
  pillBtnRef: RefObject<HTMLButtonElement | null>;
}

function AgentGroupView({
  resolved,
  max,
  isOpen,
  setOpen,
  surface,
  ctx,
  pillBtnRef,
}: AgentGroupViewProps) {
  const stack = useMemo(
    () => buildCollapsedStack(resolved.lead, resolved.agents, max),
    [resolved.lead, resolved.agents, max],
  );
  const counts = useMemo(() => countAgentStates(resolved.agents), [resolved.agents]);
  const collapsedAria = buildCollapsedAria(resolved, counts, ctx.labels);
  const handleExpand = useCallback(() => setOpen(true), [setOpen]);
  const handleFold = useCallback(() => setOpen(false), [setOpen]);

  return (
    <LayoutGroup id={ctx.idPrefix}>
      {isOpen ? (
        <AgentGroupOpenPanel
          data={resolved}
          workingCount={counts.working}
          visibleIds={stack.visibleIds}
          surface={surface}
          ctx={ctx}
          onFold={handleFold}
        />
      ) : (
        <CollapsedPill
          visible={stack.visible}
          overflow={stack.overflow}
          ariaLabel={collapsedAria}
          surface={surface}
          ctx={ctx}
          pillBtnRef={pillBtnRef}
          onExpand={handleExpand}
        />
      )}
    </LayoutGroup>
  );
}

export function AgentGroup<TSource = AgentGroupData>(props: AgentGroupProps<TSource>) {
  const surface = props.surface ?? "clean";
  const model = useAgentGroupModel(props);

  return (
    <div
      data-slot="agent-group"
      data-surface={surface}
      data-status={model.status}
      data-open={model.isOpen ? "true" : "false"}
      aria-busy={model.status === "loading" || undefined}
      className={agpRootClass(props.className)}
      {...omitAgentGroupProps(props as AgentGroupProps<unknown>)}
    >
      <style>{AGENT_GROUP_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={agpStateWrapClass(surface)}
      >
        {model.resolved ? (
          <AgentGroupView
            resolved={model.resolved}
            max={props.max}
            isOpen={model.isOpen}
            setOpen={model.setOpen}
            surface={surface}
            ctx={model.ctx}
            pillBtnRef={model.pillBtnRef}
          />
        ) : null}
      </DataState>
    </div>
  );
}
