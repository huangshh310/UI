"use client";

/**
 * AgentGuardrailsScreen：智能体安全护栏与实时拦截台。
 * 上方提供安全护栏规则策略清单与启用开关，中部展示 1 分钟实时拦截泳道，
 * 右侧面板查看拦截事件上下文并直接执行「放行批准」或「确认拦截」。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  applyGuardrailDecisionOverrides,
  DEFAULT_AGENT_GUARDRAILS_LABELS,
  filterGuardrailEvents,
  isAgentGuardrailsDataEmpty,
  pickDefaultGuardrailEventId,
  resolveGuardrailRuleEnabled,
  stripAgentGuardrailsProps,
  useGuardrailsControlledState,
  type GuardrailDecisionOverride,
} from "./agent-guardrails-screen.a-model.js";
import {
  GuardrailsHeaderBar,
  GuardrailsRulesSection,
  type GuardrailResolvedRule,
} from "./agent-guardrails-screen.b-rules.js";
import { GuardrailsLanesPane } from "./agent-guardrails-screen.c-lanes.js";
import { GuardrailsDetailPane } from "./agent-guardrails-screen.d-detail.js";
import type {
  AgentGuardrailEvent,
  AgentGuardrailsData,
  AgentGuardrailsScreenProps,
  AgentGuardrailSeverityFilter,
} from "./agent-guardrails-screen.types.js";
import { agentGuardrailsRootVariants } from "./agent-guardrails-screen.variants.js";

const EMPTY_GUARDRAILS_DATA: AgentGuardrailsData = {
  title: "",
  rules: [],
  events: [],
};

const useGuardrailRuleToggles = (
  rules: AgentGuardrailsData["rules"],
  controlledMap?: Readonly<Record<string, boolean>>,
  onToggleRule?: (ruleId: string, enabled: boolean) => void,
) => {
  const [localRuleMap, setLocalRuleMap] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const resolvedRules = useMemo<readonly GuardrailResolvedRule[]>(
    () =>
      rules.map((rule) => ({
        ...rule,
        resolvedEnabled: resolveGuardrailRuleEnabled(rule, localRuleMap, controlledMap),
      })),
    [rules, localRuleMap, controlledMap],
  );
  const handleToggleRule = (ruleId: string, enabled: boolean) => {
    if (!controlledMap) {
      setLocalRuleMap((prev) => new Map(prev).set(ruleId, enabled));
    }
    onToggleRule?.(ruleId, enabled);
  };
  return { resolvedRules, handleToggleRule };
};

const useGuardrailEventsState = <TSource,>(
  props: AgentGuardrailsScreenProps<TSource>,
  events: AgentGuardrailsData["events"],
) => {
  const [severityFilter, setSeverityFilter] =
    useGuardrailsControlledState<AgentGuardrailSeverityFilter>(
      props.severityFilter,
      props.defaultSeverityFilter ?? "all",
      props.onSeverityFilterChange,
    );
  const [selectedEventId, setSelectedEventId] = useGuardrailsControlledState(
    props.selectedEventId,
    props.defaultSelectedEventId ?? pickDefaultGuardrailEventId(events),
    props.onSelectEvent,
  );
  const [decisions, setDecisions] = useState<Record<string, GuardrailDecisionOverride>>({});
  const effectiveEvents = useMemo(
    () => applyGuardrailDecisionOverrides(events, decisions),
    [events, decisions],
  );
  const filteredEvents = useMemo(
    () => filterGuardrailEvents(effectiveEvents, severityFilter),
    [effectiveEvents, severityFilter],
  );
  const selectedEvent = useMemo(
    () => effectiveEvents.find((event) => event.id === selectedEventId) ?? filteredEvents[0],
    [effectiveEvents, selectedEventId, filteredEvents],
  );
  return {
    severityFilter,
    setSeverityFilter,
    selectedEventId: selectedEvent?.id ?? "",
    setSelectedEventId,
    setDecisions,
    effectiveEvents,
    filteredEvents,
    selectedEvent,
  };
};

const useGuardrailsState = <TSource,>(props: AgentGuardrailsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentGuardrailsData, TSource>(props);
  const model = adapted ?? EMPTY_GUARDRAILS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_GUARDRAILS_LABELS, ...props.labels }),
    [props.labels],
  );
  const rulesState = useGuardrailRuleToggles(model.rules, props.ruleEnabledMap, props.onToggleRule);
  const eventsState = useGuardrailEventsState(props, model.events);
  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentGuardrailsDataEmpty(adapted)),
    ...rulesState,
    ...eventsState,
  };
};

interface GuardrailsWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useGuardrailsState>;
  formatValue?: (value: number) => string;
  onApproveEvent?: (event: AgentGuardrailEvent, note: string) => void;
  onBlockEvent?: (event: AgentGuardrailEvent, note: string) => void;
}

const GuardrailsMainSplit = (props: GuardrailsWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const handleApprove = (event: AgentGuardrailEvent, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [event.id]: { status: "approved", note } }));
    props.onApproveEvent?.(event, note);
  };
  const handleBlock = (event: AgentGuardrailEvent, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [event.id]: { status: "blocked", note } }));
    props.onBlockEvent?.(event, note);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[940px]:flex-row">
      <GuardrailsLanesPane
        regionLabel={`${state.labels.lanesRegionLabel} (${uid})`}
        windowLabel={state.model.windowLabel ?? state.labels.defaultWindowLabel}
        events={state.filteredEvents}
        selectedEventId={state.selectedEventId}
        severityFilter={state.severityFilter}
        labels={state.labels}
        formatValue={formatValue}
        onSeverityFilterChange={state.setSeverityFilter}
        onSelectEvent={state.setSelectedEventId}
      />
      <GuardrailsDetailPane
        regionLabel={`${state.labels.detailRegionLabel} (${uid})`}
        event={state.selectedEvent}
        labels={state.labels}
        formatValue={formatValue}
        onApproveEvent={handleApprove}
        onBlockEvent={handleBlock}
      />
    </div>
  );
};

const GuardrailsWorkspace = (props: GuardrailsWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const activeRulesCount = state.resolvedRules.filter((rule) => rule.resolvedEnabled).length;
  const pendingReviewCount = state.effectiveEvents.filter(
    (event) => event.status === "needs_review",
  ).length;

  return (
    <>
      <GuardrailsHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        activeRulesCount={activeRulesCount}
        totalRulesCount={state.resolvedRules.length}
        eventsCount={state.effectiveEvents.length}
        pendingReviewCount={pendingReviewCount}
        labels={state.labels}
        formatValue={formatValue}
      />
      <GuardrailsRulesSection
        regionLabel={`${state.labels.rulesRegionLabel} (${uid})`}
        rules={state.resolvedRules}
        labels={state.labels}
        formatValue={formatValue}
        onToggleRule={state.handleToggleRule}
      />
      <GuardrailsMainSplit {...props} />
    </>
  );
};

const wrapGuardrailsShell = <TSource,>(
  props: AgentGuardrailsScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentGuardrailsScreen = <TSource = AgentGuardrailsData,>(
  props: AgentGuardrailsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useGuardrailsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentGuardrailsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-guardrails-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentGuardrailsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <GuardrailsWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onApproveEvent={props.onApproveEvent}
          onBlockEvent={props.onBlockEvent}
        />
      </DataState>
    </div>
  );

  return wrapGuardrailsShell(props, domProps, screenNode);
};
