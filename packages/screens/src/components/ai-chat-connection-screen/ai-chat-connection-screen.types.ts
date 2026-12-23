/**
 * AiChatConnectionScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 单步连接诊断检查状态 */
export type AiConnectionCheckStatus = "passed" | "failed" | "warning" | "pending" | "running";

/** 自动修复操作项 */
export interface AiConnectionRepairAction {
  id: string;
  title: string;
  description: string;
  targetCheckId: string;
  commandHint?: string;
  applied?: boolean;
  autoRetest?: boolean;
}

/** 诊断对话消息 */
export interface AiConnectionChatMessage {
  id: string;
  role: "user" | "assistant";
  author?: string;
  timestamp?: string;
  content: string;
  repairId?: string;
  repair?: AiConnectionRepairAction;
}

/** 逐步诊断检查条目 */
export interface AiConnectionCheckItem {
  id: string;
  step?: number;
  title: string;
  description?: string;
  status: AiConnectionCheckStatus;
  detail?: string;
  latencyMs?: number;
  repairId?: string;
}

/** AiChatConnectionScreen 数据模型 */
export interface AiChatConnectionData {
  connectionName: string;
  connectorType?: string;
  endpoint?: string;
  lastCheckedAt?: string;
  diagnosisSummary?: string;
  saved?: boolean;
  messages: readonly AiConnectionChatMessage[];
  repairs?: readonly AiConnectionRepairAction[];
  checks: readonly AiConnectionCheckItem[];
  composerPlaceholder?: string;
  quickPrompts?: readonly string[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AiChatConnectionLabels extends DataStateLabels {
  chatRegionLabel: string;
  checksRegionLabel: string;
  composerLabel: string;
  composerPlaceholder: string;
  sendAction: string;
  userAuthor: string;
  assistantAuthor: string;
  retestCheck: string;
  retestAll: string;
  applyRepair: string;
  repairApplied: string;
  retestRequiredHint: string;
  saveConnection: string;
  connectionSaved: string;
  checklistTitle: string;
  checklistSummary: (passed: string, total: string) => string;
  pendingCountBadge: (remaining: string) => string;
  readyBadge: string;
  gateBlockedNotice: (remaining: string) => string;
  gateReadyNotice: (total: string) => string;
  gateSavedNotice: string;
  gateEmptyNotice: string;
  lastCheckedPrefix: (time: string) => string;
  statusPassed: string;
  statusFailed: string;
  statusWarning: string;
  statusPending: string;
  statusRunning: string;
  latencyUnit: (ms: string) => string;
}

export interface AiChatConnectionScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前聚焦检查项 ID */
  selectedCheckId?: string;
  /** 非受控初始聚焦检查项 ID */
  defaultSelectedCheckId?: string;
  /** 选中检查项回调 */
  onSelectCheck?: (checkId: string) => void;
  /** 受控已应用自动修复 ID 列表 */
  appliedRepairIds?: readonly string[];
  /** 非受控初始已应用自动修复 ID 列表 */
  defaultAppliedRepairIds?: readonly string[];
  /** 受控保存完成状态 */
  saved?: boolean;
  /** 非受控初始保存完成状态 */
  defaultSaved?: boolean;
  /** 发送诊断追问或说明回调 */
  onSendMessage?: (content: string) => void;
  /** 单步重新测试回调 */
  onRetestCheck?: (checkId: string) => void;
  /** 全部重测回调 */
  onRetestAll?: () => void;
  /** 应用自动修复项回调 */
  onApplyRepair?: (repairId: string) => void;
  /** 全部检查通过后保存连接配置回调 */
  onSaveConnection?: () => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatConnectionLabels>;
}

export type AiChatConnectionScreenProps<TSource = AiChatConnectionData> =
  AiChatConnectionScreenBaseProps & DataSourceProps<AiChatConnectionData, TSource>;
