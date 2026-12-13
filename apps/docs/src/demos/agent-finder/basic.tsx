"use client";

import { Claude, DeepSeek, Gemini, Github, Google, OpenAI, Qwen } from "@lobehub/icons";
import { AgentFinder, type FinderAction, type FinderAgent, type FinderFile } from "@matt-ui/motion";
import { Database, ListChecks, Terminal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const claude = { model: "Claude Opus", logo: <Claude.Color size={16} /> };
const gpt = { model: "GPT-5", logo: <OpenAI size={16} /> };
const gemini = { model: "Gemini Pro", logo: <Gemini.Color size={16} /> };

const initialAgents: FinderAgent[] = [
  {
    ...claude,
    id: "planner",
    name: "规划助手",
    status: "running",
    progress: 0.62,
    task: "确定分批发布的时间和回滚条件",
    tokens: 28410,
    cost: 1.14,
    updated: "刚刚",
    children: [
      {
        ...gemini,
        id: "scope",
        name: "需求梳理",
        status: "done",
        task: "核对本次上线的导出功能",
        tokens: 8530,
        cost: 0.22,
        updated: "09:06",
      },
      {
        ...gpt,
        id: "risk",
        name: "风险排查",
        status: "running",
        progress: 0.48,
        task: "检查大批量导出时的队列积压情况",
        tokens: 12946,
        cost: 0.36,
        updated: "刚刚",
        children: [
          {
            ...gpt,
            id: "capacity",
            name: "容量评估",
            status: "done",
            task: "统计高峰期的导出耗时",
            tokens: 3260,
            cost: 0.09,
            updated: "09:12",
            files: [
              {
                id: "latency",
                name: "导出耗时.csv",
                logo: <Database size={16} />,
                tool: "analytics.query",
                size: "1 KB",
                duration: "1.3 秒",
                updated: "09:12",
                request: "SELECT rows, p95_ms FROM export_benchmark ORDER BY rows;",
                response: "rows,p95_ms\n1000,420\n5000,1860\n10000,3920",
              },
            ],
          },
        ],
      },
    ],
    files: [
      {
        id: "release-plan",
        name: "发布计划.pdf",
        logo: <Google.Color size={16} />,
        tool: "drive.files.get",
        detail: "读取发布计划，确认首批开放范围和回滚条件。",
        size: "184 KB",
        duration: "1.2 秒",
        updated: "09:03",
        request: `{
  "fileId": "1Qn8kcP4bXjA2tW9Rsz6",
  "fields": "name,mimeType,size,description"
}`,
        response: `{
  "name": "发布计划.pdf",
  "mimeType": "application/pdf",
  "size": "188416",
  "description": "10:00 向 5% 的团队开放批量导出。观察 30 分钟，失败率超过 1% 时回滚。"
}`,
      },
      {
        id: "checklist",
        name: "验收清单.md",
        logo: <ListChecks size={16} />,
        tool: "checklist.create",
        size: "2 KB",
        duration: "0.6 秒",
        updated: "09:08",
        request: '{ "version": "v2.4", "feature": "批量导出" }',
        response: "- [x] 核对账单总额\n- [x] 验证导出权限\n- [ ] 演练回滚",
      },
    ],
  },
  {
    ...gpt,
    id: "developer",
    name: "研发助手",
    status: "running",
    progress: 0.34,
    task: "修复重复导出并运行回归测试",
    tokens: 36120,
    cost: 0.98,
    updated: "刚刚",
    files: [
      {
        id: "tests",
        name: "回归测试.log",
        logo: <Terminal size={16} />,
        tool: "shell.run",
        size: "6 KB",
        duration: "8.4 秒",
        updated: "09:15",
        request: "pnpm test export-queue",
        response: "导出队列：18 项测试通过。重复提交时复用同一任务。",
      },
    ],
  },
  {
    ...gemini,
    id: "writer",
    name: "文案助手",
    status: "waiting",
    task: "根据合并记录撰写更新日志",
    tokens: 6420,
    cost: 0.17,
    updated: "09:14",
    files: [
      {
        id: "notes",
        name: "更新日志.md",
        logo: <Github size={16} />,
        tool: "github.generate_release_notes",
        detail: "生成更新日志时服务暂时不可用，请重试。",
        failed: true,
        duration: "10 秒",
        updated: "09:14",
        request: '{ "tag_name": "v2.4", "previous_tag_name": "v2.3" }',
        response: '503 Service Unavailable\n{ "message": "服务暂时不可用" }',
      },
    ],
  },
  {
    id: "reviewer",
    name: "评审助手",
    model: "DeepSeek V3",
    logo: <DeepSeek.Color size={16} />,
    status: "done",
    task: "复核账单导出权限",
    tokens: 14832,
    cost: 0.12,
    updated: "09:11",
  },
  {
    ...claude,
    id: "publisher",
    name: "发布助手",
    status: "idle",
    task: "确认预览环境后分批发布",
    updated: "09:10",
  },
  {
    id: "support",
    name: "支持助手",
    model: "Qwen3",
    logo: <Qwen.Color size={16} />,
    status: "done",
    task: "更新帮助中心的常见问题",
    tokens: 5260,
    cost: 0.06,
    updated: "09:13",
  },
];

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

export function AgentFinderBasic() {
  const [agents, setAgents] = useState<readonly FinderAgent[]>(initialAgents);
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
      agents={agents}
      onAction={handleAction}
    />
  );
}
