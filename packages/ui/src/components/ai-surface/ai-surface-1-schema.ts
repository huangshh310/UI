/**
 * JSON Schema 数据契约解析、默认值提取、缺省 uischema 自动推导与同步字段校验。
 */
import type { SurfaceControlNode, SurfaceNode } from "./ai-surface-0-nodes.js";
import type {
  AiSurfaceLabels,
  SurfaceDataSchema,
  SurfacePropertySchema,
  SurfaceView,
} from "./ai-surface.types.js";

const SCOPE_PREFIX = "#/properties/";

export const DEFAULT_AI_SURFACE_LABELS: AiSurfaceLabels = {
  submit: "提交",
  cancel: "取消",
  selectPlaceholder: "请选择",
  emptyTable: "暂无数据",
  statusIdle: "待命",
  statusPending: "等待中",
  statusRunning: "执行中",
  statusDone: "已完成",
  statusError: "异常",
  statusCancelled: "已取消",
  validationRequired: (label) => `请填写${label}`,
  validationNumber: (label) => `${label}必须是有效数字`,
  validationInteger: (label) => `${label}必须是整数`,
  validationMin: (label, min) => `${label}不能小于 ${min}`,
  validationMax: (label, max) => `${label}不能大于 ${max}`,
  validationMinLength: (label, min) => `${label}至少需要 ${min} 个字符`,
  validationMaxLength: (label, max) => `${label}最多不超过 ${max} 个字符`,
  validationPatternLength: (label) => `${label}超出格式校验长度上限`,
  validationPatternMismatch: (label) => `${label}格式不符合要求`,
  validationPatternInvalid: (label) => `${label}校验规则无效`,
  validationEnum: (label) => `${label}不在允许的选项范围内`,
};

export const scopeToField = (scope: string): string =>
  scope.startsWith(SCOPE_PREFIX) ? scope.slice(SCOPE_PREFIX.length) : scope;

export const resolvePropertySchema = (
  schema: SurfaceDataSchema | undefined,
  scope: string,
): SurfacePropertySchema | undefined => {
  if (!schema) return undefined;
  const field = scopeToField(scope);
  return Object.hasOwn(schema.properties, field) ? schema.properties[field] : undefined;
};

export const deriveDefaultData = (
  schema: SurfaceDataSchema | undefined,
  initial?: Record<string, unknown>,
): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  if (schema) {
    for (const [key, prop] of Object.entries(schema.properties)) {
      if (prop.default !== undefined) result[key] = prop.default;
    }
  }
  return initial ? { ...result, ...initial } : result;
};

const toControlNode = (
  field: string,
  prop: SurfacePropertySchema,
  requiredSet: Set<string>,
): SurfaceControlNode => ({
  kind: "control",
  key: field,
  scope: `${SCOPE_PREFIX}${field}`,
  label: prop.title ?? field,
  description: prop.description,
  required: requiredSet.has(field),
});

export const deriveUiSchema = (
  schema: SurfaceDataSchema,
  labels: AiSurfaceLabels = DEFAULT_AI_SURFACE_LABELS,
): SurfaceView => {
  const requiredSet = new Set(schema.required ?? []);
  const controls: SurfaceNode[] = Object.entries(schema.properties).map(([field, prop]) =>
    toControlNode(field, prop, requiredSet),
  );
  const actions: SurfaceNode = {
    kind: "actions",
    key: "form-actions",
    align: "end",
    items: [
      { kind: "button", key: "cancel", actionId: "cancel", label: labels.cancel, intent: "cancel" },
      { kind: "button", key: "submit", actionId: "submit", label: labels.submit, intent: "submit" },
    ],
  };

  if (schema.title) {
    return {
      main: {
        kind: "card",
        key: "auto-form",
        head: { title: schema.title, description: schema.description },
        foot: actions,
        children: controls,
      },
    };
  }
  return { main: [...controls, actions] };
};

const isEmptyValue = (value: unknown): boolean =>
  value === undefined || value === null || value === "";

const validateNumericRules = (
  label: string,
  prop: SurfacePropertySchema,
  value: unknown,
  labels: AiSurfaceLabels,
): string | null => {
  const num = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(num)) return labels.validationNumber(label);
  if (prop.type === "integer" && !Number.isInteger(num)) return labels.validationInteger(label);
  if (prop.minimum !== undefined && num < prop.minimum)
    return labels.validationMin(label, prop.minimum);
  if (prop.maximum !== undefined && num > prop.maximum)
    return labels.validationMax(label, prop.maximum);
  return null;
};

const validateStringRules = (
  label: string,
  prop: SurfacePropertySchema,
  value: unknown,
  labels: AiSurfaceLabels,
): string | null => {
  const text = String(value);
  if (prop.minLength !== undefined && text.length < prop.minLength) {
    return labels.validationMinLength(label, prop.minLength);
  }
  if (prop.maxLength !== undefined && text.length > prop.maxLength) {
    return labels.validationMaxLength(label, prop.maxLength);
  }
  if (prop.pattern) {
    if (text.length > 4096) return labels.validationPatternLength(label);
    try {
      if (!new RegExp(prop.pattern).test(text)) {
        return labels.validationPatternMismatch(label);
      }
    } catch {
      return labels.validationPatternInvalid(label);
    }
  }
  return null;
};

const validateEnumRules = (
  label: string,
  prop: SurfacePropertySchema,
  value: unknown,
  labels: AiSurfaceLabels,
): string | null => {
  const allowed = prop.enum ?? prop.oneOf?.map((item) => item.value);
  if (!allowed || allowed.includes(String(value))) return null;
  return labels.validationEnum(label);
};

const validateFieldValue = (
  field: string,
  prop: SurfacePropertySchema,
  value: unknown,
  isRequired: boolean,
  labels: AiSurfaceLabels,
): string | null => {
  const label = prop.title ?? field;
  if (isEmptyValue(value)) return isRequired ? labels.validationRequired(label) : null;
  const enumErr = validateEnumRules(label, prop, value, labels);
  if (enumErr) return enumErr;
  if (prop.type === "number" || prop.type === "integer") {
    return validateNumericRules(label, prop, value, labels);
  }
  if (prop.type === "string") return validateStringRules(label, prop, value, labels);
  return null;
};

export const validateSurfaceData = (
  schema: SurfaceDataSchema | undefined,
  data: Record<string, unknown>,
  labels: AiSurfaceLabels = DEFAULT_AI_SURFACE_LABELS,
): Record<string, string> => {
  if (!schema) return {};
  const requiredSet = new Set(schema.required ?? []);
  const errors = Object.create(null) as Record<string, string>;
  for (const [field, prop] of Object.entries(schema.properties)) {
    const fieldValue = Object.hasOwn(data, field) ? data[field] : undefined;
    const message = validateFieldValue(field, prop, fieldValue, requiredSet.has(field), labels);
    if (message) errors[field] = message;
  }
  return errors;
};
