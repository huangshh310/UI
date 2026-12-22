"use client";

/**
 * CrmScreen 状态聚合与操作分发 Hooks。
 */
import { useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  collectCrmOwners,
  computeCrmStageMetrics,
  DEFAULT_CRM_SCREEN_LABELS,
  filterAndSortCrmCompanies,
  isCrmScreenDataEmpty,
  useCrmControlledState,
} from "./crm-screen.a-model.js";
import type {
  CrmCompanyRecord,
  CrmCreateCompanyInput,
  CrmEditableField,
  CrmScreenData,
  CrmScreenProps,
  CrmSortDirection,
  CrmSortField,
  CrmViewTab,
} from "./crm-screen.types.js";

const EMPTY_CRM_DATA: CrmScreenData = { title: "", stages: [], views: [], companies: [] };

const mergeCrmCompanies = (
  base: readonly CrmCompanyRecord[],
  created: readonly CrmCompanyRecord[],
  patches: Readonly<Record<string, Partial<CrmCompanyRecord>>>,
): readonly CrmCompanyRecord[] =>
  [...created, ...base].map((company) => {
    const patch = Object.hasOwn(patches, company.id) ? patches[company.id] : undefined;
    return patch ? { ...company, ...patch } : company;
  });

const useCrmViewsState = <TSource,>(props: CrmScreenProps<TSource>, model: CrmScreenData) => {
  const [extraViews, setExtraViews] = useState<readonly CrmViewTab[]>([]);
  const [closedIds, setClosedIds] = useState<readonly string[]>([]);
  const views = useMemo(
    () => [...model.views, ...extraViews].filter((view) => !closedIds.includes(view.id)),
    [model.views, extraViews, closedIds],
  );
  const [activeViewId, setActiveViewId] = useCrmControlledState(
    props.activeViewId,
    props.defaultActiveViewId ?? model.views[0]?.id ?? "",
    props.onSelectView,
  );
  const resolvedViewId = views.some((v) => v.id === activeViewId)
    ? activeViewId
    : (views[0]?.id ?? "");

  return {
    views,
    activeView: views.find((v) => v.id === resolvedViewId),
    resolvedViewId,
    setActiveViewId,
    setExtraViews,
    setClosedIds,
  };
};

const useCrmFiltersState = <TSource,>(props: CrmScreenProps<TSource>, model: CrmScreenData) => {
  const [selectedStageId, setSelectedStageId] = useCrmControlledState(
    props.selectedStageId,
    props.defaultSelectedStageId ?? "",
    props.onSelectStage,
  );
  const [selectedCompanyId, setSelectedCompanyId] = useCrmControlledState(
    props.selectedCompanyId,
    props.defaultSelectedCompanyId ?? model.companies[0]?.id ?? "",
    props.onSelectCompany,
  );
  const [query, setQuery] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [sortField, setSortField] = useState<CrmSortField>("amount");
  const [sortDirection, setSortDirection] = useState<CrmSortDirection>("desc");
  const [createOpen, setCreateOpen] = useState(false);

  return {
    selectedStageId,
    setSelectedStageId,
    selectedCompanyId,
    setSelectedCompanyId,
    query,
    setQuery,
    ownerFilter,
    setOwnerFilter,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    createOpen,
    setCreateOpen,
  };
};

export const useCrmScreenState = <TSource,>(props: CrmScreenProps<TSource>) => {
  const adapted = useAdaptedData<CrmScreenData, TSource>(props);
  const model = adapted ?? EMPTY_CRM_DATA;
  const labels = useMemo(() => ({ ...DEFAULT_CRM_SCREEN_LABELS, ...props.labels }), [props.labels]);
  const viewState = useCrmViewsState(props, model);
  const filters = useCrmFiltersState(props, model);
  const [createdCompanies, setCreatedCompanies] = useState<readonly CrmCompanyRecord[]>([]);
  const [patches, setPatches] = useState<Readonly<Record<string, Partial<CrmCompanyRecord>>>>({});
  const companies = useMemo(
    () => mergeCrmCompanies(model.companies, createdCompanies, patches),
    [model.companies, createdCompanies, patches],
  );
  const filteredCompanies = useMemo(
    () =>
      filterAndSortCrmCompanies({
        companies,
        activeView: viewState.activeView,
        selectedStageId: filters.selectedStageId,
        ownerFilter: filters.ownerFilter,
        query: filters.query,
        sortField: filters.sortField,
        sortDirection: filters.sortDirection,
      }),
    [companies, viewState.activeView, filters],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isCrmScreenDataEmpty(adapted)),
    viewState,
    filters,
    companies,
    filteredCompanies,
    metrics: useMemo(
      () => computeCrmStageMetrics(model.stages, companies),
      [model.stages, companies],
    ),
    owners: useMemo(() => collectCrmOwners(companies), [companies]),
    totalAmount: useMemo(() => companies.reduce((sum, item) => sum + item.amount, 0), [companies]),
    setCreatedCompanies,
    setPatches,
  };
};

export const createCrmViewActions = <TSource,>(
  props: CrmScreenProps<TSource>,
  state: ReturnType<typeof useCrmScreenState>,
) => ({
  onCreateView: () => {
    const nextIndex = state.viewState.views.length + 1;
    const created: CrmViewTab = {
      id: `crm-view-custom-${nextIndex}`,
      label: `${state.labels.newViewPrefix} ${nextIndex}`,
      closable: true,
      filter: state.filters.selectedStageId
        ? { stageIds: [state.filters.selectedStageId] }
        : undefined,
    };
    state.viewState.setExtraViews((prev) => [...prev, created]);
    state.viewState.setActiveViewId(created.id);
    props.onCreateView?.(created);
  },
  onCloseView: (viewId: string) => {
    const remaining = state.viewState.views.filter((v) => v.id !== viewId);
    if (remaining.length === 0) return;
    state.viewState.setClosedIds((prev) => [...prev, viewId]);
    if (state.viewState.resolvedViewId === viewId && remaining[0]) {
      state.viewState.setActiveViewId(remaining[0].id);
    }
    props.onCloseView?.(viewId);
  },
});

export const createCrmRecordActions = <TSource,>(
  props: CrmScreenProps<TSource>,
  state: ReturnType<typeof useCrmScreenState>,
) => ({
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => {
    const target = state.companies.find((item) => item.id === companyId);
    if (!target) return;
    const updated: CrmCompanyRecord = { ...target, [field]: value };
    state.setPatches((prev) => ({
      ...prev,
      [companyId]: { ...(Object.hasOwn(prev, companyId) ? prev[companyId] : {}), [field]: value },
    }));
    props.onEditRecord?.({ companyId, field, value, company: updated });
  },
  onCreateCompany: (input: CrmCreateCompanyInput) => {
    const created: CrmCompanyRecord = {
      id: `crm-local-${state.companies.length + 1}`,
      ...input,
      probability: 40,
    };
    state.setCreatedCompanies((prev) => [created, ...prev]);
    state.filters.setSelectedCompanyId(created.id);
    state.filters.setCreateOpen(false);
    props.onCreateCompany?.(created);
  },
  onSortColumn: (field: CrmSortField) => {
    if (state.filters.sortField === field) {
      state.filters.setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    state.filters.setSortField(field);
    state.filters.setSortDirection("desc");
  },
  onResetFilters: () => {
    state.filters.setQuery("");
    state.filters.setOwnerFilter("");
    state.filters.setSelectedStageId("");
  },
});
