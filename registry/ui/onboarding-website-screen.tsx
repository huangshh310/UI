// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  ArrowRight,
  Database,
  ExternalLink,
  Globe,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useRef, useState } from "react";

export const onboardingWebsiteRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[640px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const onboardingWebsiteScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const onboardingWebsiteCategoryPillVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-3 py-1.5 text-xs font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-signal/80",
        false: "bg-secondary/35 text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const onboardingWebsiteStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        indexed: "bg-success/12 text-success",
        indexing: "bg-warning/14 text-warning",
        queued: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "queued" },
  },
);

export const onboardingWebsiteInputClass =
  "box-border h-10 min-w-0 flex-1 rounded-lg border-0 bg-card px-3.5 text-sm text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)] motion-reduce:transition-none";

export const onboardingWebsitePrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingWebsiteSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingWebsiteChipClass =
  "box-border inline-flex max-w-full items-center gap-1.5 rounded-full border-0 bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]";
export type OnboardingWebsiteCategory = "website" | "docs" | "help" | "blog" | "other";

export type OnboardingWebsiteCrawlStatus = "indexed" | "indexing" | "queued";

export interface OnboardingWebsiteSuggestedUrl {
  url: string;
  category: OnboardingWebsiteCategory;
  label?: string;
}

export interface OnboardingWebsiteSourceItem {
  id: string;
  url: string;
  hostname?: string;
  category: OnboardingWebsiteCategory;
  categoryLabel?: string;
  status: OnboardingWebsiteCrawlStatus;
  pageCount: number;
  updatedAt?: string;
}

export interface OnboardingWebsiteScreenData {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  tableTitle?: string;
  tableSubtitle?: string;
  suggestedUrls?: readonly OnboardingWebsiteSuggestedUrl[];
  sources?: readonly OnboardingWebsiteSourceItem[];
}

export interface OnboardingWebsiteScreenLabels extends DataStateLabels {
  defaultStepBadge: string;
  defaultTitle: string;
  defaultTableTitle: string;
  categoryGroupLabel: string;
  urlInputLabel: string;
  urlInputPlaceholder: string;
  addSourceAction: string;
  suggestedHeading: string;
  chipsHeading: string;
  chipsEmptyHint: string;
  removeSourceLabel: (url: string) => string;
  protocolError: string;
  duplicateError: string;
  emptyInputError: string;
  blockedUrlBadge: string;
  categoryWebsite: string;
  categoryDocs: string;
  categoryHelp: string;
  categoryBlog: string;
  categoryOther: string;
  statusIndexed: string;
  statusIndexing: string;
  statusQueued: string;
  colSource: string;
  colCategory: string;
  colStatus: string;
  colPages: string;
  colAction: string;
  summarySources: (count: string) => string;
  summaryPages: (count: string) => string;
  tableEmptyTitle: string;
  tableEmptyDescription: string;
  continueAction: string;
}

export interface OnboardingWebsiteScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  sources?: readonly OnboardingWebsiteSourceItem[];
  defaultSources?: readonly OnboardingWebsiteSourceItem[];
  onSourcesChange?: (sources: OnboardingWebsiteSourceItem[]) => void;
  onAddSource?: (source: OnboardingWebsiteSourceItem) => void;
  onRemoveSource?: (source: OnboardingWebsiteSourceItem) => void;
  onContinue?: (sources: OnboardingWebsiteSourceItem[]) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingWebsiteScreenLabels>;
}

export type OnboardingWebsiteScreenProps<TSource = OnboardingWebsiteScreenData> =
  OnboardingWebsiteScreenBaseProps & DataSourceProps<OnboardingWebsiteScreenData, TSource>;
const WEBSITE_CATEGORY_OPTIONS: readonly OnboardingWebsiteCategory[] = [
  "website",
  "docs",
  "help",
  "blog",
];

