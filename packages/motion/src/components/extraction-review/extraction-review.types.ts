/**
 * ExtractionReview 的公开类型定义。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 文档来源：输入通道的名称与标识 */
export interface ReviewSource {
  name: string;
  logo?: ReactNode;
}

/** 字段在外部系统中的来源与调用记录 */
export interface FieldOrigin {
  source: string;
  logo?: ReactNode;
  call?: string;
  record?: string;
}

/** 字段的人工核对状态 */
export type ReviewFieldState = { status: "checked" } | { status: "wrong"; right?: string };

/** 从文档中抽取出的单个字段 */
export interface ReviewField {
  id: string;
  label: string;
  type: string;
  value: string;
  quote?: string;
  from?: FieldOrigin;
  /** 字段的核对结果状态，由外部数据驱动 */
  reviewState?: ReviewFieldState;
}

/** 一页待核对的来源文档 */
export interface ReviewDoc {
  id: string;
  short?: string;
  title: string;
  text: string;
  source?: ReviewSource;
  meta?: string;
  fields: readonly ReviewField[];
}

/** 执行抽取的智能体，像素标记由 id 决定 */
export interface ReviewModel {
  id: string;
  name: string;
  subtitle?: string;
}

/** 已保存的失败案例 */
export interface FailureCase {
  id: string;
  field: string;
  source: string;
  wrong: string;
  right?: string;
  reason: string;
  lesson: string;
  logo?: ReactNode;
  avoided?: number;
}

/** 纠错原因及根据字段与来源生成教训文案 */
export interface ReviewReason {
  label: string;
  lesson: (field: string, source: string) => string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ExtractionReviewData {
  docs: readonly ReviewDoc[];
  model: ReviewModel;
  cases?: readonly FailureCase[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ExtractionReviewLabels extends DataStateLabels {
  title: string;
  documentsNav: string;
  fieldsList: string;
  casesList: string;
  casesTitle: string;
  casesSubtitle: (modelName: string) => string;
  casesEmpty: string;
  fieldsEmpty: string;
  docTextEmpty: string;
  docTextAriaLabel: (title: string) => string;
  inputLabel: string;
  defaultSourceName: string;
  reading: string;
  readingTooltip: string;
  fromInputCount: (matched: number, total: number) => string;
  fromInputTooltip: string;
  whereItCameFrom: string;
  pickFieldHint: string;
  emptyValue: string;
  notInInput: string;
  emptyExplanation: string;
  badgeWrong: string;
  badgeChecked: string;
  badgeLookup: string;
  badgeInput: string;
  badgeEmpty: string;
  readingSr: string;
  markedWrongSr: string;
  looksRight: string;
  checkedByYou: string;
  markAsWrong: string;
  savedAsCase: string;
  rightValueLabel: string;
  whatWentWrong: string;
  cancel: string;
  saveCase: string;
  modelLookedUp: (modelName: string) => string;
  sourceReturned: (source: string, record: string) => string;
  avoidedPrefix: string;
  avoidedCount: (formatted: string) => string;
  newBadge: string;
}

export interface ExtractionReviewBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 工作台标题；提供时展示在顶部，非成功态始终可见 */
  title?: ReactNode;
  /** 纠错原因列表；省略时使用内置默认原因 */
  reasons?: readonly ReviewReason[];
  /** 受控的当前文档 ID */
  activeDocId?: string;
  /** 非受控的初始文档 ID */
  defaultDocId?: string;
  /** 切换当前文档时触发 */
  onActiveDocIdChange?: (docId: string) => void;
  /** 受控的当前选中字段 ID；null 表示未选中 */
  activeFieldId?: string | null;
  /** 非受控的初始选中字段 ID */
  defaultFieldId?: string;
  /** 选中或取消选中字段时触发 */
  onActiveFieldIdChange?: (fieldId: string | null) => void;
  /** 标记字段正确时触发；未提供时不渲染确认正确按钮 */
  onCheckField?: (field: ReviewField, doc: ReviewDoc) => void;
  /** 保存失败案例时触发；未提供时不渲染标记错误按钮 */
  onSaveCase?: (failureCase: FailureCase, doc: ReviewDoc) => void;
  /** 覆盖案例数量与避免次数的数值格式 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ExtractionReviewLabels>;
}

export type ExtractionReviewProps<TSource = ExtractionReviewData> = ExtractionReviewBaseProps &
  DataSourceProps<ExtractionReviewData, TSource>;
