import type {
  ClientContextClient,
  ClientContextData,
  ClientContextEntry,
  ClientContextEntryFilter,
  ClientContextFile,
  ClientContextLabels,
  ClientContextMarkTone,
} from "./client-context.types.js";

export const DEFAULT_CLIENT_CONTEXT_LABELS: ClientContextLabels = {
  loading: "正在加载客户上下文…",
  empty: "暂无客户数据",
  error: "客户上下文加载失败",
  retry: "重试",
  regionLabel: "客户上下文工作区",
  syncedFallback: "已同步",
  syncingLabel: "同步中…",
  syncedJustNow: "已同步 · 刚刚",
  switchClient: "切换客户",
  clientMenuLabel: "选择或新建客户",
  newClientPlaceholder: "输入客户名称",
  addClientAction: "添加",
  tabListLabel: "客户工作区视图",
  tabContext: "上下文",
  tabReports: "报告",
  tabFinancials: "财务",
  tabSettings: "设置",
  searchLabel: "搜索上下文",
  searchPlaceholder: "搜索",
  clearSearchLabel: "清空搜索",
  filterLabel: "筛选类型",
  filterAll: "全部",
  filterNotes: "笔记",
  filterFiles: "文件",
  filterReports: "报告",
  filterIntegrations: "集成",
  composerLabel: "添加客户上下文",
  composerPlaceholder: "添加目标、需求或决策 — 输入 @ 可提及报告",
  attachFileLabel: "附加文件",
  addContextAction: "添加上下文",
  mentionMenuLabel: "提及报告",
  removeEntryLabel: "移除条目",
  actionAddedContext: "添加了上下文",
  actionGeneratedReport: "生成了报告",
  actionAddedFiles: "上传了文件",
  actionConnectedApp: "已连接",
  justNowLabel: "刚刚",
  emptyFilterSummary: (query) => `未找到与「${query}」匹配的记录。`,
  showEverythingAction: "显示全部",
  emptyTimelineHint: "暂无上下文记录，可在上方添加首条客户备注或附件。",
  mentionInContextAction: "在上下文中提及",
  regenerateAction: "重新生成",
  regeneratedHint: "已刷新摘要",
  emptyReportsHint: "当前客户暂无已生成报告。",
  previousPeriodPrefix: "上月",
  integrationHeading: "外部数据源集成",
  disconnectAction: "断开连接",
  reconnectAction: "重新连接",
  preferencesHeading: "协作与 AI 偏好",
  settingAiAnswersTitle: "在 AI 回答中使用客户上下文",
  settingAiAnswersDesc: "自动将该客户的笔记、报告摘要与核心财务口径注入智能体回复。",
  settingDailyDigestTitle: "每日摘要推送",
  settingDailyDigestDesc: "每日上午汇总客户新增上下文与指标异动并发送至负责人。",
  settingShareReportsTitle: "向客户共享报告",
  settingShareReportsDesc: "允许客户侧干系人在只读门户查看已发布的月度与季度报告。",
};

const MARK_TONE_CYCLE: readonly ClientContextMarkTone[] = [
  "signal",
  "amber",
  "emerald",
  "violet",
  "rose",
];

export const pickClientMarkTone = (seed: string): ClientContextMarkTone => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return MARK_TONE_CYCLE[Math.abs(hash) % MARK_TONE_CYCLE.length] ?? "signal";
};

export const normalizeClientContextData = (
  data: ClientContextData | null | undefined,
): ClientContextData => ({
  clients: data?.clients ?? [],
  activeClientId: data?.activeClientId,
  me: data?.me ?? { name: "林澈", initials: "LC" },
});

export const isClientContextEmpty = (data: ClientContextData): boolean => data.clients.length === 0;

export const computeSparklineGeometry = (
  series: readonly number[],
  width = 58,
  height = 22,
): { path: string; endX: number; endY: number } => {
  if (series.length === 0) return { path: "", endX: 0, endY: height / 2 };
  const pad = 2.5;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const usableW = width - pad * 2;
  const usableH = height - pad * 2;
  const step = series.length > 1 ? usableW / (series.length - 1) : 0;
  const points = series.map((val, idx) => ({
    x: pad + idx * step,
    y: pad + (1 - (val - min) / span) * usableH,
  }));
  const path = points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const last = points[points.length - 1] ?? { x: pad, y: height / 2 };
  return { path, endX: last.x, endY: last.y };
};

export interface ParsedContextSegment {
  type: "text" | "mention";
  value: string;
}

const matchReportTitleAt = (
  text: string,
  cursor: number,
  sortedTitles: readonly string[],
): string | undefined => {
  if (text[cursor] !== "@") return undefined;
  const rest = text.slice(cursor + 1);
  return sortedTitles.find((title) => rest.startsWith(title));
};

const sortByLengthDesc = (titles: readonly string[]): string[] => {
  const result: string[] = [];
  for (const title of titles) {
    if (!title) continue;
    const pos = result.findIndex((item) => title.length > item.length);
    if (pos === -1) result.push(title);
    else result.splice(pos, 0, title);
  }
  return result;
};

export const parseContextMentions = (
  text: string,
  reportTitles: readonly string[],
): ParsedContextSegment[] => {
  if (!text) return [];
  const sortedTitles = sortByLengthDesc(reportTitles);
  if (sortedTitles.length === 0) return [{ type: "text", value: text }];

  const segments: ParsedContextSegment[] = [];
  let cursor = 0;
  let buffer = "";

  while (cursor < text.length) {
    const matched = matchReportTitleAt(text, cursor, sortedTitles);
    if (matched) {
      if (buffer) segments.push({ type: "text", value: buffer });
      buffer = "";
      segments.push({ type: "mention", value: matched });
      cursor += 1 + matched.length;
      continue;
    }
    buffer += text[cursor];
    cursor += 1;
  }
  if (buffer) segments.push({ type: "text", value: buffer });
  return segments;
};

export const filterContextEntries = (
  entries: readonly ClientContextEntry[],
  query: string,
  filter: ClientContextEntryFilter,
): ClientContextEntry[] => {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (filter !== "all" && entry.kind !== filter) return false;
    if (!normalized) return true;
    const haystack = [
      entry.author ?? "",
      entry.text ?? "",
      entry.reportTitle ?? "",
      entry.app ?? "",
      ...(entry.files?.map((file) => file.name) ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
};

export const formatDeltaPercent = (delta: number): string => {
  const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
  return `${sign}${Math.abs(delta).toFixed(1)}%`;
};

export const inferContextFileKind = (name: string): ClientContextFile["kind"] => {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "doc";
  return "other";
};

export const createBlankClient = (name: string, seq: number): ClientContextClient => {
  const trimmed = name.trim();
  return {
    id: `client-local-${seq}`,
    name: trimmed,
    meta: `${trimmed} · CNY · 新建客户工作区`,
    mark: trimmed.charAt(0).toUpperCase() || "C",
    markTone: pickClientMarkTone(trimmed),
    syncedLabel: "已同步 · 刚刚",
    kpis: [
      { id: "mrr", label: "月经常性收入", value: "¥0", deltaPercent: 0, series: [0, 0, 0] },
      { id: "cash", label: "账面现金", value: "¥0", deltaPercent: 0, series: [0, 0, 0] },
    ],
    reports: [],
    context: [],
    settings: {
      integrationApp: "Stripe",
      integrationDescription: "每小时自动同步营收与结算流水",
      integrationConnected: false,
      useInAiAnswers: true,
      dailyDigest: false,
      shareReports: false,
    },
  };
};
