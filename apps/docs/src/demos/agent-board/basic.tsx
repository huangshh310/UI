"use client";

import {
  AgentBoard,
  type BoardAgent,
  type BoardOutput,
  type BoardProject,
  type BoardUpdate,
} from "@matt-ui/ui";
import {
  CircleDashed,
  CodeXml,
  Component,
  Feather,
  FileText,
  Folder,
  GitBranch,
  GitPullRequest,
  Headphones,
  MessagesSquare,
  Pause,
  Play,
  RotateCcw,
  Sparkle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const agents: BoardAgent[] = [
  { id: "support", name: "服务助手", tone: "orange", logo: <Sparkle className="fill-current" /> },
  { id: "plan", name: "项目助理", tone: "violet" },
  { id: "dev", name: "研发助手", tone: "blue", logo: <CodeXml /> },
  { id: "writer", name: "文档助手", tone: "pink", logo: <Feather /> },
];
const projects: BoardProject[] = [
  {
    id: "inbox",
    name: "客户支持",
    source: { name: "客服收件箱", logo: <Headphones className="text-info" /> },
  },
  {
    id: "billing",
    name: "结算服务",
    source: { name: "代码仓库", logo: <GitBranch /> },
    needs: { agent: "dev", text: "确认合并结算服务的迁移变更" },
  },
  {
    id: "guide",
    name: "新手引导",
    source: { name: "项目管理", logo: <CircleDashed className="text-primary" /> },
  },
  {
    id: "system",
    name: "设计系统",
    source: { name: "组件库", logo: <Component className="text-success" /> },
  },
];
const outputs: BoardOutput[] = [
  { id: "replies", name: "回复", icon: <MessagesSquare /> },
  { id: "changes", name: "合并请求", icon: <GitPullRequest /> },
  { id: "tickets", name: "工单", icon: <Folder /> },
  { id: "docs", name: "文档", icon: <FileText /> },
];
const initial: BoardUpdate[] = [
  {
    id: "1",
    agent: "support",
    project: "inbox",
    text: "回复了 14 条付款咨询",
    output: "replies",
    ref: "#4812",
  },
  {
    id: "2",
    agent: "dev",
    project: "billing",
    text: "实现迁移脚本",
    output: "changes",
    ref: "#597",
  },
  {
    id: "3",
    agent: "plan",
    project: "guide",
    text: "整理了用户反馈",
    output: "tickets",
    ref: "UX-211",
  },
  { id: "4", agent: "support", project: "billing", text: "复核历史账单的退款记录" },
  {
    id: "5",
    agent: "writer",
    project: "guide",
    text: "更新欢迎页文案",
    output: "docs",
    ref: "欢迎页",
  },
  {
    id: "6",
    agent: "dev",
    project: "system",
    text: "补充夜间模式示例",
    output: "changes",
    ref: "#601",
  },
  {
    id: "7",
    agent: "plan",
    project: "guide",
    text: "把注册流程拆成 3 个子任务",
    output: "tickets",
    ref: "UX-212",
  },
  {
    id: "8",
    agent: "writer",
    project: "system",
    text: "补充间距与字号的使用说明",
    output: "docs",
    ref: "排版",
  },
];
const stream: BoardUpdate[] = [
  {
    id: "9",
    agent: "dev",
    project: "inbox",
    text: "修复退款模板的占位符",
    output: "changes",
    ref: "#602",
  },
  {
    id: "10",
    agent: "support",
    project: "inbox",
    text: "处理了 6 条退款咨询",
    output: "replies",
    ref: "#4830",
  },
  {
    id: "11",
    agent: "writer",
    project: "system",
    text: "更新卡片在深色主题下的示例",
    output: "docs",
    ref: "卡片",
  },
  {
    id: "12",
    agent: "plan",
    project: "guide",
    text: "完成首次登录的验收清单",
    output: "tickets",
    ref: "UX-215",
  },
  {
    id: "13",
    agent: "writer",
    project: "guide",
    text: "整理移动端新手指引",
    output: "docs",
    ref: "指引",
  },
  {
    id: "14",
    agent: "dev",
    project: "system",
    text: "统一表单控件的焦点样式",
    output: "changes",
    ref: "#604",
  },
];
const approval: BoardUpdate = {
  id: "review",
  agent: "dev",
  project: "billing",
  text: "已合并结算服务迁移",
  output: "changes",
  ref: "#603",
};
const control =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const useUpdates = () => {
  const [updates, setUpdates] = useState(initial);
  const [paused, setPaused] = useState(false);
  const reviewed = updates.includes(approval);
  const step = updates.length - initial.length - Number(reviewed);
  const next = stream[step];
  useEffect(() => {
    if (paused || !next) return;
    const timer = window.setTimeout(() => setUpdates((current) => [...current, next]), 3000);
    return () => window.clearTimeout(timer);
  }, [paused, next]);
  const review = () => setUpdates((current) => [...current, approval]);
  const reset = () => {
    setUpdates(initial);
    setPaused(false);
  };
  return { updates, reviewed, review, reset, paused, setPaused, finished: !next };
};

export const AgentBoardBasic = () => {
  const { updates, reviewed, review, reset, paused, setPaused, finished } = useUpdates();
  const recent = updates.at(-1)?.agent;
  const active = useMemo(
    () =>
      agents.map((agent): BoardAgent => ({
        ...agent,
        status: !paused && !finished && recent === agent.id ? "working" : "idle",
      })),
    [paused, finished, recent],
  );
  const work = useMemo(
    () => (reviewed ? projects.map((project) => ({ ...project, needs: undefined })) : projects),
    [reviewed],
  );
  return (
    <div className="w-full min-w-0 max-w-[49rem]">
      <AgentBoard
        agents={active}
        projects={work}
        outputs={outputs}
        updates={updates}
        onReview={review}
      />
      <div className="mt-4 flex items-center justify-end gap-1">
        {!finished && (
          <button type="button" className={control} onClick={() => setPaused(!paused)}>
            {paused ? (
              <Play aria-hidden="true" className="size-3.5" />
            ) : (
              <Pause aria-hidden="true" className="size-3.5" />
            )}
            {paused ? "继续" : "暂停"}
          </button>
        )}
        <button type="button" className={control} onClick={reset}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          重置
        </button>
      </div>
    </div>
  );
};
