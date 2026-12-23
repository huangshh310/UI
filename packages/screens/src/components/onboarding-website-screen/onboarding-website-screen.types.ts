import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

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
