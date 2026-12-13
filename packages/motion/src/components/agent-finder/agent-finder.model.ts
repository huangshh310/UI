import type { FinderAgent, FinderFile } from "./agent-finder.types.js";
export interface FinderEntry {
  agent: FinderAgent;
  file?: FinderFile | undefined;
  key: string;
  depth: number;
  parentKey?: string;
}
const statusNames = {
  running: "运行中",
  waiting: "等待中",
  failed: "失败",
  done: "已完成",
  idle: "空闲",
};
export const finderStatus = (agent: FinderAgent) => statusNames[agent.status ?? "idle"];
export const finderFileType = (file: FinderFile) =>
  (file.type ?? (file.name.includes(".") ? file.name.split(".").at(-1)?.toUpperCase() : "")) ||
  "文档";
export const finderSummary = (agent: FinderAgent) => {
  const n = agent.children?.length ?? 0;
  const m = agent.files?.length ?? 0;
  if (!m) return n + " 个子智能体";
  return (n ? n + " 个子智能体，" : "") + m + " 份文档";
};
export const entryName = ({ agent, file }: FinderEntry) => file?.name ?? agent.name;
export const entryLabel = ({ agent, file }: FinderEntry) =>
  file
    ? [file.name, finderFileType(file), file.failed ? "失败" : ""].filter(Boolean).join("，")
    : [agent.name, finderStatus(agent), finderSummary(agent)].join("，");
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
