import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AccountFitTier = "high" | "medium" | "low";
export type AccountFitFilter = "all" | AccountFitTier;
export type AccountSortField = "fitScore" | "teamGrowth" | "teamSize" | "recent";
export type AccountSignalTone = "primary" | "success" | "warning" | "muted";

export interface AccountBusinessSignal {
  id: string;
  label: string;
  detail?: string;
  detectedAt?: string;
  tone?: AccountSignalTone;
  sourceUrl?: string;
}

export interface AccountFitFactor {
  id: string;
  label: string;
  score: number;
}

export interface AccountRecord {
  id: string;
  name: string;
  domain: string;
  websiteUrl?: string;
  monogram?: string;
  industry: string;
  stage?: string;
  headquarters?: string;
  summary?: string;
  latestSignal: AccountBusinessSignal;
  signals?: readonly AccountBusinessSignal[];
  teamSize: number;
  teamGrowthPercent: number;
  fitScore: number;
  fitTier?: AccountFitTier;
  fitFactors?: readonly AccountFitFactor[];
  keyContact?: string;
  saved?: boolean;
  updatedAt?: string;
}

export interface AccountsDatabaseScreenData {
  title?: string;
  subtitle?: string;
  agentStatusLabel?: string;
  lastSyncedLabel?: string;
  industries?: readonly string[];
  accounts?: readonly AccountRecord[];
}

export interface AccountsDatabaseScreenLabels extends DataStateLabels {
  searchPlaceholder: string;
  searchAriaLabel: string;
  industryFilterLabel: string;
  allIndustriesLabel: string;
  fitFilterLabel: string;
  fitFilterLabels: Record<AccountFitFilter, string>;
  sortLabel: string;
  sortLabels: Record<AccountSortField, string>;
  tableCaption: string;
  colCompany: string;
  colSignal: string;
  colTeamGrowth: string;
  colFitScore: string;
  colActions: string;
  inspectAccountAction: string;
  saveAction: string;
  savedAction: string;
  followUpAction: string;
  visitWebsiteAction: string;
  blockedLinkNotice: string;
  detailPanelLabel: string;
  closeDetailLabel: string;
  signalsHeading: string;
  fitBreakdownHeading: string;
  contactHeading: string;
  noMatchesTitle: string;
  resetFiltersAction: string;
  fitTierLabels: Record<AccountFitTier, string>;
  resultCountLabel: (visible: string, total: string) => string;
  teamSizeLabel: (count: string) => string;
  fitScoreAriaLabel: (name: string, score: string) => string;
}

export interface AccountsDatabaseScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  industry?: string;
  defaultIndustry?: string;
  onIndustryChange?: (industry: string) => void;
  fitFilter?: AccountFitFilter;
  defaultFitFilter?: AccountFitFilter;
  onFitFilterChange?: (tier: AccountFitFilter) => void;
  sortBy?: AccountSortField;
  defaultSortBy?: AccountSortField;
  onSortChange?: (sortBy: AccountSortField) => void;
  selectedAccountId?: string | null;
  defaultSelectedAccountId?: string | null;
  onSelectAccount?: (account: AccountRecord | null) => void;
  savedAccountIds?: readonly string[];
  defaultSavedAccountIds?: readonly string[];
  onSaveAccount?: (account: AccountRecord, nextSaved: boolean) => void;
  onFollowUpAccount?: (account: AccountRecord) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AccountsDatabaseScreenLabels>;
}

export type AccountsDatabaseScreenProps<TSource = AccountsDatabaseScreenData> =
  AccountsDatabaseScreenBaseProps & DataSourceProps<AccountsDatabaseScreenData, TSource>;
