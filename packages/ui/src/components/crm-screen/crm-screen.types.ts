/**
 * CrmScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 销售管道阶段语义色 */
export type CrmStageTone = "neutral" | "primary" | "warning" | "success" | "destructive";

/** 销售管道阶段定义 */
export interface CrmPipelineStage {
  id: string;
  label: string;
  tone: CrmStageTone;
}

/** 视图页签过滤规则 */
export interface CrmViewFilter {
  stageIds?: readonly string[];
  minProbability?: number;
  followUpThisWeek?: boolean;
  query?: string;
}

/** 可多开/关闭的 CRM 视图页签 */
export interface CrmViewTab {
  id: string;
  label: string;
  closable?: boolean;
  filter?: CrmViewFilter;
}

/** 客户与商机记录 */
export interface CrmCompanyRecord {
  id: string;
  name: string;
  industry?: string;
  stageId: string;
  owner: string;
  amount: number;
  probability?: number;
  nextFollowUp?: string;
  followUpThisWeek?: boolean;
  contactName?: string;
  contactEmail?: string;
  notes?: string;
}

/** 行内可编辑字段 */
export type CrmEditableField = "stageId" | "owner" | "amount";

/** 行内单元格编辑提交载荷 */
export interface CrmRecordEditPayload {
  companyId: string;
  field: CrmEditableField;
  value: string | number;
  company: CrmCompanyRecord;
}

/** 新建客户提交载荷 */
export interface CrmCreateCompanyInput {
  name: string;
  industry?: string;
  stageId: string;
  owner: string;
  amount: number;
}

/** 数据表格排序字段 */
export type CrmSortField = "name" | "amount" | "probability" | "nextFollowUp";

/** 排序方向 */
export type CrmSortDirection = "asc" | "desc";

/** CrmScreen 数据模型 */
export interface CrmScreenData {
  title: string;
  subtitle?: string;
  stages: readonly CrmPipelineStage[];
  views: readonly CrmViewTab[];
  companies: readonly CrmCompanyRecord[];
}

/** 组件全部内部文案与无障碍标签 */
export interface CrmScreenLabels extends DataStateLabels {
  viewsNavLabel: string;
  pipelineRegionLabel: string;
  tableRegionLabel: string;
  createCompany: string;
  createDialogTitle: string;
  fieldCompanyName: string;
  fieldIndustry: string;
  fieldStage: string;
  fieldOwner: string;
  fieldAmount: string;
  fieldProbability: string;
  fieldNextFollowUp: string;
  confirmCreate: string;
  cancelAction: string;
  newViewAction: string;
  newViewPrefix: string;
  closeViewLabel: (label: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  ownerFilterLabel: string;
  allOwnersOption: string;
  sortLabel: string;
  sortDirectionToggle: string;
  resetFilters: string;
  allStagesLabel: string;
  companiesCount: (count: string) => string;
  filteredSummary: (matched: string, total: string) => string;
  totalPipelineLabel: string;
  emptyTableHint: string;
  editFieldLabel: (company: string, field: string) => string;
  detailHeading: string;
  noNotesHint: string;
}

export interface CrmScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前激活视图页签 ID */
  activeViewId?: string;
  /** 非受控初始视图页签 ID */
  defaultActiveViewId?: string;
  /** 切换视图页签回调 */
  onSelectView?: (viewId: string) => void;
  /** 新增视图页签回调 */
  onCreateView?: (view: CrmViewTab) => void;
  /** 关闭视图页签回调 */
  onCloseView?: (viewId: string) => void;
  /** 受控当前筛选管道阶段 ID（空字符串表示全部阶段） */
  selectedStageId?: string;
  /** 非受控初始管道阶段 ID */
  defaultSelectedStageId?: string;
  /** 切换管道阶段筛选回调 */
  onSelectStage?: (stageId: string) => void;
  /** 受控当前选中客户 ID */
  selectedCompanyId?: string;
  /** 非受控初始选中客户 ID */
  defaultSelectedCompanyId?: string;
  /** 选中行详情回调 */
  onSelectCompany?: (companyId: string) => void;
  /** 行内编辑阶段、负责人或预计金额回调 */
  onEditRecord?: (payload: CrmRecordEditPayload) => void;
  /** 新建客户提交回调 */
  onCreateCompany?: (record: CrmCompanyRecord) => void;
  /** 自定义金额与数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<CrmScreenLabels>;
}

export type CrmScreenProps<TSource = CrmScreenData> = CrmScreenBaseProps &
  DataSourceProps<CrmScreenData, TSource>;
