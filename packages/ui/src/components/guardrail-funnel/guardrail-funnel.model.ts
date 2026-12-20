import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  GuardrailExample,
  GuardrailFunnelLabels,
  GuardrailStage,
  GuardrailTone,
} from "./guardrail-funnel.types.js";

export interface GuardrailStageGeometry {
  stage: GuardrailStage;
  tone: GuardrailTone;
  entry: number;
  passed: number;
  blocked: number;
  changed: number;
  passRate: number;
  entryWidth: number;
  passWidth: number;
  nextEntryWidth: number | null;
  changedWidth: number;
  subtitle: string;
}

export interface GuardrailTextSegment {
  text: string;
  highlighted: boolean;
}

export const DEFAULT_GUARDRAIL_FUNNEL_LABELS: GuardrailFunnelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "安全护栏",
  live: "实时",
  rangeGroup: "统计时间范围",
  blocked: "拦截",
  changed: "已改写",
  resolved: "已由你放行",
  announceRange: (label) => `时间范围已切换为 ${label}`,
  announceStage: (label) => `已选中阶段：${label}`,
  announceAction: (label) => `已处理：${label}`,
};

const defaultNumberFormatter = new Intl.NumberFormat();

export function formatGuardrailCount(value: number): string {
  return defaultNumberFormatter.format(Math.max(0, Math.round(value)));
}

export function formatGuardrailPercent(ratio: number): string {
  const clamped = Math.max(0, Math.min(1, ratio));
  const pct = clamped * 100;
  if (pct >= 99.95) return "100%";
  if (pct <= 0.04) return "0%";
  return `${pct.toFixed(1)}%`;
}

/**
 * 将通过比例映射为居中漏斗的视觉宽度百分比。
 * 采用温和非线性压缩，使 5%~20% 的阶段损耗在视觉上有清晰的阶梯层次，
 * 同时保持单调性与上下层严丝合缝的几何衔接。
 */
export function mapFunnelVisualWidth(value: number, rootTotal: number): number {
  if (rootTotal <= 0) return 100;
  const ratio = Math.max(0, Math.min(1, value / rootTotal));
  const loss = 1 - ratio;
  const shrink = Math.min(72, Math.pow(loss, 0.78) * 145);
  return Number((100 - shrink).toFixed(2));
}

function resolveStageTone(stage: GuardrailStage, index: number, total: number): GuardrailTone {
  if (stage.tone) return stage.tone;
  if (index === 0) return "neutral";
  if (index === total - 1) return "success";
  if ((stage.changed ?? 0) > 0 && (stage.blocked ?? 0) === 0) return "violet";
  return "orange";
}

function buildStageSubtitle(
  stage: GuardrailStage,
  formatValue: (value: number) => string,
  labels: Pick<GuardrailFunnelLabels, "blocked" | "changed">,
): string {
  const blocked = stage.blocked ?? 0;
  const changed = stage.changed ?? 0;
  if (blocked > 0) {
    return `${formatValue(blocked)} ${stage.blockedLabel ?? labels.blocked}`;
  }
  if (changed > 0) {
    return `${formatValue(changed)} ${stage.changedLabel ?? labels.changed}`;
  }
  return stage.caption ?? "";
}

export function computeFunnelGeometry(
  stages: readonly GuardrailStage[],
  formatValue: (value: number) => string = formatGuardrailCount,
  labels: Pick<GuardrailFunnelLabels, "blocked" | "changed"> = DEFAULT_GUARDRAIL_FUNNEL_LABELS,
): GuardrailStageGeometry[] {
  if (stages.length === 0) return [];
  const first = stages[0]!;
  const rootTotal = Math.max(1, first.passed + (first.blocked ?? 0));

  const raw = stages.map((stage, index) => {
    const blocked = Math.max(0, stage.blocked ?? 0);
    const passed = Math.max(0, stage.passed);
    const changed = Math.max(0, stage.changed ?? 0);
    const entry = passed + blocked;
    const entryWidth = mapFunnelVisualWidth(entry, rootTotal);
    const passWidth = mapFunnelVisualWidth(passed, rootTotal);
    const changedRatio = passed > 0 ? Math.min(1, changed / passed) : 0;
    const changedWidth =
      changed > 0 ? Number(Math.max(12, Math.min(68, changedRatio * 100)).toFixed(2)) : 0;

    return {
      stage,
      tone: resolveStageTone(stage, index, stages.length),
      entry,
      passed,
      blocked,
      changed,
      passRate: passed / rootTotal,
      entryWidth,
      passWidth,
      nextEntryWidth: null as number | null,
      changedWidth,
      subtitle: buildStageSubtitle(stage, formatValue, labels),
    };
  });

  for (let i = 0; i < raw.length - 1; i++) {
    raw[i]!.nextEntryWidth = raw[i + 1]!.entryWidth;
  }

  return raw;
}

/**
 * 切分样本正文与高亮片段。
 * 隐私安全约束：若提供 replace，则用脱敏后的 replace 取代 match，原始敏感文本不会进入 DOM。
 */
export function splitExampleSegments(example: GuardrailExample): GuardrailTextSegment[] {
  const { text, match, replace } = example;
  if (!match) {
    return [{ text, highlighted: false }];
  }
  const index = text.indexOf(match);
  if (index === -1) {
    if (replace) {
      return [
        { text, highlighted: false },
        { text: ` ${replace}`, highlighted: true },
      ];
    }
    return [{ text, highlighted: false }];
  }

  const segments: GuardrailTextSegment[] = [];
  if (index > 0) {
    segments.push({ text: text.slice(0, index), highlighted: false });
  }
  segments.push({ text: replace ?? match, highlighted: true });
  const tailStart = index + match.length;
  if (tailStart < text.length) {
    segments.push({ text: text.slice(tailStart), highlighted: false });
  }
  return segments;
}

export function resolveDefaultStageId(
  stages: readonly GuardrailStage[],
  preferred?: string,
): string | undefined {
  if (preferred && stages.some((item) => item.id === preferred)) {
    return preferred;
  }
  const firstWithExamples = stages.find((item) => (item.examples?.length ?? 0) > 0);
  return firstWithExamples?.id ?? stages[0]?.id;
}
