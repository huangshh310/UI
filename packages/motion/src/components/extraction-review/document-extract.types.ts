/**
 * DocumentExtractionReview 的公开类型定义。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode, Ref } from "react";

/** 文档画布内的百分比标注区域（0-100） */
export interface DocumentExtractRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 左侧源文档画布描述 */
export interface DocumentExtractPage {
  node: ReactNode;
  width: number;
  height: number;
  caption?: string;
}

/** 待核对项的告警级别 */
export type DocumentExtractSeverity = "risk" | "warn" | "info";

/** 待核对项决策选项的语义结果 */
export type DocumentExtractChoiceOutcome = "confirm" | "hold" | "clear";

/** 待核对项的单个决策选项 */
export interface DocumentExtractChoice {
  id: string;
  label: string;
  outcome: DocumentExtractChoiceOutcome;
  /** 确认后在字段列表中展示的值；未传时沿用字段 value，传 null 表示留空不入列 */
  resolvedValue?: string | null;
  /** outcome 为 hold 时展示在挂起横幅中的简短字段名 */
  holdLabel?: string;
  emphasis?: "primary" | "secondary";
}

/** 待核对项的上下文引用（例如来源邮件片段） */
export interface DocumentExtractQuote {
  source?: string;
  text: string;
  highlight?: string;
}

/** 文档提取字段（高置信度字段与待核对项统一建模） */
export interface DocumentExtractField {
  id: string;
  label: string;
  value: string;
  rect?: DocumentExtractRect;
  needsCheck?: boolean;
  alertTitle?: string;
  alertValue?: string;
  reason?: string;
  severity?: DocumentExtractSeverity;
  /** 当字段具备 rect 时默认渲染局部放大裁剪；传 false 关闭，或传入自定义裁剪框 */
  crop?: boolean | DocumentExtractRect;
  quote?: DocumentExtractQuote;
  shortName?: string;
  choices?: readonly DocumentExtractChoice[];
}

/** DocumentExtractionReview 数据模型 */
export interface DocumentExtractData {
  label?: string;
  title: string | readonly [string, string];
  page: DocumentExtractPage;
  fields: readonly DocumentExtractField[];
}

/** 待核对项的选择结果映射（fieldId -> choiceId） */
export type DocumentExtractChoicesMap = Readonly<Record<string, string>>;

/** 单据最终审批决策状态 */
export type DocumentExtractDecision = "pending" | "approved" | "rejected";

/** 命令式控制句柄 */
export interface DocumentExtractHandle {
  point: (fieldId: string | null) => void;
  choose: (fieldId: string, choiceId: string) => void;
  approve: () => boolean;
  reset: () => void;
}

/** 组件内部全部可见文案（支持完整覆盖与国际化） */
export interface DocumentExtractLabels extends DataStateLabels {
  canvasAriaLabel: string;
  toCheckHeading: string;
  queueProgress: (current: number, total: number) => string;
  nextBadge: string;
  allChecked: (confirmedCount: number) => string;
  onHold: (heldNames: readonly string[]) => string;
  confidentHeading: string;
  fieldsHeading: string;
  checkedByYou: string;
  pendingBeforePost: (remaining: number) => string;
  onHoldFooter: string;
  readyToPost: string;
  approvedFooter: string;
  rejectedFooter: string;
  rejectAction: string;
  approveAction: string;
  postedAction: string;
}

/** 业务回调、受控属性与外观配置 */
export interface DocumentExtractionReviewBaseProps
  extends DataStatusProps, Omit<ComponentProps<"article">, "title" | "onError"> {
  handleRef?: Ref<DocumentExtractHandle | null>;
  choices?: DocumentExtractChoicesMap;
  defaultChoices?: DocumentExtractChoicesMap;
  onChoose?: (
    fieldId: string,
    choice: DocumentExtractChoice,
    nextChoices: DocumentExtractChoicesMap,
  ) => void;
  pointedId?: string | null;
  defaultPointedId?: string | null;
  onPointChange?: (fieldId: string | null) => void;
  decision?: DocumentExtractDecision;
  defaultDecision?: DocumentExtractDecision;
  onApprove?: (choices: DocumentExtractChoicesMap) => void;
  onReject?: (choices: DocumentExtractChoicesMap) => void;
  labels?: Partial<DocumentExtractLabels>;
}

/** 联合 DataSourceProps，支持直接传入标准数据或经 adapter 适配任意业务结构 */
export type DocumentExtractionReviewProps<TSource = DocumentExtractData> =
  DocumentExtractionReviewBaseProps & DataSourceProps<DocumentExtractData, TSource>;
