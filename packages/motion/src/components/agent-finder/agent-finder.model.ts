import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentFinderLabels,
  FinderAgent,
  FinderFile,
  FinderValueKind,
} from "./agent-finder.types.js";

export const DEFAULT_AGENT_FINDER_LABELS: AgentFinderLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体",
  status: { running: "运行中", waiting: "等待中", failed: "失败", done: "已完成", idle: "空闲" },
  actions: {
    open: "打开",
    info: "显示简介",
    "quick-look": "快速查看",
    pause: "暂停",
    start: "启动",
    restart: "重新启动",
    duplicate: "制作副本",
    "copy-id": "复制智能体 ID",
    retry: "重试",
    "copy-request": "复制请求",
    "copy-response": "复制响应",
    remove: "移除",
  },
  document: "文档",
  failed: "失败",
  succeeded: "成功",
  summary: (agents, files) =>
    files ? (agents ? `${agents} 个子智能体，` : "") + `${files} 份文档` : `${agents} 个子智能体`,
  folderEmpty: "此文件夹为空",
  noMatch: "没有匹配的项目",
  view: "视图",
  viewIcons: "图标",
  viewList: "列表",
  search: "搜索",
  searchIn: (folder) => `搜索：${folder}`,
  back: "后退",
  forward: "前进",
  close: "关闭",
  itemCount: (total) => `${total} 项`,
  runningCount: (running) => `，${running} 项运行中`,
  agentCount: (total) => `${total} 个智能体`,
  run: "本次运行",
  agents: "智能体",
  toolCalls: "工具调用",
  failedCalls: "失败调用",
  tokens: "词元数",
  cost: "费用",
  columnName: "名称",
  columnStatus: "状态",
  columnModel: "模型 / 工具",
  columnSize: "Token / 大小",
  statusField: "状态",
  model: "模型",
  updated: "最近活动",
  tool: "工具",
  result: "结果",
  duration: "耗时",
  caller: "调用方",
  calledAt: "调用时间",
  info: "信息",
  details: (name) => `${name}的详细信息`,
  agentKind: (summary) => `智能体 · ${summary}`,
  requestAndResponse: "请求与响应",
  request: "请求",
  response: "响应",
  errorResponse: "错误响应",
  noRequest: "未记录请求",
  noResponse: "未记录响应",
  copied: "已复制",
  copyFailed: "复制失败，请检查剪贴板权限",
};

const compactCount = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 默认数值格式：跟随运行环境地区；费用小于 1 时保留三位小数 */
export const formatFinderValue = (value: number, kind: FinderValueKind) => {
  if (kind === "cost") return "$" + value.toFixed(value > 0 && value < 1 ? 3 : 2);
  return value < 1000000 ? value.toLocaleString() : compactCount.format(value);
};
export interface FinderEntry {
  agent: FinderAgent;
  file?: FinderFile | undefined;
  key: string;
  depth: number;
  parentKey?: string;
}
export const finderStatus = (agent: FinderAgent, labels: AgentFinderLabels) =>
  labels.status[agent.status ?? "idle"];
export const finderFileType = (file: FinderFile, labels: AgentFinderLabels) =>
  (file.type ?? (file.name.includes(".") ? file.name.split(".").at(-1)?.toUpperCase() : "")) ||
  labels.document;
export const finderSummary = (agent: FinderAgent, labels: AgentFinderLabels) =>
  labels.summary(agent.children?.length ?? 0, agent.files?.length ?? 0);
export const entryName = ({ agent, file }: FinderEntry) => file?.name ?? agent.name;
export const entryLabel = ({ agent, file }: FinderEntry, labels: AgentFinderLabels) =>
  file
    ? [file.name, finderFileType(file, labels), file.failed ? labels.failed : ""]
        .filter(Boolean)
        .join("，")
    : [agent.name, finderStatus(agent, labels), finderSummary(agent, labels)].join("，");
export const hasItems = (agent: FinderAgent) =>
  Boolean(agent.children?.length || agent.files?.length);
export const finderPath = (agents: readonly FinderAgent[], ids: readonly string[]) => {
  let list = agents;
  const path: FinderAgent[] = [];
  for (const id of ids) {
    const agent = list.find((a) => a.id === id);
    if (!agent) break;
    path.push(agent);
    list = agent.children ?? [];
  }
  return path;
};

export const finderEntries = (
  agents: readonly FinderAgent[],
  folder: FinderAgent | null,
  expanded: ReadonlySet<string> | undefined,
  query: string,
) => {
  const rows: FinderEntry[] = [];
  const filter = query.trim().toLowerCase();
  const matches = (depth: number, name: string) => depth > 0 || name.toLowerCase().includes(filter);
  const childrenOf = (parent: FinderAgent | null) => (parent ? (parent.children ?? []) : agents);
  const visit = (parent: FinderAgent | null, depth: number, parentKey: string) => {
    const children = childrenOf(parent);
    for (const agent of children) {
      if (!matches(depth, agent.name)) continue;
      const key = parentKey + "/d:" + encodeURIComponent(agent.id);
      rows.push({ agent, depth, key, parentKey });
      if (expanded?.has(key)) visit(agent, depth + 1, key);
    }
    if (!parent?.files) return;
    for (const file of parent.files) {
      if (!matches(depth, file.name)) continue;
      rows.push({
        agent: parent,
        file,
        depth,
        key: parentKey + "/f:" + encodeURIComponent(file.id),
        parentKey,
      });
    }
  };
  visit(folder, 0, "");
  return rows;
};

export const pathToEntry = (entry: FinderEntry, rows: FinderEntry[]) => {
  const ids: string[] = [];
  let node: FinderEntry | undefined = entry;
  while (node) {
    ids.unshift(node.agent.id);
    const parentKey: string | undefined = node.parentKey;
    node = parentKey ? rows.find((row) => row.key === parentKey) : undefined;
  }
  return ids;
};

export const finderTotals = (agents: readonly FinderAgent[]) => {
  let count = 0,
    files = 0,
    failed = 0,
    tokens = 0,
    cost = 0;
  const visit = (agent: FinderAgent) => {
    count++;
    tokens += agent.tokens ?? 0;
    cost += agent.cost ?? 0;
    for (const file of agent.files ?? []) {
      files++;
      if (file.failed) failed++;
    }
    agent.children?.forEach(visit);
  };
  agents.forEach(visit);
  return { count, files, failed, tokens, cost };
};
