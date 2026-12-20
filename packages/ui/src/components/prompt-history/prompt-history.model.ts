/**
 * PromptHistory 的默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { LaidOutTurn } from "./prompt-history.graph.js";
import type { PromptHistoryLabels, PromptTurn } from "./prompt-history.types.js";

export function sumTurnsCost(turns: readonly PromptTurn[]): number | null {
  let total = 0;
  let has = false;
  for (const item of turns) {
    if (typeof item.cost === "number" && Number.isFinite(item.cost)) {
      total += item.cost;
      has = true;
    }
  }
  return has ? total : null;
}

export function findCompareBase(turns: readonly PromptTurn[], compareRow: LaidOutTurn | null) {
  const baseId = compareRow?.siblingOriginId;
  if (!baseId) return null;
  return turns.find((turn) => turn.id === baseId) ?? null;
}

export const DEFAULT_PROMPT_HISTORY_LABELS: PromptHistoryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无提示词历史",
  title: "Prompt History",
  agentName: "Assistant",
  turnCount: (count) => `${count} 条提示`,
  versionCount: (count) => `${count} 个版本`,
  noMatches: "当前筛选条件下无匹配提示词",
  filterGroup: "分支筛选",
  filterAll: "全部",
  filterActive: "当前分支",
  filterFiles: "含变更文件",
  filterPinned: "已收藏",
  search: "搜索提示词或文件",
  compareTitle: "版本对比",
  compareTarget: (version) => `原版本 → ${version ? `v${version}` : "分支版本"}`,
  switchBranch: "切换到此分支",
  closeCompare: "关闭对比",
  addedFiles: (files) => `新增文件：${files.join("、")}`,
  removedFiles: (files) => `移除文件：${files.join("、")}`,
  costDelta: (cost, increased) => `费用变化：${increased ? "+" : "-"}${cost}`,
  compare: "对比版本",
  compareHint: "与同父上一版本对比",
  retryPrompt: "重试该提示词",
  pin: "收藏此提示词",
  unpin: "取消收藏",
  version: (version) => `版本 ${version}`,
  failed: "失败",
  stopped: "已中止",
  emptyPrompt: "空提示词",
  replying: (agentName) => `${agentName} 正在回复`,
  fileCount: (count) => `${count} 个文件`,
  openBranchHint: "已切离的分支，点击打开",
  editHint: "点击编辑分支",
  editPrompt: "编辑提示词",
  sendVersion: "作为新版本发送",
  separator: "，",
};
