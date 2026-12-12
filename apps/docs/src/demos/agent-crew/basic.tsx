"use client";

import {
  AgentCrew,
  type CrewAction,
  type CrewAgent,
  type CrewHandoff,
  type CrewProject,
} from "@matt-ui/ui";
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import {
  Braces,
  Database,
  FileSearch,
  FlaskConical,
  GitBranch,
  GitPullRequest,
  ListChecks,
  MonitorPlay,
  Terminal,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const opus = { model: "Claude Opus", modelLogo: <Claude.Color size={16} />, contextLimit: 200_000 };
const gpt = { model: "GPT-5", modelLogo: <OpenAI size={16} />, contextLimit: 128_000 };
const gemini = {
  model: "Gemini Pro",
  modelLogo: <Gemini.Color size={16} />,
  contextLimit: 256_000,
};

interface Run extends CrewProject {
  root: CrewAgent;
  handoffs?: CrewHandoff[];
}

const assistant = (
  id: string,
  name: string,
  activity: string,
  context: number,
  status: CrewAgent["status"],
  logo: CrewAgent["logo"],
): CrewAgent => ({
  ...gpt,
  id,
  name,
  activity,
  context,
  status,
  logo,
  task: activity,
});

const checkoutAgents = (now: number): CrewAgent[] => [
  {
    ...gemini,
    id: "research",
    name: "调研",
    status: "active",
    task: "从失败订单中找出清空购物车的时机。",
    activity: "比对失败订单",
    context: 0.82,
    started: now - 128000,
    cost: 0.34,
    tools: [
      { name: "日志检索", logo: <FileSearch /> },
      { name: "订单库", logo: <Database /> },
    ],
    last: { from: "负责人", text: "排查空订单" },
    children: [assistant("logs", "日志检索", "找到 12 条异常请求", 0.27, "done", <FileSearch />)],
  },
  {
    ...gpt,
    id: "dev",
    name: "研发",
    status: "active",
    task: "提交订单前重新检查购物车，拦截空订单。",
    activity: "修改结算接口",
    context: 0.54,
    started: now - 95000,
    cost: 0.41,
    tools: [
      { name: "代码编辑器", logo: <Braces /> },
      { name: "终端", logo: <Terminal /> },
      { name: "版本管理", logo: <GitBranch /> },
    ],
    last: { from: "负责人", text: "拦截空订单" },
    children: [
      assistant("lint", "静态检查", "类型检查通过", 0.19, "done", <Braces />),
      assistant("test", "单元测试", "运行结算用例", 0.32, "active", <FlaskConical />),
    ],
  },
];
const reviewer = (now: number): CrewAgent => ({
  ...opus,
  id: "review",
  name: "评审",
  status: "active",
  task: "确认修复不会影响正常付款。",
  activity: "核对付款流程",
  context: 0.36,
  started: now - 58000,
  cost: 0.22,
  tools: [
    { name: "变更对比", logo: <GitPullRequest /> },
    { name: "浏览器", logo: <MonitorPlay /> },
  ],
  last: { from: "研发", text: "请核对补丁" },
  children: [assistant("browser", "浏览器回放", "等待预览地址", 0.12, "idle", <MonitorPlay />)],
});
const checkout = (now: number): Run => ({
  id: "checkout",
  name: "修复结算异常",
  root: {
    ...opus,
    id: "lead",
    name: "负责人",
    status: "active",
    task: "修复购物车清空后仍能提交订单的问题。",
    activity: "分配空购物车修复任务",
    context: 0.46,
    started: now - 156_000,
    cost: 0.82,
    tools: [
      { name: "任务清单", logo: <ListChecks /> },
      { name: "代码仓库", logo: <GitBranch /> },
      { name: "合并请求", logo: <GitPullRequest /> },
    ],
    last: { from: "调研", text: "已复现重复提交" },
    children: [...checkoutAgents(now), reviewer(now)],
  },
});
const migration = (now: number): Run => ({
  id: "migration",
  name: "迁移订单数据",
  root: {
    ...opus,
    id: "migration-lead",
    name: "迁移负责人",
    status: "active",
    activity: "核对迁移清单",
    task: "分批迁移历史订单，核对新旧数据。",
    context: 0.61,
    started: now - 240_000,
    cost: 0.73,
    children: [
      {
        ...gpt,
        id: "import",
        name: "数据导入",
        status: "waiting",
        activity: "等待批准写入订单库",
        task: "将首批 500 条订单写入新库。",
        context: 0.48,
        tools: [{ name: "订单库", logo: <Database /> }],
        last: { from: "迁移负责人", text: "先导入首批订单" },
      },
      {
        ...gemini,
        id: "check",
        name: "账单校验",
        status: "failed",
        activity: "读取账单超时",
        task: "读取历史账单，计算每批订单的金额合计。",
        context: 0.96,
        tools: [{ name: "账单查询", logo: <FileSearch /> }],
        last: { from: "迁移负责人", text: "核对金额合计" },
      },
    ],
  },
});
const release = (now: number): Run => ({
  id: "release",
  name: "整理发布说明",
  root: {
    ...gemini,
    id: "editor",
    name: "主编",
    status: "done",
    activity: "已发布本周更新",
    task: "按用户影响整理本周上线的变更。",
    context: 0.69,
    started: now - 420_000,
    ended: now - 180_000,
    cost: 0.58,
    last: { from: "校对", text: "链接全部有效" },
    children: [assistant("proofreader", "校对", "已核验 7 个链接", 0.29, "done", <ListChecks />)],
  },
});
const createRuns = (now: number): Run[] => [checkout(now), migration(now), release(now)];

const steps = [
  { from: "research", to: "dev", label: "复现步骤", activity: "补充空值判断" },
  { from: "dev", to: "test", label: "最新补丁", activity: "验证重复提交" },
  { from: "test", to: "review", label: "测试报告", activity: "检查回归结果" },
  { from: "review", to: "lead", label: "评审意见", activity: "整理待验证场景" },
  { from: "lead", to: "research", label: "下一批订单", activity: "排查并发请求" },
] as const;

const members = (agent: CrewAgent): CrewAgent[] => [
  agent,
  ...(agent.children?.flatMap(members) ?? []),
];

function update(agent: CrewAgent, id: string, patch: Partial<CrewAgent>): CrewAgent {
  if (agent.id === id) return { ...agent, ...patch };
  if (!agent.children) return agent;
  const children = agent.children.map((child) => update(child, id, patch));
  return children.some((child, i) => child !== agent.children?.[i])
    ? { ...agent, children }
    : agent;
}

function advance(run: Run, step: number): Run {
  const { from, to, label, activity } = steps[step % steps.length]!;
  const agents = members(run.root);
  const sender = agents.find((agent) => agent.id === from)!;
  const receiver = agents.find((agent) => agent.id === to)!;
  // 交接双方都在工作时才推进，不用预设快照覆盖用户操作。
  if (sender.status !== "active" || receiver.status !== "active") return run;
  const context = receiver.context ?? 0;
  return {
    ...run,
    root: update(run.root, to, {
      activity,
      context: context >= 0.96 ? 0.25 : context + 0.03,
      last: { from: sender.name, text: label },
    }),
    handoffs: [{ id: `checkout-${step}`, from, to, label }],
  };
}

const actions = {
  pause: { status: "paused", activity: "已暂停" },
  resume: { status: "active", activity: "已恢复工作" },
  stop: { status: "done", activity: "已停止" },
  approve: { status: "active", activity: "已批准，正在导入订单" },
  decline: { status: "idle", activity: "已拒绝写入订单库" },
  retry: { status: "active", activity: "正在重新读取账单" },
} satisfies Record<Exclude<CrewAction, "message">, Partial<CrewAgent>>;

const useRuns = (project: string) => {
  const [runs, setRuns] = useState(() => createRuns(Date.now()));
  const step = useRef(0);
  useEffect(() => {
    if (project !== "checkout") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const sync = () => {
      window.clearInterval(timer);
      if (media.matches) return;
      timer = window.setInterval(() => {
        const next = step.current++;
        setRuns((all) => all.map((run) => (run.id === project ? advance(run, next) : run)));
      }, 3200);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      window.clearInterval(timer);
      media.removeEventListener("change", sync);
    };
  }, [project]);
  return [runs, setRuns] as const;
};

export const AgentCrewBasic = () => {
  const [project, setProject] = useState("checkout");
  const [runs, setRuns] = useRuns(project);
  const current = runs.find((run) => run.id === project)!;

  const steer = (agent: CrewAgent, action: CrewAction, message?: string) => {
    let patch: Partial<CrewAgent>;
    if (action === "message") {
      if (!message) return;
      // 后续交接会刷新 last，手动指令仍保留在详情的任务说明中。
      patch = { task: message, last: { from: "你", text: message } };
    } else {
      const next = actions[action];
      patch = {
        ...next,
        started: agent.started ?? Date.now(),
        ended: next.status === "active" ? undefined : Date.now(),
      };
    }
    setRuns((all) =>
      all.map((run) =>
        run.id === project ? { ...run, root: update(run.root, agent.id, patch) } : run,
      ),
    );
  };

  const projects = runs.map(({ id, name, root }) => {
    const agents = members(root);
    const working = agents.filter((agent) => agent.status === "active").length;
    const needsYou = agents.filter(
      ({ status }) => status === "waiting" || status === "failed",
    ).length;
    return { id, name, working, needsYou };
  });

  return (
    <AgentCrew
      className="w-full min-w-0 max-w-[760px]"
      projects={projects}
      project={project}
      onProjectChange={setProject}
      root={current.root}
      handoffs={current.handoffs}
      onSteer={steer}
    />
  );
};
