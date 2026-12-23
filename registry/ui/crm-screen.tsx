// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CrmScreen：客户与商机管理工作台。
 * 包含顶部销售管道阶段汇总条、可多开与关闭的视图页签条、搜索与筛选工具栏、
 * 支持行内单元格编辑与排序的数据表格，以及新建客户入口与选中客户详情摘要。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowDown,
  ArrowDownWideNarrow,
  ArrowUp,
  ArrowUpNarrowWide,
  Building2,
  Calendar,
  CalendarClock,
  CircleDot,
  Folder,
  Gauge,
  Hash,
  Layers,
  LayoutGrid,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  Tag,
  User,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const crmScreenRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[700px] min-h-[560px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const crmStageBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-muted-foreground",
        primary: "bg-info/12 text-info",
        warning: "bg-warning/15 text-warning",
        success: "bg-success/12 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmIndustryBadgeVariants = cva(
  "box-border inline-flex max-w-full shrink-0 items-center truncate rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-muted-foreground",
        primary: "bg-info/12 text-info",
        warning: "bg-warning/15 text-warning",
        success: "bg-success/12 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmMonogramVariants = cva(
  "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] text-[10px] font-semibold leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-info/14 text-info",
        warning: "bg-warning/18 text-warning",
        success: "bg-success/14 text-success",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const crmStageDotVariants = cva("inline-block size-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-muted-foreground",
      primary: "bg-signal",
      warning: "bg-warning",
      success: "bg-success",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export const crmStageBarVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        neutral: "bg-muted-foreground",
        primary: "bg-primary",
        warning: "bg-warning",
        success: "bg-success",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const crmPipelineCardVariants = cva(
  "box-border inline-flex h-6.5 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-left text-[11px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
        true: "bg-signal/10 text-foreground shadow-[0_0_0_1px_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const crmViewTabVariants = cva(
  "box-border inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
        true: "bg-secondary/80 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const crmPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const crmSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-xs font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const crmIconButtonClass =
  "box-border inline-flex size-4.5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const crmInputClass =
  "box-border h-7 rounded-md border-0 bg-secondary/45 px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const crmSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const crmCellButtonClass =
  "group/cell box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent px-1 py-0.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const crmScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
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

interface CrmStageMetric {
  stage: CrmPipelineStage;
  count: number;
  totalAmount: number;
  sharePercent: number;
}

const formatCrmAmount = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : `¥${new Intl.NumberFormat().format(value)}`;

const formatCrmCount = (value: number): string => new Intl.NumberFormat().format(value);

const isCrmScreenDataEmpty = (data?: CrmScreenData): boolean => {
  if (!data) return true;
  return data.companies.length === 0 && data.stages.length === 0;
};

const computeCrmStageMetrics = (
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

const collectCrmOwners = (companies: readonly CrmCompanyRecord[]): readonly string[] => {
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

interface CrmFilterParams {
  companies: readonly CrmCompanyRecord[];
  activeView?: CrmViewTab;
  selectedStageId: string;
  ownerFilter: string;
  query: string;
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
}

const filterAndSortCrmCompanies = (params: CrmFilterParams): readonly CrmCompanyRecord[] => {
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

const useCrmControlledState = <T,>(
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

const stripCrmScreenProps = (props: CrmScreenBaseProps & { data?: unknown; adapter?: unknown }) => {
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
interface CrmCreateCompanyDialogProps {
  open: boolean;
  stages: readonly CrmPipelineStage[];
  defaultStageId: string;
  labels: CrmScreenLabels;
  onClose: () => void;
  onSubmit: (input: CrmCreateCompanyInput) => void;
}

interface CrmCreateDraft {
  name: string;
  industry: string;
  stageId: string;
  owner: string;
  amountText: string;
}

const CrmCreateFieldsPrimary = ({
  uid,
  draft,
  labels,
  onPatch,
}: {
  uid: string;
  draft: CrmCreateDraft;
  labels: CrmScreenLabels;
  onPatch: (patch: Partial<CrmCreateDraft>) => void;
}) => (
  <>
    <label htmlFor={`${uid}-name`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldCompanyName}</span>
      <input
        id={`${uid}-name`}
        type="text"
        required
        value={draft.name}
        onChange={(event) => onPatch({ name: event.target.value })}
        className={crmInputClass}
      />
    </label>
    <label htmlFor={`${uid}-industry`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldIndustry}</span>
      <input
        id={`${uid}-industry`}
        type="text"
        value={draft.industry}
        onChange={(event) => onPatch({ industry: event.target.value })}
        className={crmInputClass}
      />
    </label>
  </>
);

const CrmCreateStageField = ({
  uid,
  stageId,
  stages,
  labels,
  onChange,
}: {
  uid: string;
  stageId: string;
  stages: readonly CrmPipelineStage[];
  labels: CrmScreenLabels;
  onChange: (stageId: string) => void;
}) => (
  <label htmlFor={`${uid}-stage`} className="flex flex-col gap-1 text-xs text-foreground">
    <span>{labels.fieldStage}</span>
    <select
      id={`${uid}-stage`}
      value={stageId}
      onChange={(event) => onChange(event.target.value)}
      className={crmSelectClass}
    >
      {stages.map((stage) => (
        <option key={stage.id} value={stage.id}>
          {stage.label}
        </option>
      ))}
    </select>
  </label>
);

const CrmCreateFieldsSecondary = ({
  uid,
  draft,
  labels,
  onPatch,
}: {
  uid: string;
  draft: CrmCreateDraft;
  labels: CrmScreenLabels;
  onPatch: (patch: Partial<CrmCreateDraft>) => void;
}) => (
  <>
    <label htmlFor={`${uid}-owner`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldOwner}</span>
      <input
        id={`${uid}-owner`}
        type="text"
        value={draft.owner}
        onChange={(event) => onPatch({ owner: event.target.value })}
        className={crmInputClass}
      />
    </label>
    <label htmlFor={`${uid}-amount`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldAmount}</span>
      <input
        id={`${uid}-amount`}
        type="number"
        min={0}
        step={1000}
        value={draft.amountText}
        onChange={(event) => onPatch({ amountText: event.target.value })}
        className={crmInputClass}
      />
    </label>
  </>
);

const buildCrmCreateInput = (
  draft: CrmCreateDraft,
  stages: readonly CrmPipelineStage[],
  labels: CrmScreenLabels,
): CrmCreateCompanyInput | null => {
  const name = draft.name.trim();
  if (!name) return null;
  const parsedAmount = Number(draft.amountText);
  return {
    name,
    industry: draft.industry.trim() || undefined,
    stageId: draft.stageId || stages[0]?.id || "",
    owner: draft.owner.trim() || labels.allOwnersOption,
    amount: Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : 0,
  };
};

const CrmCreateCompanyForm = (props: Omit<CrmCreateCompanyDialogProps, "open">) => {
  const uid = useId();
  const [draft, setDraft] = useState<CrmCreateDraft>({
    name: "",
    industry: "",
    stageId: props.defaultStageId || props.stages[0]?.id || "",
    owner: "",
    amountText: "120000",
  });
  const patchDraft = (patch: Partial<CrmCreateDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = buildCrmCreateInput(draft, props.stages, props.labels);
    if (input) props.onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2">
        <CrmCreateFieldsPrimary
          uid={uid}
          draft={draft}
          labels={props.labels}
          onPatch={patchDraft}
        />
        <CrmCreateStageField
          uid={uid}
          stageId={draft.stageId}
          stages={props.stages}
          labels={props.labels}
          onChange={(stageId) => patchDraft({ stageId })}
        />
        <CrmCreateFieldsSecondary
          uid={uid}
          draft={draft}
          labels={props.labels}
          onPatch={patchDraft}
        />
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
        <button type="button" onClick={props.onClose} className={crmSecondaryButtonClass}>
          {props.labels.cancelAction}
        </button>
        <button type="submit" className={crmPrimaryButtonClass}>
          {props.labels.confirmCreate}
        </button>
      </div>
    </form>
  );
};

const CrmCreateCompanyDialog = ({
  open,
  stages,
  defaultStageId,
  labels,
  onClose,
  onSubmit,
}: CrmCreateCompanyDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="crm-create-dialog"
        className="static m-0 box-border w-full max-w-md rounded-2xl border border-border bg-card p-4 text-foreground shadow-lg"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
            {labels.createDialogTitle}
          </h2>
          <button
            type="button"
            aria-label={labels.cancelAction}
            onClick={onClose}
            className={crmIconButtonClass}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <CrmCreateCompanyForm
          stages={stages}
          defaultStageId={defaultStageId}
          labels={labels}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </dialog>
    </div>
  );
};
const VIEW_TAB_ICONS = [Table2, Sparkles, CalendarClock, Layers] as const;
const VIEW_TAB_TONES: readonly CrmStageTone[] = ["warning", "primary", "success", "neutral"];

interface CrmHeaderBarProps {
  title: string;
  subtitle?: string;
  totalCount: number;
  totalAmount: number;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onOpenCreate: () => void;
}

const CrmHeaderBar = ({
  title,
  subtitle,
  totalCount,
  totalAmount,
  labels,
  formatValue,
  onOpenCreate,
}: CrmHeaderBarProps) => (
  <header
    data-slot="crm-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-xs">
      <Folder className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="hidden truncate text-muted-foreground @[640px]:inline">
        {subtitle ?? labels.pipelineRegionLabel}
      </span>
      <span className="hidden text-muted-foreground/50 @[640px]:inline" aria-hidden="true">
        /
      </span>
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {title}
      </h2>
      <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
        {labels.companiesCount(formatCrmCount(totalCount))}
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-3">
      <div className="hidden items-baseline gap-1.5 @[640px]:flex">
        <span className="text-[11px] text-muted-foreground">{labels.totalPipelineLabel}</span>
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatCrmAmount(totalAmount, formatValue)}
        </span>
      </div>
      <button type="button" onClick={onOpenCreate} className={crmPrimaryButtonClass}>
        <Plus className="size-3.5" aria-hidden="true" />
        {labels.createCompany}
      </button>
    </div>
  </header>
);

const CrmViewTabItem = ({
  view,
  index,
  active,
  canClose,
  labels,
  onSelect,
  onClose,
}: {
  view: CrmViewTab;
  index: number;
  active: boolean;
  canClose: boolean;
  labels: CrmScreenLabels;
  onSelect: (viewId: string) => void;
  onClose: (viewId: string) => void;
}) => {
  const TabIcon = VIEW_TAB_ICONS[index % VIEW_TAB_ICONS.length] ?? Table2;
  const tone = VIEW_TAB_TONES[index % VIEW_TAB_TONES.length] ?? "neutral";
  return (
    <div className={crmViewTabVariants({ active })}>
      <span className={crmMonogramVariants({ tone })} aria-hidden="true">
        <TabIcon className="size-2.5" />
      </span>
      <button
        type="button"
        aria-current={active ? "page" : undefined}
        onClick={() => onSelect(view.id)}
        className="box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-medium text-inherit outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {view.label}
      </button>
      {canClose && view.closable !== false && (
        <button
          type="button"
          aria-label={labels.closeViewLabel(view.label)}
          onClick={() => onClose(view.id)}
          className={crmIconButtonClass}
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

interface CrmViewTabsBarProps {
  views: readonly CrmViewTab[];
  activeViewId: string;
  labels: CrmScreenLabels;
  onSelectView: (viewId: string) => void;
  onCreateView: () => void;
  onCloseView: (viewId: string) => void;
}

const CrmViewTabsBar = ({
  views,
  activeViewId,
  labels,
  onSelectView,
  onCreateView,
  onCloseView,
}: CrmViewTabsBarProps) => {
  const navId = useId();
  const canClose = views.length > 1;

  return (
    <nav
      aria-label={`${labels.viewsNavLabel} (${navId})`}
      data-slot="crm-view-tabs"
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border/60 bg-card px-4 py-1.5"
    >
      <span
        className="mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-signal/10 text-signal"
        aria-hidden="true"
      >
        <LayoutGrid className="size-3.5" />
      </span>
      {views.map((view, index) => (
        <CrmViewTabItem
          key={view.id}
          view={view}
          index={index}
          active={view.id === activeViewId}
          canClose={canClose}
          labels={labels}
          onSelect={onSelectView}
          onClose={onCloseView}
        />
      ))}
      <button
        type="button"
        onClick={onCreateView}
        className="box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Plus className="size-3" aria-hidden="true" />
        {labels.newViewAction}
      </button>
    </nav>
  );
};
interface CrmPipelineStripProps {
  metrics: readonly CrmStageMetric[];
  selectedStageId: string;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStage: (stageId: string) => void;
}

interface CrmPipelineStageCardProps {
  metric: CrmStageMetric;
  selected: boolean;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}

const CrmPipelineStageCard = (p: CrmPipelineStageCardProps) => {
  const countText = p.labels.companiesCount(formatCrmCount(p.metric.count));
  const amountText = formatCrmAmount(p.metric.totalAmount, p.formatValue);

  return (
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="crm-stage-card"
      data-stage-id={p.metric.stage.id}
      onClick={p.onSelect}
      className={crmPipelineCardVariants({ selected: p.selected })}
    >
      <span className={crmStageDotVariants({ tone: p.metric.stage.tone })} aria-hidden="true" />
      <span className="font-medium text-foreground">{p.metric.stage.label}</span>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{amountText}</span>
      <span className="rounded bg-secondary px-1 py-px text-[10px] font-medium text-muted-foreground tabular-nums">
        {countText}
      </span>
    </button>
  );
};

const CrmPipelineStrip = ({
  metrics,
  selectedStageId,
  labels,
  formatValue,
  onSelectStage,
}: CrmPipelineStripProps) => {
  const regionId = useId();
  return (
    <section
      aria-label={`${labels.pipelineRegionLabel} (${regionId})`}
      data-slot="crm-pipeline-strip"
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border/50 bg-card px-4 py-1"
    >
      {metrics.map((metric) => {
        const selected = selectedStageId === metric.stage.id;
        return (
          <CrmPipelineStageCard
            key={metric.stage.id}
            metric={metric}
            selected={selected}
            labels={labels}
            formatValue={formatValue}
            onSelect={() => onSelectStage(selected ? "" : metric.stage.id)}
          />
        );
      })}
    </section>
  );
};

const CrmSearchInput = ({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: CrmScreenLabels;
  onQueryChange: (query: string) => void;
}) => {
  const uid = useId();
  return (
    <div className="relative flex items-center">
      <Search
        className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={`${uid}-search`}
        type="search"
        aria-label={labels.searchLabel}
        placeholder={labels.searchPlaceholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className={`${crmInputClass} w-48 pl-7 pr-6`}
      />
      {query && (
        <button
          type="button"
          aria-label={labels.clearSearchLabel}
          onClick={() => onQueryChange("")}
          className={`${crmIconButtonClass} absolute right-1`}
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

const CrmSortControls = ({
  sortField,
  sortDirection,
  labels,
  onSortFieldChange,
  onToggleSortDirection,
}: {
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  onSortFieldChange: (field: CrmSortField) => void;
  onToggleSortDirection: () => void;
}) => {
  const SortIcon = sortDirection === "asc" ? ArrowUpNarrowWide : ArrowDownWideNarrow;
  return (
    <div className="flex items-center gap-1">
      <select
        aria-label={labels.sortLabel}
        value={sortField}
        onChange={(event) => onSortFieldChange(event.target.value as CrmSortField)}
        className={crmSelectClass}
      >
        <option value="amount">{labels.fieldAmount}</option>
        <option value="name">{labels.fieldCompanyName}</option>
        <option value="probability">{labels.fieldProbability}</option>
        <option value="nextFollowUp">{labels.fieldNextFollowUp}</option>
      </select>
      <button
        type="button"
        aria-label={labels.sortDirectionToggle}
        onClick={onToggleSortDirection}
        className={crmSecondaryButtonClass}
      >
        <SortIcon className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

interface CrmToolbarProps {
  query: string;
  ownerFilter: string;
  owners: readonly string[];
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  matchedCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  labels: CrmScreenLabels;
  onQueryChange: (query: string) => void;
  onOwnerFilterChange: (owner: string) => void;
  onSortFieldChange: (field: CrmSortField) => void;
  onToggleSortDirection: () => void;
  onResetFilters: () => void;
}

const CrmToolbar = (props: CrmToolbarProps) => (
  <div
    data-slot="crm-toolbar"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex flex-wrap items-center gap-1.5">
      <CrmSearchInput
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <select
        aria-label={props.labels.ownerFilterLabel}
        value={props.ownerFilter}
        onChange={(event) => props.onOwnerFilterChange(event.target.value)}
        className={crmSelectClass}
      >
        <option value="">{props.labels.allOwnersOption}</option>
        {props.owners.map((owner) => (
          <option key={owner} value={owner}>
            {owner}
          </option>
        ))}
      </select>
      <CrmSortControls
        sortField={props.sortField}
        sortDirection={props.sortDirection}
        labels={props.labels}
        onSortFieldChange={props.onSortFieldChange}
        onToggleSortDirection={props.onToggleSortDirection}
      />
    </div>
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-muted-foreground tabular-nums">
        {props.labels.filteredSummary(
          formatCrmCount(props.matchedCount),
          formatCrmCount(props.totalCount),
        )}
      </span>
      {props.hasActiveFilters && (
        <button type="button" onClick={props.onResetFilters} className={crmSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          {props.labels.resetFilters}
        </button>
      )}
    </div>
  </div>
);
interface CrmEditingCell {
  companyId: string;
  field: CrmEditableField;
}

const CrmSortHeaderCell = ({
  field,
  label,
  icon,
  activeField,
  direction,
  onSort,
}: {
  field: CrmSortField;
  label: string;
  icon?: ReactNode;
  activeField: CrmSortField;
  direction: CrmSortDirection;
  onSort: (field: CrmSortField) => void;
}) => {
  const isActive = activeField === field;
  const ariaSort = isActive ? (direction === "asc" ? "ascending" : "descending") : "none";
  const SortIcon = direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="border-b border-r border-border/50 bg-card px-2.5 py-2 text-left text-[11px] font-medium text-muted-foreground last:border-r-0"
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {icon}
        <span>{label}</span>
        {isActive && <SortIcon className="size-3 shrink-0 text-foreground" aria-hidden="true" />}
      </button>
    </th>
  );
};

interface CrmStageCellProps {
  company: CrmCompanyRecord;
  stage?: CrmPipelineStage;
  stages: readonly CrmPipelineStage[];
  isEditing: boolean;
  labels: CrmScreenLabels;
  onStartEdit: () => void;
  onCommit: (nextStageId: string) => void;
  onCancel: () => void;
}

const CrmStageCell = (props: CrmStageCellProps) => {
  const ariaLabel = props.labels.editFieldLabel(props.company.name, props.labels.fieldStage);
  if (props.isEditing) {
    return (
      <select
        aria-label={ariaLabel}
        value={props.company.stageId}
        onChange={(event) => props.onCommit(event.target.value)}
        onBlur={props.onCancel}
        onKeyDown={(event) => {
          if (event.key === "Escape") props.onCancel();
        }}
        className={`${crmSelectClass} h-6.5`}
      >
        {props.stages.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    );
  }
  const tone = props.stage?.tone ?? "neutral";
  return (
    <button
      type="button"
      title={ariaLabel}
      onClick={props.onStartEdit}
      className={crmCellButtonClass}
    >
      <span className="sr-only">{ariaLabel}</span>
      <span className={crmStageBadgeVariants({ tone })}>
        {props.stage?.label ?? props.company.stageId}
      </span>
    </button>
  );
};

interface CrmInlineTextCellProps {
  companyName: string;
  fieldLabel: string;
  displayText: string;
  inputType: "text" | "number";
  initialValue: string;
  isEditing: boolean;
  labels: CrmScreenLabels;
  onStartEdit: () => void;
  onCommit: (rawValue: string) => void;
  onCancel: () => void;
}

const CrmInlineTextCell = (props: CrmInlineTextCellProps) => {
  const [draft, setDraft] = useState(props.initialValue);
  const ariaLabel = props.labels.editFieldLabel(props.companyName, props.fieldLabel);

  if (!props.isEditing) {
    return (
      <button
        type="button"
        title={ariaLabel}
        onClick={() => {
          setDraft(props.initialValue);
          props.onStartEdit();
        }}
        className={crmCellButtonClass}
      >
        <span className="sr-only">{ariaLabel}</span>
        <span className={props.inputType === "number" ? "font-mono tabular-nums" : ""}>
          {props.displayText}
        </span>
        <Pencil
          className="size-2.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/cell:opacity-100 group-focus-visible/cell:opacity-100"
          aria-hidden="true"
        />
      </button>
    );
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      props.onCommit(draft);
    } else if (event.key === "Escape") {
      event.preventDefault();
      props.onCancel();
    }
  };

  return (
    <input
      type={props.inputType}
      aria-label={ariaLabel}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => props.onCommit(draft)}
      onKeyDown={handleKeyDown}
      className={`${crmInputClass} h-6.5 w-24 bg-card`}
    />
  );
};
const CrmDetailStrip = (props: {
  company?: CrmCompanyRecord;
  stage?: CrmPipelineStage;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const { company, stage, labels, formatValue } = props;
  if (!company) return null;

  return (
    <footer
      data-slot="crm-detail-strip"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-card px-4 py-2 text-xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="font-medium text-foreground">
          {labels.detailHeading}：{company.name}
        </span>
        {stage && (
          <span className={crmStageBadgeVariants({ tone: stage.tone })}>{stage.label}</span>
        )}
        <span className="font-mono font-medium text-foreground tabular-nums">
          {formatCrmAmount(company.amount, formatValue)}
        </span>
        {company.contactName && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <User className="size-3" aria-hidden="true" />
            {company.contactName}
          </span>
        )}
        {company.contactEmail && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Mail className="size-3" aria-hidden="true" />
            {company.contactEmail}
          </span>
        )}
        {company.nextFollowUp && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Calendar className="size-3" aria-hidden="true" />
            {company.nextFollowUp}
          </span>
        )}
      </div>
      <p className="m-0 truncate text-muted-foreground">{company.notes ?? labels.noNotesHint}</p>
    </footer>
  );
};
const TONE_CYCLE: readonly CrmStageTone[] = [
  "neutral",
  "primary",
  "destructive",
  "warning",
  "success",
];

const pickDeterministicTone = (seed: string): CrmStageTone => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return TONE_CYCLE[Math.abs(hash) % TONE_CYCLE.length] ?? "neutral";
};

interface CrmRowEditProps {
  company: CrmCompanyRecord;
  editing: CrmEditingCell | null;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onStartEdit: (cell: CrmEditingCell) => void;
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => void;
  onCancelEdit: () => void;
}

const CrmCompanyNameCell = ({
  company,
  selected,
  onSelect,
}: {
  company: CrmCompanyRecord;
  selected: boolean;
  onSelect: (id: string) => void;
}) => {
  const monogram = company.name.trim().charAt(0) || "C";
  const tone = pickDeterministicTone(company.name);
  return (
    <td
      className={cn(
        "border-b border-r border-border/50 px-2.5 py-1.5",
        selected && "bg-signal/[0.04] ring-1 ring-inset ring-signal/80",
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelect(company.id)}
        className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded border-0 bg-transparent p-0.5 text-left text-xs font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-3 shrink-0 rounded-[3px] border",
            selected ? "border-signal bg-signal/20" : "border-border bg-card",
          )}
        />
        <span className={crmMonogramVariants({ tone })} aria-hidden="true">
          {monogram}
        </span>
        {company.name}
      </button>
    </td>
  );
};

const CrmIndustryTableCell = ({ industry }: { industry?: string }) => (
  <td className="border-b border-r border-border/50 px-2.5 py-1.5">
    {industry ? (
      <span className={crmIndustryBadgeVariants({ tone: pickDeterministicTone(industry) })}>
        {industry}
      </span>
    ) : (
      <span className="text-xs text-muted-foreground">—</span>
    )}
  </td>
);

const CrmStageTableCell = (
  props: CrmRowEditProps & { stage?: CrmPipelineStage; stages: readonly CrmPipelineStage[] },
) => {
  const { company, editing } = props;
  const stageEditing = editing?.companyId === company.id && editing.field === "stageId";
  return (
    <td className="border-b border-r border-border/50 px-2.5 py-1.5">
      <CrmStageCell
        company={company}
        stage={props.stage}
        stages={props.stages}
        isEditing={stageEditing}
        labels={props.labels}
        onStartEdit={() => props.onStartEdit({ companyId: company.id, field: "stageId" })}
        onCommit={(next) => {
          props.onCommitEdit(company.id, "stageId", next);
          props.onCancelEdit();
        }}
        onCancel={props.onCancelEdit}
      />
    </td>
  );
};

const CrmOwnerTableCell = (props: CrmRowEditProps) => (
  <td className="border-b border-r border-border/50 px-2.5 py-1.5">
    <CrmInlineTextCell
      companyName={props.company.name}
      fieldLabel={props.labels.fieldOwner}
      displayText={props.company.owner}
      inputType="text"
      initialValue={props.company.owner}
      isEditing={props.editing?.companyId === props.company.id && props.editing.field === "owner"}
      labels={props.labels}
      onStartEdit={() => props.onStartEdit({ companyId: props.company.id, field: "owner" })}
      onCommit={(next) => {
        const trimmed = next.trim();
        if (trimmed && trimmed !== props.company.owner) {
          props.onCommitEdit(props.company.id, "owner", trimmed);
        }
        props.onCancelEdit();
      }}
      onCancel={props.onCancelEdit}
    />
  </td>
);

const CrmAmountTableCell = (props: CrmRowEditProps) => (
  <td className="border-b border-r border-border/50 px-2.5 py-1.5">
    <CrmInlineTextCell
      companyName={props.company.name}
      fieldLabel={props.labels.fieldAmount}
      displayText={formatCrmAmount(props.company.amount, props.formatValue)}
      inputType="number"
      initialValue={String(props.company.amount)}
      isEditing={props.editing?.companyId === props.company.id && props.editing.field === "amount"}
      labels={props.labels}
      onStartEdit={() => props.onStartEdit({ companyId: props.company.id, field: "amount" })}
      onCommit={(raw) => {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed !== props.company.amount) {
          props.onCommitEdit(props.company.id, "amount", parsed);
        }
        props.onCancelEdit();
      }}
      onCancel={props.onCancelEdit}
    />
  </td>
);

interface CrmCompanyTableRowProps extends CrmRowEditProps {
  stage?: CrmPipelineStage;
  stages: readonly CrmPipelineStage[];
  selected: boolean;
  onSelectCompany: (id: string) => void;
}

const CrmCompanyTableRow = (props: CrmCompanyTableRowProps) => (
  <tr
    data-slot="crm-company-row"
    data-company-id={props.company.id}
    data-selected={props.selected ? "true" : undefined}
    className={props.selected ? "bg-secondary/25" : "bg-card hover:bg-secondary/35"}
  >
    <CrmCompanyNameCell
      company={props.company}
      selected={props.selected}
      onSelect={props.onSelectCompany}
    />
    <CrmIndustryTableCell industry={props.company.industry} />
    <CrmOwnerTableCell {...props} />
    <CrmAmountTableCell {...props} />
    <CrmStageTableCell {...props} />
    <td className="border-b border-r border-border/50 px-2.5 py-1.5 font-mono text-xs text-muted-foreground tabular-nums">
      {props.company.probability !== undefined ? `${props.company.probability}%` : "—"}
    </td>
    <td className="border-b border-border/50 px-2.5 py-1.5 font-mono text-xs text-muted-foreground tabular-nums">
      {props.company.nextFollowUp ?? "—"}
    </td>
  </tr>
);
interface CrmDataTableProps {
  companies: readonly CrmCompanyRecord[];
  stages: readonly CrmPipelineStage[];
  selectedCompanyId: string;
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSortColumn: (field: CrmSortField) => void;
  onSelectCompany: (companyId: string) => void;
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => void;
  onOpenCreate?: () => void;
}

const CRM_STATIC_TH_CLASS =
  "border-b border-r border-border/50 bg-card px-2.5 py-2 text-left text-[11px] font-medium text-muted-foreground last:border-r-0";
const CRM_TH_ICON_CLASS = "size-3 shrink-0 text-muted-foreground/80";

const CrmStaticTh = ({ label, icon }: { label: string; icon: ReactNode }) => (
  <th scope="col" className={CRM_STATIC_TH_CLASS}>
    <span className="inline-flex items-center gap-1.5">
      {icon}
      {label}
    </span>
  </th>
);

interface CrmColumnDef {
  key: string;
  field?: CrmSortField;
  labelKey:
    | "fieldCompanyName"
    | "fieldIndustry"
    | "fieldOwner"
    | "fieldAmount"
    | "fieldStage"
    | "fieldProbability"
    | "fieldNextFollowUp";
  Icon: typeof Building2;
}

const CRM_COLUMNS: readonly CrmColumnDef[] = [
  { key: "name", field: "name", labelKey: "fieldCompanyName", Icon: Building2 },
  { key: "industry", labelKey: "fieldIndustry", Icon: Tag },
  { key: "owner", labelKey: "fieldOwner", Icon: User },
  { key: "amount", field: "amount", labelKey: "fieldAmount", Icon: Hash },
  { key: "stage", labelKey: "fieldStage", Icon: CircleDot },
  { key: "probability", field: "probability", labelKey: "fieldProbability", Icon: Gauge },
  { key: "nextFollowUp", field: "nextFollowUp", labelKey: "fieldNextFollowUp", Icon: Calendar },
];

const CrmTableHead = ({
  sortField,
  sortDirection,
  labels,
  onSortColumn,
}: {
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  onSortColumn: (field: CrmSortField) => void;
}) => (
  <thead className="sticky top-0 z-10">
    <tr>
      {CRM_COLUMNS.map(({ key, field, labelKey, Icon }) => {
        const icon = <Icon className={CRM_TH_ICON_CLASS} aria-hidden="true" />;
        const label = labels[labelKey];
        if (!field) return <CrmStaticTh key={key} label={label} icon={icon} />;
        return (
          <CrmSortHeaderCell
            key={key}
            field={field}
            label={label}
            icon={icon}
            activeField={sortField}
            direction={sortDirection}
            onSort={onSortColumn}
          />
        );
      })}
    </tr>
  </thead>
);

const CrmTableAddRow = ({
  selectedIndex,
  onOpenCreate,
}: {
  selectedIndex: number;
  onOpenCreate?: () => void;
}) => (
  <tr>
    <td colSpan={7} className="border-b border-border/40 bg-card px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-2">
        {onOpenCreate ? (
          <button
            type="button"
            onClick={onOpenCreate}
            className="box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded border-0 bg-transparent px-1 py-0.5 text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
          >
            <Plus className="size-3" aria-hidden="true" />
            <span>添加一行</span>
          </button>
        ) : (
          <span />
        )}
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {selectedIndex >= 0 ? `A${selectedIndex + 1}` : "A1"}
        </span>
      </div>
    </td>
  </tr>
);

const CrmTableBody = (props: {
  companies: readonly CrmCompanyRecord[];
  stages: readonly CrmPipelineStage[];
  selectedCompanyId: string;
  editing: CrmEditingCell | null;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSelectCompany: (id: string) => void;
  onStartEdit: (cell: CrmEditingCell) => void;
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => void;
  onCancelEdit: () => void;
  onOpenCreate?: () => void;
}) => {
  const stageMap = new Map(props.stages.map((stage) => [stage.id, stage]));
  if (props.companies.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted-foreground">
            {props.labels.emptyTableHint}
          </td>
        </tr>
      </tbody>
    );
  }
  const selectedIndex = props.companies.findIndex((item) => item.id === props.selectedCompanyId);
  return (
    <tbody>
      {props.companies.map((company) => (
        <CrmCompanyTableRow
          key={company.id}
          company={company}
          stage={stageMap.get(company.stageId)}
          stages={props.stages}
          selected={company.id === props.selectedCompanyId}
          editing={props.editing}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectCompany={props.onSelectCompany}
          onStartEdit={props.onStartEdit}
          onCommitEdit={props.onCommitEdit}
          onCancelEdit={props.onCancelEdit}
        />
      ))}
      <CrmTableAddRow selectedIndex={selectedIndex} onOpenCreate={props.onOpenCreate} />
    </tbody>
  );
};

const CrmDataTable = (props: CrmDataTableProps) => {
  const regionId = useId();
  const [editing, setEditing] = useState<CrmEditingCell | null>(null);

  return (
    <section
      aria-label={`${props.labels.tableRegionLabel} (${regionId})`}
      data-slot="crm-table-region"
      className="flex min-h-0 flex-1 flex-col bg-card"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={crmScrollAreaClass}
      >
        <table className="w-full min-w-[680px] border-collapse text-left">
          <CrmTableHead
            sortField={props.sortField}
            sortDirection={props.sortDirection}
            labels={props.labels}
            onSortColumn={props.onSortColumn}
          />
          <CrmTableBody
            companies={props.companies}
            stages={props.stages}
            selectedCompanyId={props.selectedCompanyId}
            editing={editing}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectCompany={props.onSelectCompany}
            onStartEdit={setEditing}
            onCommitEdit={props.onCommitEdit}
            onCancelEdit={() => setEditing(null)}
            onOpenCreate={props.onOpenCreate}
          />
        </table>
      </div>
    </section>
  );
};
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

const useCrmScreenState = <TSource,>(props: CrmScreenProps<TSource>) => {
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

const createCrmViewActions = <TSource,>(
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

const createCrmRecordActions = <TSource,>(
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
