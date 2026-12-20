import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type RewindTone = "blue" | "purple" | "teal" | "orange" | "pink" | "green";
export type RewindSurface = "clean" | "classic";
export type RewindFormatUnit = "tokens" | "cost" | "seconds";

export interface RewindTask {
  id: string;
  label: string;
  start: number;
  end: number;
  failed?: boolean;
  tokens?: number;
  detail?: string;
  error?: string;
}

export interface RewindCheckpoint {
  id: string;
  at: number;
  label: string;
  summary?: string;
  reason?: string;
  filesChanged?: number;
}

export interface RewindResult {
  ok: boolean;
  label: string;
}

export interface RewindBranch {
  id: string;
  name: string;
  parent?: string;
  checkpoint?: string;
  tone?: RewindTone;
  base?: number;
  costUsd?: number;
  tasks: readonly RewindTask[];
  checkpoints?: readonly RewindCheckpoint[];
  result?: RewindResult;
}

export type RewindBranchesData = readonly RewindBranch[];

export interface RewindBranchesLabels extends DataStateLabels {
  title: string;
  scrubAriaLabel: string;
  rewindingTo: (cpLabel: string) => string;
  checkpointFallback: string;
  branchRunning: (name: string) => string;
  passedAfterRewinds: (count: number) => string;
  endedWithRewinds: (count: number) => string;
  cycleSpeedAriaLabel: (speed: number) => string;
  prevRewindAriaLabel: string;
  nextRewindAriaLabel: string;
  pausePlayback: string;
  playPlayback: string;
  discardedBadge: string;
  closeDetail: string;
  rerunFromCheckpoint: string;
  checkpointPrefix: (label: string) => string;
  checkpointAriaLabel: (label: string, time: string) => string;
  filesChanged: (count: number) => string;
  checkpointForked: string;
  checkpointUnused: string;
  notStarted: string;
  restoredTokens: (formatted: string) => string;
  ownTokens: (formatted: string) => string;
  droppedTokens: (formatted: string) => string;
  rewindDropped: (formatted: string) => string;
  totalDropped: (formatted: string) => string;
  limitLabel: (formatted: string) => string;
  contextWindowTitle: string;
  onlyWinning: string;
  announcedRewind: (cpLabel: string) => string;
  announcedDone: (count: number) => string;
}

export interface RewindBranchesBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶栏展示的运行标题 */
  title?: ReactNode;
  /** 兼容旧用法的分支列表；推荐使用 data + adapter */
  branches?: readonly RewindBranch[];
  agentId?: string;
  contextLimit?: number;
  /** 受控播放倍速 */
  speed?: number;
  /** 非受控初始播放倍速 */
  defaultSpeed?: number;
  /** 倍速变化回调 */
  onSpeedChange?: (speed: number) => void;
  speeds?: readonly number[];
  /** 受控仅看生效路径开关 */
  onlyWinning?: boolean;
  /** 非受控初始仅看生效路径开关 */
  defaultOnlyWinning?: boolean;
  /** 仅看生效路径变化回调 */
  onOnlyWinningChange?: (onlyWinning: boolean) => void;
  /** 受控锁定的分支 ID */
  lockedBranchId?: string | null;
  /** 非受控初始锁定的分支 ID */
  defaultLockedBranchId?: string | null;
  /** 锁定分支变化回调 */
  onLockedBranchIdChange?: (branchId: string | null) => void;
  autoPlay?: boolean;
  showCost?: boolean;
  /** 覆盖 token、费用与时长数值的格式化 */
  formatValue?: (value: number, unit: RewindFormatUnit) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<RewindBranchesLabels>;
  /** 点击检查点详情内「从此检查点重新运行」回调；未提供时不渲染该按钮 */
  onRewind?: (branchId: string, checkpointId: string) => void;
  surface?: RewindSurface;
}

export type RewindBranchesProps<TSource = RewindBranchesData> = RewindBranchesBaseProps &
  DataSourceProps<RewindBranchesData, TSource>;
