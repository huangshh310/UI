"use client";

/**
 * AgentOrgChart：人类负责人与 AI 智能体的汇报关系组织架构图。节点与升级请求由使用者提供
 * （data，可经 adapter 转换），组件负责渲染树 / 列表视图、详情卡、审批与回复回调、加载 / 空 / 错误状态；
 * 详情节点支持受控与非受控。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { OrgCard } from "./agent-org-chart.card.js";
import { OrgLabelsContext } from "./agent-org-chart.context.js";
import { OrgDetail } from "./agent-org-chart.detail.js";
import { OrgLines } from "./agent-org-chart.lines.js";
import { buildOrgModel, orgAgentColor, type OrgModel } from "./agent-org-chart.model.js";
import { useEscalationLive, useOrgInteraction, useOrgListMode } from "./agent-org-chart.state.js";
import type {
  AgentOrgChartBaseProps,
  AgentOrgChartData,
  AgentOrgChartLabels,
  AgentOrgChartProps,
} from "./agent-org-chart.types.js";
import { DEFAULT_AGENT_ORG_CHART_LABELS, orgStates } from "./agent-org-chart.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentOrgChartProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    onApprove: _onApprove,
    onReply: _onReply,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function buildAgentColors(model: OrgModel): Map<string, string> {
  const map = new Map<string, string>();
  let idx = 0;
  for (const id of model.order) {
    const n = model.byId.get(id)?.node;
    if (n?.kind === "agent") {
      map.set(id, orgAgentColor(n, idx));
      idx += 1;
    }
  }
  return map;
}

interface ViewProps {
  model: OrgModel;
  colors: Map<string, string>;
  activeId: string;
  openedId: string | null;
  spotlight: Set<string>;
  onFocusNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  onOpen: (id: string) => void;
  onKeyMove: (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function OrgNodeCard({ id, ...props }: ViewProps & { id: string }) {
  const meta = props.model.byId.get(id);
  if (!meta) return null;
  return (
    <OrgCard
      meta={meta}
      colors={props.colors}
      activeId={props.activeId}
      selected={props.openedId === id}
      dimmed={props.spotlight.size > 0 && !props.spotlight.has(id)}
      onFocusNode={props.onFocusNode}
      onHoverNode={props.onHoverNode}
      onOpen={props.onOpen}
      onKeyMove={props.onKeyMove}
    />
  );
}

function OrgTreeBranch(props: ViewProps & { id: string }) {
  const meta = props.model.byId.get(props.id);
  if (!meta) return null;
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-[196px]">
        <OrgNodeCard {...props} />
      </div>
      {meta.children.length > 0 ? (
        <div className="flex items-start justify-center gap-4">
          {meta.children.map((cid) => (
            <OrgTreeBranch key={cid} {...props} id={cid} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function OrgListView(props: ViewProps) {
  return (
    <div className="relative z-10 flex flex-col gap-3">
      {props.model.order.map((id) => (
        <div key={id} style={{ paddingLeft: (props.model.byId.get(id)?.depth ?? 0) * 24 }}>
          <OrgNodeCard {...props} id={id} />
        </div>
      ))}
    </div>
  );
}

function OrgSummary({ model, labels }: { model: OrgModel; labels: AgentOrgChartLabels }) {
  return (
    <div
      data-slot="agent-org-chart-summary"
      className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-muted-foreground"
    >
      {model.waitingCount > 0 ? (
        <span className={orgStates.waitPill}>{labels.waitingCount(model.waitingCount)}</span>
      ) : null}
      <span>{labels.summary(model.peopleCount, model.workingCount, model.agentCount)}</span>
    </div>
  );
}

function OrgStage({
  titleId,
  listMode,
  viewProps,
}: {
  titleId: string;
  listMode: boolean;
  viewProps: ViewProps;
}) {
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setStageEl}
      role="tree"
      aria-labelledby={titleId}
      data-slot="agent-org-chart-stage"
      className="relative w-full py-1"
    >
      <OrgLines
        stageEl={stageEl}
        model={viewProps.model}
        listMode={listMode}
        spotlight={viewProps.spotlight}
      />
      {listMode ? (
        <OrgListView {...viewProps} />
      ) : (
        <div className="relative z-10 flex items-start justify-center gap-6">
          {viewProps.model.roots.map((rid) => (
            <OrgTreeBranch key={rid} {...viewProps} id={rid} />
          ))}
        </div>
      )}
    </div>
  );
}

interface OrgBoardProps {
  props: AgentOrgChartBaseProps;
  model: OrgModel;
  host: HTMLElement | null;
  titleId: string;
}

function OrgBoard({ props, model, host, titleId }: OrgBoardProps) {
  const colors = useMemo(() => buildAgentColors(model), [model]);
  const listMode = useOrgListMode(host, model.treeMinWidth);
  const ui = useOrgInteraction(host, model, listMode, props);
  const openedMeta = ui.openedId ? model.byId.get(ui.openedId) : undefined;
  const viewProps: ViewProps = {
    model,
    colors,
    activeId: ui.activeId,
    openedId: ui.openedId,
    spotlight: ui.spotlight,
    onFocusNode: ui.setFocusedId,
    onHoverNode: ui.setHoveredId,
    onOpen: ui.open,
    onKeyMove: ui.onKeyMove,
  };
  return (
    <>
      <OrgStage titleId={titleId} listMode={listMode} viewProps={viewProps} />
      {openedMeta ? (
        <OrgDetail
          key={`${openedMeta.node.id}:${listMode ? "list" : "tree"}`}
          host={host}
          meta={openedMeta}
          model={model}
          colors={colors}
          onApprove={props.onApprove}
          onReply={props.onReply}
          onClose={ui.close}
        />
      ) : null}
    </>
  );
}

const EMPTY_ORG: AgentOrgChartData = { nodes: [] };

export function AgentOrgChart<TSource = AgentOrgChartData>(props: AgentOrgChartProps<TSource>) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const data = useAdaptedData(props) ?? EMPTY_ORG;
  const model = useMemo(() => buildOrgModel(data.nodes, data.escalations), [data]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_ORG_CHART_LABELS, ...props.labels }),
    [props.labels],
  );
  const liveMsg = useEscalationLive(model, labels);
  const status = resolveDataStatus(props.status, model.order.length === 0);

  return (
    <article
      ref={setHost}
      data-slot="agent-org-chart"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(orgStates.root, props.className)}
      {...nativeArticleProps(props)}
    >
      <OrgLabelsContext.Provider value={labels}>
        <div data-slot="agent-org-chart-header" className={orgStates.header}>
          <h2 id={titleId} className="text-sm font-semibold text-foreground">
            {props.title ?? "组织架构"}
          </h2>
          {status === "success" ? <OrgSummary model={model} labels={labels} /> : null}
        </div>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
        >
          <OrgBoard props={props} model={model} host={host} titleId={titleId} />
        </DataState>
        <output aria-live="polite" className="sr-only">
          {liveMsg}
        </output>
      </OrgLabelsContext.Provider>
    </article>
  );
}
