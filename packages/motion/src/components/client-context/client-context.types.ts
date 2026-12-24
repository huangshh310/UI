import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ClientContextStyleVariant = "clean" | "classic";
export type ClientContextTab = "context" | "reports" | "financials" | "settings";
export type ClientContextEntryKind = "note" | "report" | "files" | "integration";
export type ClientContextEntryFilter = "all" | ClientContextEntryKind;
export type ClientContextMarkTone = "signal" | "amber" | "emerald" | "violet" | "rose" | "neutral";

export type ClientContextSettingKey =
  "useInAiAnswers" | "dailyDigest" | "shareReports" | "integrationConnected";

export interface ClientContextFile {
  id: string;
  name: string;
  kind?: "pdf" | "xlsx" | "csv" | "doc" | "other";
  size?: string;
}

export interface ClientContextKpi {
  id: string;
  label: string;
  value: string;
  previousLabel?: string;
  deltaPercent?: number;
  series: readonly number[];
  tone?: ClientContextMarkTone;
}

export interface ClientContextReport {
  id: string;
  title: string;
  updatedAt: string;
  summary: string;
  metrics?: readonly { label: string; value: string }[];
}

export interface ClientContextEntry {
  id: string;
  kind: ClientContextEntryKind;
  author?: string;
  authorInitials?: string;
  timestamp: string;
  text?: string;
  reportTitle?: string;
  files?: readonly ClientContextFile[];
  app?: string;
  connected?: boolean;
}

export interface ClientContextSettings {
  integrationApp?: string;
  integrationDescription?: string;
  integrationConnected?: boolean;
  useInAiAnswers?: boolean;
  dailyDigest?: boolean;
  shareReports?: boolean;
}

export interface ClientContextClient {
  id: string;
  name: string;
  meta: string;
  mark: string;
  markTone?: ClientContextMarkTone;
  syncedLabel?: string;
  kpis: readonly ClientContextKpi[];
  reports: readonly ClientContextReport[];
  context: readonly ClientContextEntry[];
  settings?: ClientContextSettings;
}

export interface ClientContextAuthor {
  name: string;
  initials?: string;
  avatar?: string;
}

export interface ClientContextData {
  clients: readonly ClientContextClient[];
  activeClientId?: string;
  me?: ClientContextAuthor;
}

export interface ClientContextLabels extends DataStateLabels {
  regionLabel: string;
  syncedFallback: string;
  syncingLabel: string;
  syncedJustNow: string;
  switchClient: string;
  clientMenuLabel: string;
  newClientPlaceholder: string;
  addClientAction: string;
  tabListLabel: string;
  tabContext: string;
  tabReports: string;
  tabFinancials: string;
  tabSettings: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  filterLabel: string;
  filterAll: string;
  filterNotes: string;
  filterFiles: string;
  filterReports: string;
  filterIntegrations: string;
  composerLabel: string;
  composerPlaceholder: string;
  attachFileLabel: string;
  addContextAction: string;
  mentionMenuLabel: string;
  removeEntryLabel: string;
  actionAddedContext: string;
  actionGeneratedReport: string;
  actionAddedFiles: string;
  actionConnectedApp: string;
  justNowLabel: string;
  emptyFilterSummary: (query: string) => string;
  showEverythingAction: string;
  emptyTimelineHint: string;
  mentionInContextAction: string;
  regenerateAction: string;
  regeneratedHint: string;
  emptyReportsHint: string;
  previousPeriodPrefix: string;
  integrationHeading: string;
  disconnectAction: string;
  reconnectAction: string;
  preferencesHeading: string;
  settingAiAnswersTitle: string;
  settingAiAnswersDesc: string;
  settingDailyDigestTitle: string;
  settingDailyDigestDesc: string;
  settingShareReportsTitle: string;
  settingShareReportsDesc: string;
}

export interface ClientContextBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: ClientContextStyleVariant;
  clientId?: string;
  defaultClientId?: string;
  activeTab?: ClientContextTab;
  defaultTab?: ClientContextTab;
  labels?: Partial<ClientContextLabels>;
  onClientChange?: (clientId: string) => void;
  onCreateClient?: (name: string) => void;
  onSync?: (clientId: string) => void;
  onAddContext?: (clientId: string, text: string, files: readonly ClientContextFile[]) => void;
  onRemoveContext?: (clientId: string, entryId: string) => void;
  onRegenerateReport?: (clientId: string, reportId: string) => void;
  onToggleSetting?: (clientId: string, key: ClientContextSettingKey, value: boolean) => void;
}

export type ClientContextProps<TSource = ClientContextData> = ClientContextBaseProps &
  DataSourceProps<ClientContextData, TSource>;
