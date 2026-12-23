import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  OnboardingWebsiteCategory,
  OnboardingWebsiteCrawlStatus,
  OnboardingWebsiteScreenBaseProps,
  OnboardingWebsiteScreenData,
  OnboardingWebsiteScreenLabels,
  OnboardingWebsiteSourceItem,
} from "./onboarding-website-screen.types.js";

export const WEBSITE_CATEGORY_OPTIONS: readonly OnboardingWebsiteCategory[] = [
  "website",
  "docs",
  "help",
  "blog",
];

export const DEFAULT_ONBOARDING_WEBSITE_LABELS: OnboardingWebsiteScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultStepBadge: "步骤 1 / 2 · 知识来源",
  defaultTitle: "配置网站与文档知识来源",
  defaultTableTitle: "知识库索引表",
  categoryGroupLabel: "选择来源分类",
  urlInputLabel: "网站、技术文档或帮助中心地址",
  urlInputPlaceholder: "输入 https:// 开头的网址，例如 https://docs.nova.example",
  addSourceAction: "添加来源",
  suggestedHeading: "推荐来源快捷添加",
  chipsHeading: "已添加的来源域名",
  chipsEmptyHint: "尚未添加知识来源，请在上方输入网址或快捷采纳。",
  removeSourceLabel: (url) => `移除来源 ${url}`,
  protocolError: "仅允许 http:// 或 https:// 协议的有效网址，已拦截非法协议。",
  duplicateError: "该网址已在知识库列表中。",
  emptyInputError: "请输入需要索引的网址。",
  blockedUrlBadge: "协议受限",
  categoryWebsite: "官网",
  categoryDocs: "技术文档",
  categoryHelp: "帮助中心",
  categoryBlog: "更新日志",
  categoryOther: "其他来源",
  statusIndexed: "已索引",
  statusIndexing: "索引中",
  statusQueued: "待抓取",
  colSource: "来源域名",
  colCategory: "分类",
  colStatus: "抓取状态",
  colPages: "页面数",
  colAction: "操作",
  summarySources: (count) => `共 ${count} 个来源`,
  summaryPages: (count) => `已采集 ${count} 页`,
  tableEmptyTitle: "知识库表格暂无来源",
  tableEmptyDescription:
    "在左侧添加官网、技术文档或帮助中心网址后，表格将实时同步抓取状态与页面数。",
  continueAction: "继续配置品牌身份",
};

export interface ParsedSafeWebsiteUrl {
  href: string;
  hostname: string;
  normalizedKey: string;
}

const isHttpUrlValid = (parsed: URL): boolean => {
  const allowedProtocol = parsed.protocol === "http:" || parsed.protocol === "https:";
  return allowedProtocol && parsed.hostname.includes(".");
};

export const parseSafeWebsiteUrl = (raw?: string): ParsedSafeWebsiteUrl | null => {
  const trimmed = raw?.trim() ?? "";
  if (trimmed.length === 0 || trimmed.length > 2048 || /\s/.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (!isHttpUrlValid(parsed)) return null;
    const cleanPath = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
    const href = `${parsed.origin}${cleanPath}${parsed.search}`;
    return {
      href,
      hostname: parsed.hostname.toLowerCase(),
      normalizedKey: href.toLowerCase(),
    };
  } catch {
    return null;
  }
};

export const isOnboardingWebsiteDataEmpty = (data?: OnboardingWebsiteScreenData): boolean => {
  if (!data) return true;
  const hasSources = (data.sources?.length ?? 0) > 0;
  const hasSuggested = (data.suggestedUrls?.length ?? 0) > 0;
  return !data.title && !hasSources && !hasSuggested;
};

export const formatWebsiteNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const getWebsiteCategoryLabel = (
  category: OnboardingWebsiteCategory,
  labels: OnboardingWebsiteScreenLabels,
): string => {
  if (category === "website") return labels.categoryWebsite;
  if (category === "docs") return labels.categoryDocs;
  if (category === "help") return labels.categoryHelp;
  if (category === "blog") return labels.categoryBlog;
  return labels.categoryOther;
};

export const getWebsiteStatusLabel = (
  status: OnboardingWebsiteCrawlStatus,
  labels: OnboardingWebsiteScreenLabels,
): string => {
  if (status === "indexed") return labels.statusIndexed;
  if (status === "indexing") return labels.statusIndexing;
  return labels.statusQueued;
};

export const getWebsiteDisplayLabel = (item: OnboardingWebsiteSourceItem): string => {
  const parsed = parseSafeWebsiteUrl(item.url);
  if (parsed) {
    const suffix = parsed.href.slice(parsed.href.indexOf(parsed.hostname) + parsed.hostname.length);
    return suffix ? `${parsed.hostname}${suffix}` : parsed.hostname;
  }
  return item.hostname ?? item.url;
};

export const hasDuplicateWebsiteSource = (
  sources: readonly OnboardingWebsiteSourceItem[],
  normalizedKey: string,
): boolean =>
  sources.some((item) => {
    const parsed = parseSafeWebsiteUrl(item.url);
    return (parsed ? parsed.normalizedKey : item.url.trim().toLowerCase()) === normalizedKey;
  });

export const createWebsiteSourceItem = (
  parsed: ParsedSafeWebsiteUrl,
  category: OnboardingWebsiteCategory,
  labels: OnboardingWebsiteScreenLabels,
  seq: number,
): OnboardingWebsiteSourceItem => ({
  id: `web-src-${seq}-${parsed.hostname.replaceAll(".", "-")}`,
  url: parsed.href,
  hostname: parsed.hostname,
  category,
  categoryLabel: getWebsiteCategoryLabel(category, labels),
  status: "queued",
  pageCount: 0,
});

export const stripOnboardingWebsiteProps = (
  props: OnboardingWebsiteScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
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
    sources: _sr,
    defaultSources: _dsr,
    onSourcesChange: _osc,
    onAddSource: _oas,
    onRemoveSource: _ors,
    onContinue: _oc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
