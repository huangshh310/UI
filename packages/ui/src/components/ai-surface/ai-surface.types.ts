/**
 * AiSurface 协议顶层视图、JSON Schema 数据契约、优先级渲染器与协同事件类型定义。
 */
import type { ComponentProps, ComponentType, ReactNode } from "react";
import type { SurfaceButtonIntent, SurfaceNode } from "./ai-surface-0-nodes.js";

export type SurfaceTone = "neutral" | "signal" | "success" | "warning" | "danger" | "info";
export type SurfaceStatus = "idle" | "pending" | "running" | "done" | "error" | "cancelled";
export type SurfaceRuleEffect = "SHOW" | "HIDE" | "ENABLE" | "DISABLE";

export interface SurfaceRuleCondition {
  scope: string;
  eq?: unknown;
  neq?: unknown;
  truthy?: boolean;
}

export interface SurfaceRule {
  effect: SurfaceRuleEffect;
  condition: SurfaceRuleCondition;
}

export type SurfaceFieldType = "string" | "number" | "integer" | "boolean";

export interface SurfaceEnumOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

export interface SurfacePropertySchema {
  type: SurfaceFieldType;
  title?: string;
  description?: string;
  default?: unknown;
  enum?: string[];
  oneOf?: SurfaceEnumOption[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: "textarea" | "email" | "url" | "password";
}

export interface SurfaceDataSchema {
  type?: "object";
  title?: string;
  description?: string;
  properties: Record<string, SurfacePropertySchema>;
  required?: string[];
}

export type SurfaceNodeKind = SurfaceNode["kind"];
export type SurfaceRegionInput = SurfaceNode | SurfaceNode[];

export interface SurfaceView {
  title?: string;
  main: SurfaceRegionInput;
  dock?: SurfaceRegionInput;
  layer?: SurfaceRegionInput;
}

export type SurfacePatch =
  | { op: "replace"; targetId: string; node: SurfaceNode }
  | { op: "mergeProps"; targetId: string; patch: Record<string, unknown> }
  | { op: "appendItems"; targetId: string; items: unknown[] }
  | { op: "remove"; targetId: string };

export interface SurfaceActionEvent {
  actionId: string;
  nodeId: string;
  payload?: Record<string, unknown>;
  values: Record<string, unknown>;
}

export type SurfaceAnswer =
  | { status: "submitted"; actionId: string; values: Record<string, unknown> }
  | { status: "cancelled"; actionId?: string; reason?: string }
  | { status: "unsupported"; fallbackText: string };

/** AiSurface 内部生成的全部文案；含变量的文案为函数 */
export interface AiSurfaceLabels {
  /** 自动推导表单时的提交按钮文案 */
  submit: string;
  /** 自动推导表单时的取消按钮文案 */
  cancel: string;
  /** 下拉选择器默认占位文案 */
  selectPlaceholder: string;
  /** 表格空行默认文案 */
  emptyTable: string;
  /** 语义状态徽章文案 */
  statusIdle: string;
  statusPending: string;
  statusRunning: string;
  statusDone: string;
  statusError: string;
  statusCancelled: string;
  /** Schema 同步校验提示模板 */
  validationRequired: (label: string) => string;
  validationNumber: (label: string) => string;
  validationInteger: (label: string) => string;
  validationMin: (label: string, min: number) => string;
  validationMax: (label: string, max: number) => string;
  validationMinLength: (label: string, min: number) => string;
  validationMaxLength: (label: string, max: number) => string;
  validationPatternLength: (label: string) => string;
  validationPatternMismatch: (label: string) => string;
  validationPatternInvalid: (label: string) => string;
  validationEnum: (label: string) => string;
}

export interface SurfaceTesterContext {
  schema?: SurfaceDataSchema;
  propertySchema?: SurfacePropertySchema;
  data: Record<string, unknown>;
  streaming: boolean;
}

export type SurfaceTester = (node: SurfaceNode, ctx: SurfaceTesterContext) => number;
export type SurfacePredicate = (node: SurfaceNode, ctx: SurfaceTesterContext) => boolean;

export interface SurfaceRendererProps {
  node: SurfaceNode;
  nodeId: string;
  disabled: boolean;
  readOnly?: boolean;
  streaming: boolean;
  schema?: SurfaceDataSchema;
  propertySchema?: SurfacePropertySchema;
  data: Record<string, unknown>;
  errors: Record<string, string>;
  labels?: AiSurfaceLabels;
  onValueChange: (field: string, value: unknown) => void;
  onTriggerAction: (
    actionId: string,
    nodeId: string,
    intent?: SurfaceButtonIntent,
    payload?: Record<string, unknown>,
  ) => void;
  renderNode: (child: SurfaceNode, pathId: string, parentDisabled?: boolean) => ReactNode;
}

export interface SurfaceRendererEntry {
  id: string;
  tester: SurfaceTester;
  renderer: ComponentType<SurfaceRendererProps>;
}

export interface AiSurfaceProps extends Omit<ComponentProps<"div">, "children" | "onError"> {
  uischema?: SurfaceView;
  schema?: SurfaceDataSchema;
  data?: Record<string, unknown>;
  defaultData?: Record<string, unknown>;
  onDataChange?: (data: Record<string, unknown>, changedField: string) => void;
  errors?: Record<string, string>;
  /** 顶层表单错误信息，提供时渲染 role="alert" 并标记容器 aria-invalid */
  error?: ReactNode;
  renderers?: SurfaceRendererEntry[];
  streaming?: boolean;
  disabled?: boolean;
  /** 全局只读模式，阻止内部表单控件修改值 */
  readOnly?: boolean;
  /** 标记表单整体必填状态 */
  required?: boolean;
  /** 覆盖组件内部默认文案与校验提示 */
  labels?: Partial<AiSurfaceLabels>;
  onAction?: (event: SurfaceActionEvent) => void;
  onResolve?: (answer: SurfaceAnswer) => void;
}
