import type { ChatComposerModel } from "@matt-ui/ui/chat-composer";
import type {
  RevenueChatLabels,
  RevenueChatQuote,
  RevenueSplitTone,
} from "./revenue-chat.types.js";

export const RCB_PIXEL_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 0, 1];

export const RCB_DEFAULT_TONES: readonly RevenueSplitTone[] = ["blue", "purple", "teal", "amber"];

export const DEFAULT_REVENUE_MODELS: readonly ChatComposerModel[] = [
  { id: "auto", name: "自动", description: "按问题复杂度自动匹配分析模型" },
  { id: "deep", name: "深思分析", description: "擅长多维归因、预测与异常拆解" },
  { id: "fast", name: "极速洞察", description: "低延迟返回核心指标与图表摘要" },
];

export const DEFAULT_REVENUE_STARTERS: readonly string[] = [
  "上季度整体营收表现如何？",
  "按大区拆分营收",
  "预测 Q4 走势",
];

export const DEFAULT_REVENUE_CHAT_LABELS: RevenueChatLabels = {
  loading: "正在载入营收分析对话…",
  empty: "暂无营收对话记录",
  error: "营收对话加载失败",
  retry: "重试",
  regionLabel: "营收图表对话助手",
  threadLabel: "营收分析对话记录",
  thinkingLabel: "正在读取账单系统与客户库…",
  sourcesPrefix: "数据来源",
  copyLabel: "复制回答",
  copiedLabel: "已复制回答",
  exportLabel: "导出数据",
  exportedLabel: "已导出摘要",
  helpfulLabel: "标记有帮助",
  retryAnswerLabel: "重新生成",
  dragHint: "横向拖拽图表可框选区间并针对该时段追问",
  keyboardDragHint: "按 Enter 开始选区，方向键扩展，再次 Enter 追问",
  barHint: "点击任意柱体即可针对该区域追问",
  askPlaceholder: (label) => `就 ${label} 提问…`,
  askSubmitLabel: "提交追问",
  askCloseLabel: "关闭追问浮层",
  emptyHeading: "从任意经营问题开始",
  emptySubtitle: "支持自动生成 KPI 卡片、同比趋势、大区拆解与季度预测，并可在图表上直接框选追问。",
  composerPlaceholder: "询问营收趋势、客户大区或套餐结构…",
};

export function formatRcMoneyK(valueK: number): string {
  const safe = Number.isFinite(valueK) ? valueK : 0;
  if (Math.abs(safe) >= 1_000) return `$${(safe / 1_000).toFixed(2)}M`;
  return `$${Math.round(safe)}K`;
}

export function formatRcDollars(dollars: number): string {
  const safe = Number.isFinite(dollars) ? dollars : 0;
  if (Math.abs(safe) >= 1_000_000) return `$${(safe / 1_000_000).toFixed(2)}M`;
  if (Math.abs(safe) >= 1_000) return `$${Math.round(safe / 1_000)}k`;
  return `$${Math.round(safe)}`;
}

export function normalizeRcQuote(quote?: string | RevenueChatQuote): RevenueChatQuote | null {
  if (!quote) return null;
  if (typeof quote === "string") return { label: quote };
  return quote;
}

export function isKpiChangePositive(change: string | undefined, explicit?: boolean): boolean {
  if (explicit !== undefined) return explicit;
  if (!change) return true;
  const trimmed = change.trim();
  if (trimmed.startsWith("+")) return true;
  if (trimmed.startsWith("-")) return false;
  return true;
}

export interface LinePointCoord {
  x: number;
  y: number;
  value: number;
}

export function buildRcLinePath(
  values: readonly (number | null)[],
  width: number,
  height: number,
  minVal: number,
  maxVal: number,
): { path: string; area: string; coords: (LinePointCoord | null)[] } {
  const padX = 12;
  const padTop = 10;
  const padBottom = 10;
  const plotW = Math.max(1, width - padX * 2);
  const plotH = Math.max(1, height - padTop - padBottom);
  const span = Math.max(1, maxVal - minVal);
  const count = Math.max(1, values.length - 1);

  const coords: (LinePointCoord | null)[] = values.map((v, i) => {
    if (v === null || !Number.isFinite(v)) return null;
    const x = padX + (i / count) * plotW;
    const y = padTop + (1 - (v - minVal) / span) * plotH;
    return { x, y, value: v };
  });

  const valid = coords.filter((c): c is LinePointCoord => c !== null);
  if (valid.length === 0) return { path: "", area: "", coords };

  const cmds: string[] = [];
  let started = false;
  for (const pt of coords) {
    if (!pt) {
      started = false;
      continue;
    }
    cmds.push(`${started ? "L" : "M"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    started = true;
  }
  const path = cmds.join(" ");
  const first = valid[0]!;
  const last = valid[valid.length - 1]!;
  const baseY = (height - padBottom).toFixed(1);
  const area = `${path} L ${last.x.toFixed(1)} ${baseY} L ${first.x.toFixed(1)} ${baseY} Z`;
  return { path, area, coords };
}
