import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AssistantOverviewFileKind = "doc" | "code" | "sheet" | "slide" | "data";

export interface AssistantOverviewQuickMode {
  id: string;
  label: string;
}

export interface AssistantOverviewDayActivity {
  date: string;
  label: string;
  count: number;
  tokens?: number;
  intensity?: 0 | 1 | 2 | 3;
}

export interface AssistantOverviewChatItem {
  id: string;
  title: string;
  summary?: string;
  project?: string;
  messageCount?: number;
  updatedAt: string;
  pinned?: boolean;
}

export interface AssistantOverviewQuotaBreakdown {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit?: string;
}

export interface AssistantOverviewQuota {
  label?: string;
  used: number;
  limit: number;
  unit?: string;
  resetText?: string;
  breakdown?: readonly AssistantOverviewQuotaBreakdown[];
}

export interface AssistantOverviewFileItem {
  id: string;
  name: string;
  kind: AssistantOverviewFileKind;
  size?: string;
  createdAt: string;
  sourceChat?: string;
}

export interface AssistantOverviewComparisonItem {
  id: string;
  label: string;
  current: number;
  previous: number;
  unit?: string;
  higherIsBetter?: boolean;
}

export interface AssistantOverviewScreenData {
  title?: string;
  subtitle?: string;
  periodLabel?: string;
  quickPromptPlaceholder?: string;
  quickModes?: readonly AssistantOverviewQuickMode[];
  dailyActivity?: readonly AssistantOverviewDayActivity[];
  recentChats?: readonly AssistantOverviewChatItem[];
  quota?: AssistantOverviewQuota;
  generatedFiles?: readonly AssistantOverviewFileItem[];
  monthlyComparisons?: readonly AssistantOverviewComparisonItem[];
}

export interface AssistantOverviewScreenLabels extends DataStateLabels {
  quickPromptLabel: string;
  quickPromptPlaceholder: string;
  quickSendAction: string;
  quickModesLabel: string;
  activityTitle: string;
  activityTotalLabel: (total: string) => string;
  activityDayDetail: (label: string, count: string) => string;
  activityTokensSuffix: (tokens: string) => string;
  quotaTitle: string;
  quotaUsedOf: (used: string, limit: string) => string;
  quotaManageAction: string;
  quotaNormalBadge: string;
  quotaWarningBadge: string;
  quotaCriticalBadge: string;
  recentChatsTitle: string;
  recentChatsEmpty: string;
  chatMessagesCount: (count: string) => string;
  generatedFilesTitle: string;
  generatedFilesEmpty: string;
  comparisonTitle: string;
  currentMonthLabel: string;
  previousMonthLabel: string;
  fileKindLabels: Record<AssistantOverviewFileKind, string>;
}

export interface AssistantOverviewScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  prompt?: string;
  defaultPrompt?: string;
  onPromptChange?: (value: string) => void;
  activeModeId?: string;
  defaultActiveModeId?: string;
  onModeChange?: (modeId: string) => void;
  selectedDayDate?: string;
  defaultSelectedDayDate?: string;
  onSelectDay?: (day: AssistantOverviewDayActivity) => void;
  onQuickPrompt?: (prompt: string, modeId?: string) => void;
  onOpenChat?: (chat: AssistantOverviewChatItem) => void;
  onOpenFile?: (file: AssistantOverviewFileItem) => void;
  onManageQuota?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AssistantOverviewScreenLabels>;
}

export type AssistantOverviewScreenProps<TSource = AssistantOverviewScreenData> =
  AssistantOverviewScreenBaseProps & DataSourceProps<AssistantOverviewScreenData, TSource>;
