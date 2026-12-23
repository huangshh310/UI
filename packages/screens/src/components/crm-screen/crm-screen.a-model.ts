/**
 * CrmScreen 纯函数推导、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  CrmCompanyRecord,
  CrmPipelineStage,
  CrmScreenBaseProps,
  CrmScreenData,
  CrmScreenLabels,
  CrmSortDirection,
  CrmSortField,
  CrmViewTab,
} from "./crm-screen.types.js";

export const DEFAULT_CRM_SCREEN_LABELS: CrmScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  viewsNavLabel: "客户视图页签",
  pipelineRegionLabel: "销售管道阶段汇总",
  tableRegionLabel: "客户与商机数据表格",
  createCompany: "新建客户",
  createDialogTitle: "新建客户商机",
  fieldCompanyName: "公司名称",
  fieldIndustry: "行业",
  fieldStage: "销售阶段",
  fieldOwner: "负责人",
  fieldAmount: "预计金额",
  fieldProbability: "赢单概率",
  fieldNextFollowUp: "下次跟进",
  confirmCreate: "确认创建",
  cancelAction: "取消",
  newViewAction: "新建视图",
  newViewPrefix: "自定义视图",
  closeViewLabel: (label) => `关闭视图 ${label}`,
  searchLabel: "搜索客户、负责人或行业",
  searchPlaceholder: "搜索公司名称、负责人或行业…",
  clearSearchLabel: "清空搜索词",
  ownerFilterLabel: "按负责人筛选",
  allOwnersOption: "全部负责人",
  sortLabel: "排序字段",
  sortDirectionToggle: "切换排序方向",
  resetFilters: "重置筛选",
  allStagesLabel: "全部阶段",
  companiesCount: (count) => `${count} 家`,
  filteredSummary: (matched, total) => `显示 ${matched} / ${total} 条记录`,
  totalPipelineLabel: "管道总额",
  emptyTableHint: "当前筛选条件下暂无匹配客户",
  editFieldLabel: (company, field) => `编辑 ${company} 的${field}`,
  detailHeading: "选中客户摘要",
  noNotesHint: "暂无跟进备注",
};

export interface CrmStageMetric {
  stage: CrmPipelineStage;
  count: number;
  totalAmount: number;
  sharePercent: number;
}

export const formatCrmAmount = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : `¥${new Intl.NumberFormat().format(value)}`;

export const formatCrmCount = (value: number): string => new Intl.NumberFormat().format(value);

export const isCrmScreenDataEmpty = (data?: CrmScreenData): boolean => {
  if (!data) return true;
  return data.companies.length === 0 && data.stages.length === 0;
};

export const computeCrmStageMetrics = (
  stages: readonly CrmPipelineStage[],
  companies: readonly CrmCompanyRecord[],
): readonly CrmStageMetric[] => {
  const grandTotal = companies.reduce((sum, item) => sum + item.amount, 0);
  return stages.map((stage) => {
    let count = 0;
    let totalAmount = 0;
    for (const company of companies) {
      if (company.stageId === stage.id) {
        count += 1;
        totalAmount += company.amount;
      }
    }
    const sharePercent = grandTotal > 0 ? Math.round((totalAmount / grandTotal) * 100) : 0;
    return { stage, count, totalAmount, sharePercent };
  });
};

export const collectCrmOwners = (companies: readonly CrmCompanyRecord[]): readonly string[] => {
  const owners = new Set<string>();
  for (const company of companies) {
    if (company.owner.trim()) owners.add(company.owner);
  }
  return [...owners];
};

const matchesCrmStageFilter = (company: CrmCompanyRecord, stageIds?: readonly string[]): boolean =>
  !stageIds || stageIds.length === 0 || stageIds.includes(company.stageId);

const matchesCrmProbability = (company: CrmCompanyRecord, minProbability?: number): boolean =>
  minProbability === undefined || (company.probability ?? 0) >= minProbability;

const matchesCrmView = (company: CrmCompanyRecord, view?: CrmViewTab): boolean => {
  const filter = view?.filter;
  if (!filter) return true;
  if (!matchesCrmStageFilter(company, filter.stageIds)) return false;
  if (!matchesCrmProbability(company, filter.minProbability)) return false;
  return !filter.followUpThisWeek || Boolean(company.followUpThisWeek);
};

const matchesCrmSearch = (company: CrmCompanyRecord, normalizedQuery: string): boolean => {
  if (!normalizedQuery) return true;
  const target = [company.name, company.owner, company.industry ?? "", company.contactName ?? ""]
    .join(" ")
    .toLowerCase();
  return target.includes(normalizedQuery);
};

const compareCrmRecords = (
  left: CrmCompanyRecord,
  right: CrmCompanyRecord,
  field: CrmSortField,
): number => {
  if (field === "amount") return left.amount - right.amount;
  if (field === "probability") return (left.probability ?? 0) - (right.probability ?? 0);
  if (field === "nextFollowUp") {
    return (left.nextFollowUp ?? "").localeCompare(right.nextFollowUp ?? "");
  }
  return left.name.localeCompare(right.name);
};

export interface CrmFilterParams {
  companies: readonly CrmCompanyRecord[];
  activeView?: CrmViewTab;
  selectedStageId: string;
  ownerFilter: string;
  query: string;
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
}

export const filterAndSortCrmCompanies = (params: CrmFilterParams): readonly CrmCompanyRecord[] => {
  const normalized = params.query.trim().toLowerCase();
  const filtered = params.companies.filter((company) => {
    if (!matchesCrmView(company, params.activeView)) return false;
    if (params.selectedStageId && company.stageId !== params.selectedStageId) return false;
    if (params.ownerFilter && company.owner !== params.ownerFilter) return false;
    return matchesCrmSearch(company, normalized);
  });
  const factor = params.sortDirection === "asc" ? 1 : -1;
  const sorted = [...filtered];
  sorted.sort((left, right) => compareCrmRecords(left, right, params.sortField) * factor);
  return sorted;
};

export const useCrmControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripCrmScreenProps = (
  props: CrmScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    activeViewId: _avi,
    defaultActiveViewId: _davi,
    onSelectView: _osv,
    onCreateView: _ocv,
    onCloseView: _oclv,
    selectedStageId: _ssi,
    defaultSelectedStageId: _dssi,
    onSelectStage: _oss,
    selectedCompanyId: _sci,
    defaultSelectedCompanyId: _dsci,
    onSelectCompany: _osc,
    onEditRecord: _oer,
    onCreateCompany: _occ,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
