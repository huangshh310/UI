"use client";

import { AgentFinder, type FinderAction, type FinderAgent, type FinderFile } from "@matt-ui/motion";
import { useEffect, useRef, useState } from "react";
import { FINDER_AGENTS } from "./data";

// 副本保留目录结构，但每个子项和文件都需要独立的标识。
function cloneAgent(agent: FinderAgent, suffix: string): FinderAgent {
  return {
    ...agent,
    id: agent.id + suffix,
    children: agent.children?.map((child) => cloneAgent(child, suffix)),
    files: agent.files?.map((file) => ({ ...file, id: file.id + suffix })),
  };
}

function editFiles(agent: FinderAgent, file: FinderFile, action: FinderAction, suffix: string) {
  const files = agent.files?.flatMap<FinderFile>((item) => {
    if (item.id !== file.id) return item;
    if (action === "remove") return [];
    if (action === "duplicate") {
      const name = item.name.replace(/(\.[^.]+)?$/, " 副本$1");
      return [item, { ...item, id: item.id + suffix, name }];
    }
    if (action !== "retry") return item;
    return {
      ...item,
      failed: false,
      detail: "已根据合并记录生成更新日志。",
      size: "2 KB",
      duration: "1.6 秒",
      updated: "刚刚",
      response: '{ "name": "v2.4", "body": "支持批量导出账单，导出完成后发送站内通知。" }',
    };
  });
  return { ...agent, files, updated: "刚刚" };
}

function updateAgents(
  agents: readonly FinderAgent[],
  id: string,
  edit: (agent: FinderAgent) => FinderAgent[],
): readonly FinderAgent[] {
  for (const [index, agent] of agents.entries()) {
    if (agent.id === id) {
      const next = agents.slice();
      next.splice(index, 1, ...edit(agent));
      return next;
    }
    if (!agent.children) continue;
    const children = updateAgents(agent.children, id, edit);
    if (children !== agent.children) {
      const next = agents.slice();
      next[index] = { ...agent, children };
      return next;
    }
  }
  return agents;
}

function isActive(agent: FinderAgent): boolean {
  if (agent.status === "waiting") return false;
  return agent.status === "running" || !!agent.children?.some(isActive);
}

function advance(agents: readonly FinderAgent[]): FinderAgent[] {
  return agents.map((agent) => {
    if (!isActive(agent)) return agent;
    const children = agent.children?.some(isActive) ? advance(agent.children) : agent.children;
    if (agent.status !== "running") return { ...agent, children };
    const progress = Math.min(1, (Math.round((agent.progress ?? 0) * 100) + 1) / 100);
    return { ...agent, children, progress, status: progress === 1 ? "done" : "running" };
  });
}

export default function AgentFinderBasic() {
  const [agents, setAgents] = useState<readonly FinderAgent[]>(FINDER_AGENTS);
  const copies = useRef(0);
  const active = agents.some(isActive);

  useEffect(() => {
    if (!active) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function sync() {
      window.clearInterval(timer);
      if (!motion.matches) timer = window.setInterval(() => setAgents(advance), 4000);
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      window.clearInterval(timer);
    };
  }, [active]);

  function handleAction(action: FinderAction, agent: FinderAgent, file?: FinderFile) {
    // 导航、预览、拖动和写入剪贴板都由组件处理。
    if (!["pause", "start", "restart", "duplicate", "retry", "remove"].includes(action)) return;
    const suffix = action === "duplicate" ? `-copy-${++copies.current}` : "";
    setAgents((current) =>
      updateAgents(current, agent.id, (target) => {
        if (file) return [editFiles(target, file, action, suffix)];
        if (action === "remove") return [];
        if (action === "duplicate") {
          return [target, { ...cloneAgent(target, suffix), name: `${target.name} 副本` }];
        }
        if (action === "pause") return [{ ...target, status: "waiting", updated: "刚刚" }];
        const progress = action === "restart" ? 0 : (target.progress ?? 0);
        return [{ ...target, status: "running", progress, updated: "刚刚" }];
      }),
    );
  }

  return (
    <AgentFinder
      className="w-full min-w-0 max-w-[804px]"
      title="发布 v2.4"
      subtitle="今天 09:00 开始"
      data={agents}
      onAction={handleAction}
    />
  );
}