const DEFAULT_ONBOARDING_WEBSITE_LABELS: OnboardingWebsiteScreenLabels = {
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

interface ParsedSafeWebsiteUrl {
  href: string;
  hostname: string;
  normalizedKey: string;
}

const isHttpUrlValid = (parsed: URL): boolean => {
  const allowedProtocol = parsed.protocol === "http:" || parsed.protocol === "https:";
  return allowedProtocol && parsed.hostname.includes(".");
};

const parseSafeWebsiteUrl = (raw?: string): ParsedSafeWebsiteUrl | null => {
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

const isOnboardingWebsiteDataEmpty = (data?: OnboardingWebsiteScreenData): boolean => {
  if (!data) return true;
  const hasSources = (data.sources?.length ?? 0) > 0;
  const hasSuggested = (data.suggestedUrls?.length ?? 0) > 0;
  return !data.title && !hasSources && !hasSuggested;
};

const formatWebsiteNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getWebsiteCategoryLabel = (
  category: OnboardingWebsiteCategory,
  labels: OnboardingWebsiteScreenLabels,
): string => {
  if (category === "website") return labels.categoryWebsite;
  if (category === "docs") return labels.categoryDocs;
  if (category === "help") return labels.categoryHelp;
  if (category === "blog") return labels.categoryBlog;
  return labels.categoryOther;
};

const getWebsiteStatusLabel = (
  status: OnboardingWebsiteCrawlStatus,
  labels: OnboardingWebsiteScreenLabels,
): string => {
  if (status === "indexed") return labels.statusIndexed;
  if (status === "indexing") return labels.statusIndexing;
  return labels.statusQueued;
};

const getWebsiteDisplayLabel = (item: OnboardingWebsiteSourceItem): string => {
  const parsed = parseSafeWebsiteUrl(item.url);
  if (parsed) {
    const suffix = parsed.href.slice(parsed.href.indexOf(parsed.hostname) + parsed.hostname.length);
    return suffix ? `${parsed.hostname}${suffix}` : parsed.hostname;
  }
  return item.hostname ?? item.url;
};

const hasDuplicateWebsiteSource = (
  sources: readonly OnboardingWebsiteSourceItem[],
  normalizedKey: string,
): boolean =>
  sources.some((item) => {
    const parsed = parseSafeWebsiteUrl(item.url);
    return (parsed ? parsed.normalizedKey : item.url.trim().toLowerCase()) === normalizedKey;
  });

const createWebsiteSourceItem = (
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

const stripOnboardingWebsiteProps = (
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
const WebsiteCategorySelector = ({
  category,
  labels,
  onSelect,
}: {
  category: OnboardingWebsiteCategory;
  labels: OnboardingWebsiteScreenLabels;
  onSelect: (next: OnboardingWebsiteCategory) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="mb-2 text-xs font-medium text-foreground">
      {labels.categoryGroupLabel}
    </legend>
    {WEBSITE_CATEGORY_OPTIONS.map((item) => {
      const active = item === category;
      return (
        <button
          key={item}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(item)}
          className={onboardingWebsiteCategoryPillVariants({ active })}
        >
          {getWebsiteCategoryLabel(item, labels)}
        </button>
      );
    })}
  </fieldset>
);

const WebsiteSuggestedList = ({
  suggestedUrls,
  sources,
  labels,
  onQuickAdd,
}: {
  suggestedUrls: readonly OnboardingWebsiteSuggestedUrl[];
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  onQuickAdd: (url: string, category: OnboardingWebsiteCategory) => void;
}) => {
  const remaining = suggestedUrls.filter((item) => {
    const parsed = parseSafeWebsiteUrl(item.url);
    return parsed !== null && !hasDuplicateWebsiteSource(sources, parsed.normalizedKey);
  });
  if (remaining.length === 0) return null;

  return (
    <div data-slot="onboarding-website-suggested" className="flex flex-col gap-2">
      <p className="m-0 text-xs font-medium text-muted-foreground">{labels.suggestedHeading}</p>
      <div className="flex flex-wrap gap-1.5">
        {remaining.map((item) => (
          <button
            key={item.url}
            type="button"
            onClick={() => onQuickAdd(item.url, item.category)}
            className={onboardingWebsiteSecondaryBtnClass}
          >
            <Plus className="size-3" aria-hidden="true" />
            <span>{item.label ?? item.url}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const WebsiteSourceChips = ({
  sources,
  labels,
  onRemove,
}: {
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  onRemove: (source: OnboardingWebsiteSourceItem) => void;
}) => (
  <div data-slot="onboarding-website-chips" className="flex flex-col gap-2">
    <p className="m-0 text-xs font-medium text-foreground">{labels.chipsHeading}</p>
    {sources.length === 0 ? (
      <p className="m-0 rounded-xl bg-secondary/30 px-3.5 py-3 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.chipsEmptyHint}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {sources.map((item) => (
          <li key={item.id} className={onboardingWebsiteChipClass}>
            <Globe className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">{getWebsiteDisplayLabel(item)}</span>
            <button
              type="button"
              aria-label={labels.removeSourceLabel(item.url)}
              onClick={() => onRemove(item)}
              className="box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

interface OnboardingWebsiteFormPaneProps {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  urlInput: string;
  category: OnboardingWebsiteCategory;
  errorMessage: string;
  sources: readonly OnboardingWebsiteSourceItem[];
  suggestedUrls: readonly OnboardingWebsiteSuggestedUrl[];
  labels: OnboardingWebsiteScreenLabels;
  onUrlInputChange: (value: string) => void;
  onCategoryChange: (next: OnboardingWebsiteCategory) => void;
  onSubmitUrl: () => void;
  onQuickAdd: (url: string, category: OnboardingWebsiteCategory) => void;
  onRemoveSource: (source: OnboardingWebsiteSourceItem) => void;
  onContinue: () => void;
}

const WebsiteUrlInputRow = ({
  urlInput,
  errorMessage,
  labels,
  onUrlInputChange,
}: {
  urlInput: string;
  errorMessage: string;
  labels: OnboardingWebsiteScreenLabels;
  onUrlInputChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {labels.urlInputLabel}
      </label>
      <div className="flex flex-col gap-2 @[420px]:flex-row">
        <input
          id={inputId}
          type="text"
          inputMode="url"
          value={urlInput}
          onChange={(event) => onUrlInputChange(event.target.value)}
          placeholder={labels.urlInputPlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          className={onboardingWebsiteInputClass}
        />
        <button type="submit" className={`${onboardingWebsiteSecondaryBtnClass} h-10 px-3.5`}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{labels.addSourceAction}</span>
        </button>
      </div>
    </div>
  );
};

const WebsiteUrlAddForm = ({
  urlInput,
  category,
  errorMessage,
  labels,
  onUrlInputChange,
  onCategoryChange,
  onSubmitUrl,
}: {
  urlInput: string;
  category: OnboardingWebsiteCategory;
  errorMessage: string;
  labels: OnboardingWebsiteScreenLabels;
  onUrlInputChange: (value: string) => void;
  onCategoryChange: (next: OnboardingWebsiteCategory) => void;
  onSubmitUrl: () => void;
}) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      onSubmitUrl();
    }}
    className="flex flex-col gap-4"
  >
    <WebsiteCategorySelector category={category} labels={labels} onSelect={onCategoryChange} />
    <WebsiteUrlInputRow
      urlInput={urlInput}
      errorMessage={errorMessage}
      labels={labels}
      onUrlInputChange={onUrlInputChange}
    />
    {errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {errorMessage}
      </p>
    )}
  </form>
);

const WebsiteStepIndicator = ({ badge }: { badge: string }) => (
  <div className="flex flex-col gap-2.5">
    <div aria-hidden="true" className="grid grid-cols-2 gap-1.5">
      <span className="h-[3px] rounded-full bg-primary" />
      <span className="h-[3px] rounded-full bg-secondary" />
    </div>
    <span className="text-[11px] font-medium text-muted-foreground">{badge}</span>
  </div>
);

const OnboardingWebsiteFormPane = (p: OnboardingWebsiteFormPaneProps) => (
  <section
    data-slot="onboarding-website-form-pane"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="box-border flex min-h-0 min-w-0 flex-col justify-center overflow-y-auto bg-card p-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:border-r @[880px]:border-border/50 @[880px]:p-10"
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6">
      <header className="flex flex-col gap-2">
        <WebsiteStepIndicator badge={p.stepBadge ?? p.labels.defaultStepBadge} />
        <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">
          {p.title ?? p.labels.defaultTitle}
        </h2>
        {p.subtitle && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">{p.subtitle}</p>
        )}
      </header>
      <WebsiteUrlAddForm
        urlInput={p.urlInput}
        category={p.category}
        errorMessage={p.errorMessage}
        labels={p.labels}
        onUrlInputChange={p.onUrlInputChange}
        onCategoryChange={p.onCategoryChange}
        onSubmitUrl={p.onSubmitUrl}
      />
      <WebsiteSuggestedList
        suggestedUrls={p.suggestedUrls}
        sources={p.sources}
        labels={p.labels}
        onQuickAdd={p.onQuickAdd}
      />
      <WebsiteSourceChips sources={p.sources} labels={p.labels} onRemove={p.onRemoveSource} />
      <footer className="pt-2">
        <button
          type="button"
          onClick={p.onContinue}
          className={`${onboardingWebsitePrimaryBtnClass} w-full`}
        >
          <span>{p.labels.continueAction}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </footer>
    </div>
  </section>
);
const WebsiteSourceUrlCell = ({
  item,
  labels,
}: {
  item: OnboardingWebsiteSourceItem;
  labels: OnboardingWebsiteScreenLabels;
}) => {
  const safe = parseSafeWebsiteUrl(item.url);
  if (!safe) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-warning">
        <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{item.hostname ?? item.url}</span>
        <span className="rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10px] font-medium text-warning">
          {labels.blockedUrlBadge}
        </span>
      </span>
    );
  }
  return (
    <a
      href={safe.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-1 rounded text-xs font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:text-info hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="truncate">{getWebsiteDisplayLabel(item)}</span>
      <ExternalLink className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
    </a>
  );
};

const WebsiteTableRow = ({
  item,
  labels,
  formatValue,
  onRemove,
}: {
  item: OnboardingWebsiteSourceItem;
  labels: OnboardingWebsiteScreenLabels;
  formatValue?: (value: number) => string;
  onRemove: (source: OnboardingWebsiteSourceItem) => void;
}) => (
  <tr
    data-source-id={item.id}
    data-crawl-status={item.status}
    className="border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/25 motion-reduce:transition-none"
  >
    <td className="max-w-56 px-4 py-2.5 align-middle">
      <WebsiteSourceUrlCell item={item} labels={labels} />
    </td>
    <td className="px-3 py-2.5 align-middle">
      <span className="inline-flex rounded-[5px] bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-foreground">
        {item.categoryLabel ?? getWebsiteCategoryLabel(item.category, labels)}
      </span>
    </td>
    <td className="px-3 py-2.5 align-middle">
      <span className={onboardingWebsiteStatusBadgeVariants({ status: item.status })}>
        {getWebsiteStatusLabel(item.status, labels)}
      </span>
    </td>
    <td className="px-3 py-2.5 text-right align-middle font-mono text-xs text-foreground tabular-nums">
      {formatWebsiteNumber(item.pageCount, formatValue)}
    </td>
    <td className="px-3 py-2.5 text-right align-middle">
      <button
        type="button"
        aria-label={labels.removeSourceLabel(item.url)}
        onClick={() => onRemove(item)}
        className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </button>
    </td>
  </tr>
);

interface OnboardingWebsiteTablePaneProps {
  tableTitle?: string;
  tableSubtitle?: string;
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  formatValue?: (value: number) => string;
  onRemoveSource: (source: OnboardingWebsiteSourceItem) => void;
}

const WebsiteTableEmptyState = ({ labels }: { labels: OnboardingWebsiteScreenLabels }) => (
  <div
    data-slot="onboarding-website-table-empty"
    className="box-border flex flex-1 flex-col items-center justify-center gap-2 bg-card px-5 py-14 text-center"
  >
    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-secondary/60 text-muted-foreground">
      <Database className="size-4" aria-hidden="true" />
    </span>
    <p className="m-0 text-sm font-semibold text-foreground">{labels.tableEmptyTitle}</p>
    <p className="m-0 max-w-xs text-xs text-muted-foreground">{labels.tableEmptyDescription}</p>
  </div>
);

const WebsiteKnowledgeTableHead = ({ labels }: { labels: OnboardingWebsiteScreenLabels }) => (
  <thead>
    <tr className="border-b border-border/50 bg-secondary/25 text-[11px] font-medium text-muted-foreground">
      <th scope="col" className="px-4 py-2.5 font-medium">
        {labels.colSource}
      </th>
      <th scope="col" className="px-3 py-2.5 font-medium">
        {labels.colCategory}
      </th>
      <th scope="col" className="px-3 py-2.5 font-medium">
        {labels.colStatus}
      </th>
      <th scope="col" className="px-3 py-2.5 text-right font-medium">
        {labels.colPages}
      </th>
      <th scope="col" className="px-3 py-2.5 text-right font-medium">
        {labels.colAction}
      </th>
    </tr>
  </thead>
);

const WebsiteKnowledgeTableBody = ({
  sources,
  labels,
  formatValue,
  onRemoveSource,
}: {
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  formatValue?: (value: number) => string;
  onRemoveSource: (source: OnboardingWebsiteSourceItem) => void;
}) => {
  if (sources.length === 0) return <WebsiteTableEmptyState labels={labels} />;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={onboardingWebsiteScrollClass}
    >
      <table data-slot="onboarding-website-table" className="w-full border-collapse text-left">
        <WebsiteKnowledgeTableHead labels={labels} />
        <tbody>
          {sources.map((item) => (
            <WebsiteTableRow
              key={item.id}
              item={item}
              labels={labels}
              formatValue={formatValue}
              onRemove={onRemoveSource}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const OnboardingWebsiteTablePane = (p: OnboardingWebsiteTablePaneProps) => {
  const totalPages = p.sources.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <section
      data-slot="onboarding-website-table-pane"
      className="box-border flex min-h-0 min-w-0 flex-1 flex-col bg-card p-6 @[880px]:p-8"
    >
      <div className="box-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-secondary/20 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)] @[880px]:p-5">
        <div className="box-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_4px_rgba(0,0,0,0.03)]">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 px-4 py-3">
            <div className="min-w-0">
              <h2 className="m-0 text-sm font-semibold text-foreground">
                {p.tableTitle ?? p.labels.defaultTableTitle}
              </h2>
              {p.tableSubtitle && (
                <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{p.tableSubtitle}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                data-slot="onboarding-website-source-count"
                className="rounded-[5px] bg-secondary/70 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums"
              >
                {p.labels.summarySources(formatWebsiteNumber(p.sources.length, p.formatValue))}
              </span>
              <span
                data-slot="onboarding-website-page-count"
                className="rounded-[5px] bg-success/12 px-2 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums"
              >
                {p.labels.summaryPages(formatWebsiteNumber(totalPages, p.formatValue))}
              </span>
            </div>
          </header>

          <WebsiteKnowledgeTableBody
            sources={p.sources}
            labels={p.labels}
            formatValue={p.formatValue}
            onRemoveSource={p.onRemoveSource}
          />
        </div>
      </div>
    </section>
  );
};
const useWebsiteSourceActions = <TSource,>(
  props: OnboardingWebsiteScreenProps<TSource>,
  sources: readonly OnboardingWebsiteSourceItem[],
  labels: OnboardingWebsiteScreenLabels,
  setInternalSources: (next: OnboardingWebsiteSourceItem[]) => void,
  setErrorMessage: (msg: string) => void,
) => {
  const seqRef = useRef(sources.length + 1);

  const commitAddUrl = useCallback(
    (rawUrl: string, targetCategory: OnboardingWebsiteCategory): boolean => {
      if (!rawUrl.trim()) {
        setErrorMessage(labels.emptyInputError);
        return false;
      }
      const parsed = parseSafeWebsiteUrl(rawUrl);
      if (!parsed) {
        setErrorMessage(labels.protocolError);
        return false;
      }
      if (hasDuplicateWebsiteSource(sources, parsed.normalizedKey)) {
        setErrorMessage(labels.duplicateError);
        return false;
      }
      setErrorMessage("");
      const created = createWebsiteSourceItem(parsed, targetCategory, labels, seqRef.current++);
      const next = [...sources, created];
      if (props.sources === undefined) setInternalSources(next);
      props.onSourcesChange?.(next);
      props.onAddSource?.(created);
      return true;
    },
    [labels, props, setErrorMessage, setInternalSources, sources],
  );

  const handleRemoveSource = useCallback(
    (target: OnboardingWebsiteSourceItem) => {
      const next = sources.filter((item) => item.id !== target.id);
      if (props.sources === undefined) setInternalSources(next);
      props.onSourcesChange?.(next);
      props.onRemoveSource?.(target);
    },
    [props, setInternalSources, sources],
  );

  return { commitAddUrl, handleRemoveSource };
};

const useOnboardingWebsiteState = <TSource,>(props: OnboardingWebsiteScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingWebsiteScreenData, TSource>(props);
  const model = useMemo<OnboardingWebsiteScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingWebsiteScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_WEBSITE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalSources, setInternalSources] = useState<OnboardingWebsiteSourceItem[]>(() => [
    ...(props.defaultSources ?? model.sources ?? []),
  ]);
  const sources = props.sources ?? internalSources;
  const [urlInput, setUrlInput] = useState("");
  const [category, setCategory] = useState<OnboardingWebsiteCategory>("website");
  const [errorMessage, setErrorMessage] = useState("");
  const { commitAddUrl, handleRemoveSource } = useWebsiteSourceActions(
    props,
    sources,
    labels,
    setInternalSources,
    setErrorMessage,
  );
  const handleSubmitUrl = useCallback(() => {
    if (commitAddUrl(urlInput, category)) setUrlInput("");
  }, [category, commitAddUrl, urlInput]);
  const handleQuickAdd = useCallback(
    (url: string, targetCategory: OnboardingWebsiteCategory) => {
      commitAddUrl(url, targetCategory);
    },
    [commitAddUrl],
  );
  const handleContinue = useCallback(() => {
    props.onContinue?.([...sources]);
  }, [props, sources]);

  return {
    model,
    labels,
    sources,
    urlInput,
    setUrlInput,
    category,
    setCategory,
    errorMessage,
    setErrorMessage,
    handleSubmitUrl,
    handleQuickAdd,
    handleRemoveSource,
    handleContinue,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingWebsiteDataEmpty(adapted)),
  };
};

const OnboardingWebsiteBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingWebsiteState<TSource>>;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 bg-card @[880px]:grid-cols-2">
    <OnboardingWebsiteFormPane
      stepBadge={state.model.stepBadge}
      title={state.model.title}
      subtitle={state.model.subtitle}
      urlInput={state.urlInput}
      category={state.category}
      errorMessage={state.errorMessage}
      sources={state.sources}
      suggestedUrls={state.model.suggestedUrls ?? []}
      labels={state.labels}
      onUrlInputChange={(val) => {
        state.setUrlInput(val);
        if (state.errorMessage) state.setErrorMessage("");
      }}
      onCategoryChange={state.setCategory}
      onSubmitUrl={state.handleSubmitUrl}
      onQuickAdd={state.handleQuickAdd}
      onRemoveSource={state.handleRemoveSource}
      onContinue={state.handleContinue}
    />
    <OnboardingWebsiteTablePane
      tableTitle={state.model.tableTitle}
      tableSubtitle={state.model.tableSubtitle}
      sources={state.sources}
      labels={state.labels}
      formatValue={formatValue}
      onRemoveSource={state.handleRemoveSource}
    />
  </div>
);

export const OnboardingWebsiteScreen = <TSource = OnboardingWebsiteScreenData,>(
  props: OnboardingWebsiteScreenProps<TSource>,
) => {
  const s = useOnboardingWebsiteState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingWebsiteProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-website-screen"
      className={cn(onboardingWebsiteRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <OnboardingWebsiteBody state={s} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
