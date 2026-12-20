import { Claude, OpenAI } from "@lobehub/icons";
import type { Checkpoint } from "@matt-ui/ui";
import {
  CreditCard,
  FileText,
  GitPullRequest,
  PanelsTopLeft,
  TestTubeDiagonal,
} from "lucide-react";

export const PRICING_INITIAL_CHECKPOINTS: Checkpoint[] = [
  { id: "1", title: "读取需求", icon: <Claude.Color />, at: 9000, cost: 0.02 },
  {
    id: "2",
    parent: "1",
    title: "搭建定价页",
    icon: <PanelsTopLeft />,
    at: 30000,
    files: 4,
    cost: 0.08,
  },
  {
    id: "3",
    parent: "2",
    title: "撰写套餐说明",
    icon: <FileText />,
    at: 47000,
    files: 1,
    cost: 0.05,
  },
  {
    id: "4",
    parent: "3",
    title: "生成价格对比表",
    icon: <OpenAI />,
    at: 81000,
    files: 3,
    cost: 0.11,
  },
  {
    id: "5",
    parent: "4",
    title: "接入结算页",
    icon: <CreditCard className="text-info" />,
    at: 122000,
    files: 5,
    cost: 0.12,
  },
  {
    id: "6",
    parent: "5",
    title: "4 项支付测试未通过",
    icon: <TestTubeDiagonal />,
    at: 148000,
    cost: 0.04,
    status: "failed",
  },
];

export const PRICING_RETRY_STEPS = [
  {
    title: "重新生成支付表单",
    icon: <CreditCard className="text-info" />,
    files: 3,
    cost: 0.12,
    ms: 38000,
  },
  { title: "全部 12 项测试通过", icon: <TestTubeDiagonal />, cost: 0.04, ms: 24000 },
  { title: "提交合并请求", icon: <GitPullRequest />, files: 1, cost: 0.03, ms: 11000 },
];

export const TRAFFIC_CHECKPOINTS: Checkpoint[] = [
  { id: "read", title: "读取访问日志", at: 9000, cost: 0.08 },
  { id: "query", title: "按地区分组", parent: "read", at: 26000, cost: 0.12 },
  { id: "export", title: "导出明细", parent: "query", at: 53000, status: "stopped", cost: 0.03 },
  { id: "sample", title: "抽取异常请求", parent: "query", at: 72000, cost: 0.09 },
  { id: "report", title: "汇总异常来源", parent: "sample", at: 96000, cost: 0.14 },
];

export interface SnapshotHistoryResponse {
  snapshots: {
    sha: string;
    parent_sha?: string;
    message: string;
    elapsed_ms: number;
    changed_files?: number;
    cost_usd: number;
    state?: "running" | "done" | "failed" | "stopped";
  }[];
}

export const SNAPSHOT_HISTORY_RESPONSE: SnapshotHistoryResponse = {
  snapshots: [
    { sha: "c1", message: "Inspect schema", elapsed_ms: 8000, cost_usd: 0.03 },
    {
      sha: "c2",
      parent_sha: "c1",
      message: "Generate migration",
      elapsed_ms: 28000,
      changed_files: 3,
      cost_usd: 0.09,
      state: "failed",
    },
    {
      sha: "c3",
      parent_sha: "c1",
      message: "Generate rollback-safe migration",
      elapsed_ms: 52000,
      changed_files: 4,
      cost_usd: 0.11,
    },
    {
      sha: "c4",
      parent_sha: "c3",
      message: "Verify integration tests",
      elapsed_ms: 79000,
      cost_usd: 0.05,
    },
  ],
};

export const toCheckpoints = (res: SnapshotHistoryResponse): Checkpoint[] =>
  res.snapshots.map((snap) => ({
    id: snap.sha,
    parent: snap.parent_sha,
    title: snap.message,
    at: snap.elapsed_ms,
    files: snap.changed_files,
    cost: snap.cost_usd,
    status: snap.state,
  }));
