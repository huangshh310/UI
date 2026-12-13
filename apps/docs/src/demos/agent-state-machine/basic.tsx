"use client";

import { Claude } from "@lobehub/icons";
import { AgentStateMachine, type MachineState, type MachineTransition } from "@matt-ui/ui";
import { Layers, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GithubMark, SlackMark, NotionMark } from "../agent-ledger/brand-marks";

const agent = {
  id: "atlas",
  name: "Atlas",
  model: "Claude Opus 5.5",
  logo: <Claude.Color size={14} />,
};
const github = { name: "GitHub · 代码仓库", logo: <GithubMark /> };
const slack = { name: "Slack · 团队频道", logo: <SlackMark /> };
const notion = { name: "Notion · 操作手册", logo: <NotionMark /> };
const linear = { name: "Linear · 任务", logo: <Layers className="text-info" /> };
const states: MachineState[] = [
  {
    id: "plan",
    label: "规划步骤",
    description: "根据任务描述和已有结果确定下一步操作。",
    tools: [linear, notion],
    color: "oklch(64% 0.2 295)",
    col: 0,
    row: 0,
  },
  {
    id: "memory",
    label: "检索记忆",
    description: "从知识库读取上次排查的记录。",
    tools: [notion],
    color: "oklch(65% 0.16 270)",
    col: 0,
    row: 1,
  },
  {
    id: "tool",
    label: "调用工具",
    description: "查询关联任务，读取变更并提交补丁。",
    tools: [github, linear, slack],
    color: "oklch(65% 0.14 230)",
    col: 1,
    row: 0,
  },
  {
    id: "ask",
    label: "等待确认",
    description: "是否允许把修复提交到预览分支？",
    kind: "waiting",
    tools: [slack],
    col: 1,
    row: 1,
  },
  {
    id: "delegate",
    label: "委派任务",
    tools: [{ name: "Claude · 代码分析", logo: agent.logo }, github],
    description: "委派代码助手复现故障，分析调用链。",
    color: "oklch(68% 0.17 60)",
    col: 1,
    row: 2,
  },
  {
    id: "read",
    label: "分析结果",
    description: "检查工具返回的结果是否足以完成任务。",
    tools: [github, notion],
    color: "oklch(68% 0.12 175)",
    col: 2,
    row: 0,
  },
  {
    id: "test",
    label: "运行测试",
    tools: [github],
    description: "在预览分支运行回归用例。",
    color: "oklch(73% 0.16 120)",
    col: 2,
    row: 1,
  },
  {
    id: "fix",
    label: "修复错误",
    tools: [github, linear],
    kind: "error",
    description: "定位测试中未处理的空值并补充边界检查。",
    col: 2,
    row: 2,
  },
  {
    id: "write",
    label: "撰写答复",
    tools: [github, slack],
    description: "汇总变更、测试结果和预览链接。",
    color: "oklch(65% 0.18 345)",
    col: 3,
    row: 0,
  },
  {
    id: "done",
    label: "完成",
    kind: "final",
    description: "答复已发送到任务所在频道。",
    col: 3,
    row: 1,
  },
];
const transitions: MachineTransition[] = [
  { from: "plan", to: "memory", label: "检索记录" },
  { from: "memory", to: "plan", label: "找到笔记" },
  { from: "plan", to: "tool", label: "需要数据" },
  { from: "tool", to: "tool", label: "超时重试", detail: "写入请求超时，检查目标分支后再次提交。" },
  { from: "tool", to: "read", label: "工具返回" },
  { from: "read", to: "plan", label: "信息不足" },
  { from: "plan", to: "ask", label: "需要授权" },
  { from: "ask", to: "tool", label: "已批准" },
  { from: "plan", to: "delegate", label: "拆分任务" },
  { from: "delegate", to: "read", label: "收到分析报告" },
  { from: "read", to: "test", label: "代码有变更" },
  { from: "test", to: "fix", label: "测试失败" },
  { from: "fix", to: "test", label: "补丁已提交" },
  { from: "test", to: "write", label: "测试全部通过" },
  { from: "read", to: "write", label: "已有结论" },
  { from: "write", to: "done", label: "已发送" },
];
const steps = [
  "plan",
  "memory",
  "plan",
  "tool",
  "read",
  "plan",
  "delegate",
  "read",
  "plan",
  "ask",
  "tool",
  "tool",
  "read",
  "test",
  "fix",
  "test",
  "write",
  "done",
];
const seconds = [2, 3, 1, 4, 2, 1, 38, 3, 2, 41, 5, 3, 2, 13, 9, 13, 12, 0];
const frames = steps.map((current, i) => ({
  current,
  states: states.map((s) => {
    let visits = 0,
      time = 0;
    for (let j = 0; j <= i; j++)
      if (steps[j] === s.id) {
        visits++;
        time += seconds[j]! * 1000;
      }
    return { ...s, visits, time: time || undefined };
  }),
  transitions: transitions.map((t) => ({
    ...t,
    count: steps.slice(0, i).filter((from, j) => from === t.from && steps[j + 1] === t.to).length,
  })),
}));

function useMachineRun() {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false),
    [visible, setVisible] = useState(false);
  const frame = frames[index]!;
  const ended = index === frames.length - 1;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (media.matches) {
        setIndex(steps.indexOf("ask"));
        setPaused(true);
      }
    };
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (paused || ended || !visible) return;
    const delay =
      frame.current === "ask"
        ? 3400
        : frame.current === "delegate" || !index
          ? 2000
          : frame.current === "plan"
            ? 1400
            : 1600;
    const timer = setTimeout(() => setIndex(index + 1), delay);
    return () => clearTimeout(timer);
  }, [index, frame, paused, ended, visible]);
  function toggle() {
    if (ended) setIndex(0);
    setPaused(!ended && !paused);
  }
  return { frame, root, paused, ended, toggle, approve: () => setIndex(index + 1) };
}
export function AgentStateMachineBasic() {
  const { frame, root, paused, ended, toggle, approve } = useMachineRun();
  const Icon = ended ? RotateCcw : paused ? Play : Pause;
  return (
    <div ref={root} className="mx-auto w-full max-w-[804px]">
      <AgentStateMachine agent={agent} {...frame} onApprove={approve} />
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          onClick={toggle}
        >
          <Icon aria-hidden size={13} />
          {ended ? "重新播放" : paused ? "继续播放" : "暂停播放"}
        </button>
      </div>
    </div>
  );
}
