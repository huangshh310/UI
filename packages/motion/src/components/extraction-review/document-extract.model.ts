/**
 * DocumentExtractionReview 的领域模型、队列派生状态与折线路径计算。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  DocumentExtractChoice,
  DocumentExtractChoicesMap,
  DocumentExtractData,
  DocumentExtractDecision,
  DocumentExtractField,
  DocumentExtractLabels,
  DocumentExtractSeverity,
} from "./document-extract.types.js";
import type { DeBoxVisualState } from "./document-extract.variants.js";

export const DEFAULT_DOCUMENT_EXTRACT_LABELS: DocumentExtractLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "正在加载文档核对数据",
  empty: "暂无待核对文档",
  error: "文档核对数据加载失败",
  retry: "重试",
  canvasAriaLabel: "源文档审阅画布",
  toCheckHeading: "待核对",
  queueProgress: (current, total) => `${current} / ${total}`,
  nextBadge: "下一项",
  allChecked: (count) => `已全部核对，人工确认 ${count} 项。`,
  onHold: (items) => `已挂起：${items.join("、")}。`,
  confidentHeading: "高置信度提取",
  fieldsHeading: "全部字段",
  checkedByYou: "人工已核对",
  pendingBeforePost: (remaining) => `还需核对 ${remaining} 项才可入账。`,
  onHoldFooter: "存在挂起项，解除后才可入账。",
  readyToPost: "核对完成，可批准入账。",
  approvedFooter: "已批准并入账。",
  rejectedFooter: "已驳回该单据。",
  rejectAction: "驳回",
  approveAction: "批准并入账",
  postedAction: "已入账",
};

export interface DeDisplayField {
  field: DocumentExtractField;
  displayValue: string;
  checkedByYou: boolean;
}

export type DeWireTone = "trail" | "risk" | "warn" | "info";

export interface DeWireTarget {
  fieldId: string;
  tone: DeWireTone;
  targetKind: "row" | "check";
}

export interface ComputedDocumentExtractModel {
  checkFields: readonly DocumentExtractField[];
  pendingChecks: readonly DocumentExtractField[];
  activeCheck: DocumentExtractField | null;
  queuedChecks: readonly DocumentExtractField[];
  activeStepNumber: number;
  heldNames: readonly string[];
  confirmedCount: number;
  displayFields: readonly DeDisplayField[];
  canApprove: boolean;
  wireTarget: DeWireTarget | null;
  boxStates: Readonly<Record<string, DeBoxVisualState>>;
}

export function isDeCheckField(field: DocumentExtractField): boolean {
  return field.needsCheck === true || (field.choices !== undefined && field.choices.length > 0);
}

export function findDeChoice(
  field: DocumentExtractField,
  choiceId: string | undefined,
): DocumentExtractChoice | undefined {
  if (!choiceId || !field.choices) return undefined;
  return field.choices.find((choice) => choice.id === choiceId);
}

function resolveDisplayValue(field: DocumentExtractField, choice: DocumentExtractChoice) {
  if (choice.resolvedValue === null) return null;
  if (choice.resolvedValue !== undefined) return choice.resolvedValue;
  return choice.outcome === "confirm" ? field.value : null;
}

function resolveWireTarget(
  fields: readonly DocumentExtractField[],
  displayFields: readonly DeDisplayField[],
  activeCheck: DocumentExtractField | null,
  pointedId: string | null,
): DeWireTarget | null {
  if (pointedId) {
    const pointedField = fields.find((f) => f.id === pointedId);
    if (pointedField?.rect) {
      const inRows = displayFields.some((entry) => entry.field.id === pointedId);
      return {
        fieldId: pointedId,
        tone: "trail",
        targetKind: inRows ? "row" : "check",
      };
    }
  }
  if (activeCheck?.rect) {
    const severity: DocumentExtractSeverity = activeCheck.severity ?? "warn";
    return {
      fieldId: activeCheck.id,
      tone: severity,
      targetKind: "check",
    };
  }
  return null;
}

function resolveBoxState(
  field: DocumentExtractField,
  choice: DocumentExtractChoice | undefined,
  isPointed: boolean,
  activeCheckId: string | null,
): DeBoxVisualState {
  if (isPointed) return "pointed";
  if (!isDeCheckField(field)) return "idle";
  if (!choice) {
    return field.id === activeCheckId ? (field.severity ?? "warn") : "idle";
  }
  if (choice.outcome === "hold") return "held";
  if (choice.outcome === "confirm") return "confirmed";
  return "idle";
}

interface PartitionedFields {
  checkFields: DocumentExtractField[];
  confidentEntries: DeDisplayField[];
  confirmedEntries: DeDisplayField[];
  pendingChecks: DocumentExtractField[];
  heldNames: string[];
  confirmedCount: number;
}

function partitionFields(
  fields: readonly DocumentExtractField[],
  choices: DocumentExtractChoicesMap,
): PartitionedFields {
  const result: PartitionedFields = {
    checkFields: [],
    confidentEntries: [],
    confirmedEntries: [],
    pendingChecks: [],
    heldNames: [],
    confirmedCount: 0,
  };

  for (const field of fields) {
    if (!isDeCheckField(field)) {
      result.confidentEntries.push({ field, displayValue: field.value, checkedByYou: false });
      continue;
    }
    result.checkFields.push(field);
    const chosen = findDeChoice(field, choices[field.id]);
    if (!chosen) {
      result.pendingChecks.push(field);
      continue;
    }
    if (chosen.outcome === "hold") {
      result.heldNames.push(chosen.holdLabel ?? field.shortName ?? field.label);
      continue;
    }
    if (chosen.outcome === "confirm") result.confirmedCount += 1;
    const nextValue = resolveDisplayValue(field, chosen);
    if (nextValue) {
      result.confirmedEntries.push({ field, displayValue: nextValue, checkedByYou: true });
    }
  }
  return result;
}

function computeBoxStates(
  fields: readonly DocumentExtractField[],
  choices: DocumentExtractChoicesMap,
  pointedId: string | null,
  activeCheckId: string | null,
): Readonly<Record<string, DeBoxVisualState>> {
  const boxStates: Record<string, DeBoxVisualState> = Object.create(null);
  for (const field of fields) {
    if (!field.rect) continue;
    const chosen = findDeChoice(field, choices[field.id]);
    boxStates[field.id] = resolveBoxState(field, chosen, pointedId === field.id, activeCheckId);
  }
  return boxStates;
}

export function buildDocumentExtractModel(
  data: DocumentExtractData,
  choices: DocumentExtractChoicesMap,
  pointedId: string | null,
  decision: DocumentExtractDecision,
): ComputedDocumentExtractModel {
  const parts = partitionFields(data.fields, choices);
  const activeCheck = parts.pendingChecks[0] ?? null;
  const displayFields = [...parts.confidentEntries, ...parts.confirmedEntries];
  const totalChecks = parts.checkFields.length;
  const pendingCount = parts.pendingChecks.length;

  return {
    checkFields: parts.checkFields,
    pendingChecks: parts.pendingChecks,
    activeCheck,
    queuedChecks: parts.pendingChecks.slice(1),
    activeStepNumber: Math.min(totalChecks, totalChecks - pendingCount + 1),
    heldNames: parts.heldNames,
    confirmedCount: parts.confirmedCount,
    displayFields,
    canApprove: pendingCount === 0 && parts.heldNames.length === 0 && decision === "pending",
    wireTarget: resolveWireTarget(data.fields, displayFields, activeCheck, pointedId),
    boxStates: computeBoxStates(data.fields, choices, pointedId, activeCheck?.id ?? null),
  };
}

/** 生成直角圆角折线 SVG 路径（从标注框右侧连向右侧列表项或核对卡片） */
export function buildDeElbowPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  midX: number,
): string {
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const dir = dy > 0 ? 1 : -1;
  const r = Math.max(0, Math.min(8, Math.abs(dy) / 2, Math.abs(midX - x1), Math.abs(x2 - midX)));
  return [
    `M ${x1} ${y1}`,
    `H ${midX - r}`,
    `Q ${midX} ${y1} ${midX} ${y1 + dir * r}`,
    `V ${y2 - dir * r}`,
    `Q ${midX} ${y2} ${midX + r} ${y2}`,
    `H ${x2}`,
  ].join(" ");
}
