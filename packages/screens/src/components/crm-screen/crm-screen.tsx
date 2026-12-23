"use client";

/**
 * CrmScreen：客户与商机管理工作台。
 * 包含顶部销售管道阶段汇总条、可多开与关闭的视图页签条、搜索与筛选工具栏、
 * 支持行内单元格编辑与排序的数据表格，以及新建客户入口与选中客户详情摘要。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripCrmScreenProps } from "./crm-screen.a-model.js";
import { CrmCreateCompanyDialog } from "./crm-screen.b-dialog.js";
import { CrmHeaderBar, CrmViewTabsBar } from "./crm-screen.b-header.js";
import { CrmPipelineStrip, CrmToolbar } from "./crm-screen.c-pipeline.js";
import { CrmDetailStrip } from "./crm-screen.e-detail.js";
import { CrmDataTable } from "./crm-screen.e-table.js";
import {
  createCrmRecordActions,
  createCrmViewActions,
  useCrmScreenState,
} from "./crm-screen.f-state.js";
import type { CrmScreenData, CrmScreenProps } from "./crm-screen.types.js";
import { crmScreenRootVariants } from "./crm-screen.variants.js";

const CrmWorkspaceHeaderSection = ({
  state,
  viewActions,
  formatValue,
}: {
  state: ReturnType<typeof useCrmScreenState>;
  viewActions: ReturnType<typeof createCrmViewActions>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <CrmHeaderBar
      title={state.model.title}
      subtitle={state.model.subtitle}
      totalCount={state.companies.length}
      totalAmount={state.totalAmount}
      labels={state.labels}
      formatValue={formatValue}
      onOpenCreate={() => state.filters.setCreateOpen(true)}
    />
    <CrmViewTabsBar
      views={state.viewState.views}
      activeViewId={state.viewState.resolvedViewId}
      labels={state.labels}
      onSelectView={state.viewState.setActiveViewId}
      onCreateView={viewActions.onCreateView}
      onCloseView={viewActions.onCloseView}
    />
  </>
);

const CrmWorkspaceFilterSection = ({
  state,
  onResetFilters,
  formatValue,
}: {
  state: ReturnType<typeof useCrmScreenState>;
  onResetFilters: () => void;
  formatValue?: (value: number) => string;
}) => (
  <>
    <CrmPipelineStrip
      metrics={state.metrics}
      selectedStageId={state.filters.selectedStageId}
      labels={state.labels}
      formatValue={formatValue}
      onSelectStage={state.filters.setSelectedStageId}
    />
    <CrmToolbar
      query={state.filters.query}
      ownerFilter={state.filters.ownerFilter}
      owners={state.owners}
      sortField={state.filters.sortField}
      sortDirection={state.filters.sortDirection}
      matchedCount={state.filteredCompanies.length}
      totalCount={state.companies.length}
      hasActiveFilters={Boolean(
        state.filters.query || state.filters.ownerFilter || state.filters.selectedStageId,
      )}
      labels={state.labels}
      onQueryChange={state.filters.setQuery}
      onOwnerFilterChange={state.filters.setOwnerFilter}
      onSortFieldChange={state.filters.setSortField}
      onToggleSortDirection={() =>
        state.filters.setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
      }
      onResetFilters={onResetFilters}
    />
  </>
);

const CrmWorkspaceMainSection = (props: {
  state: ReturnType<typeof useCrmScreenState>;
  recordActions: ReturnType<typeof createCrmRecordActions>;
  formatValue?: (value: number) => string;
}) => {
  const { state, recordActions, formatValue } = props;
  const selectedCompany =
    state.companies.find((item) => item.id === state.filters.selectedCompanyId) ??
    state.filteredCompanies[0];
  const selectedStage = state.model.stages.find((stage) => stage.id === selectedCompany?.stageId);

  return (
    <>
      <CrmDataTable
        companies={state.filteredCompanies}
        stages={state.model.stages}
        selectedCompanyId={selectedCompany?.id ?? ""}
        sortField={state.filters.sortField}
        sortDirection={state.filters.sortDirection}
        labels={state.labels}
        formatValue={formatValue}
        onSortColumn={recordActions.onSortColumn}
        onSelectCompany={state.filters.setSelectedCompanyId}
        onCommitEdit={recordActions.onCommitEdit}
        onOpenCreate={() => state.filters.setCreateOpen(true)}
      />
      <CrmDetailStrip
        company={selectedCompany}
        stage={selectedStage}
        labels={state.labels}
        formatValue={formatValue}
      />
    </>
  );
};

const CrmScreenWorkspace = (props: {
  state: ReturnType<typeof useCrmScreenState>;
  viewActions: ReturnType<typeof createCrmViewActions>;
  recordActions: ReturnType<typeof createCrmRecordActions>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <CrmWorkspaceHeaderSection
      state={props.state}
      viewActions={props.viewActions}
      formatValue={props.formatValue}
    />
    <CrmWorkspaceFilterSection
      state={props.state}
      onResetFilters={props.recordActions.onResetFilters}
      formatValue={props.formatValue}
    />
    <CrmWorkspaceMainSection
      state={props.state}
      recordActions={props.recordActions}
      formatValue={props.formatValue}
    />
    <CrmCreateCompanyDialog
      open={props.state.filters.createOpen}
      stages={props.state.model.stages}
      defaultStageId={props.state.filters.selectedStageId}
      labels={props.state.labels}
      onClose={() => props.state.filters.setCreateOpen(false)}
      onSubmit={props.recordActions.onCreateCompany}
    />
  </>
);

const wrapCrmShell = <TSource,>(props: CrmScreenProps<TSource>, content: ReactNode) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const CrmScreen = <TSource = CrmScreenData,>(props: CrmScreenProps<TSource>) => {
  const state = useCrmScreenState(props);
  const viewActions = createCrmViewActions(props, state);
  const recordActions = createCrmRecordActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripCrmScreenProps(props)}
      data-slot="crm-screen"
      className={cn(
        crmScreenRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="min-h-full flex-1"
      >
        <CrmScreenWorkspace
          state={state}
          viewActions={viewActions}
          recordActions={recordActions}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapCrmShell(props, content);
};
