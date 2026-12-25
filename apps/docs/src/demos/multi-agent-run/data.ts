import type {
  MultiAgentIdentity,
  MultiAgentRunData,
  MultiAgentRunGroup,
  MultiAgentSubagentState,
} from "@matt-ui/motion";

export interface TimedSubagentSpec {
  id: string;
  agent: MultiAgentIdentity;
  task: string;
  startTick: number;
  doneTick: number;
  tokensK: number;
}

export interface TimedRunGroupSpec {
  id: string;
  title: string;
  lead: MultiAgentIdentity;
  result: string;
  appearTick: number;
  subagents: readonly TimedSubagentSpec[];
}

export const SPRING_LAUNCH_GOAL = "春季版本发布";

export const SPRING_LAUNCH_TIMELINE: readonly TimedRunGroupSpec[] = [
  {
    id: "pricing",
    title: "定价页改版",
    lead: { id: "lead-plan", name: "规划主控", mark: "prism", color: "var(--ui-palette-blue)" },
    result: "新版三档方案与对比表已同步至预发布环境",
    appearTick: 3,
    subagents: [
      {
        id: "p1",
        agent: { id: "sub-search-1", name: "检索专员", mark: "compass" },
        task: "汇总近两季套餐转化率与客户反馈",
        startTick: 4,
        doneTick: 9,
        tokensK: 2.3,
      },
      {
        id: "p2",
        agent: { id: "sub-fe-1", name: "前端专员", mark: "grid" },
        task: "重构年付切换开关与阶梯计价卡片",
        startTick: 5,
        doneTick: 13,
        tokensK: 3.1,
      },
      {
        id: "p3",
        agent: { id: "sub-qa-1", name: "核验专员", mark: "hex" },
        task: "校验移动端断点与对比度达标情况",
        startTick: 9,
        doneTick: 16,
        tokensK: 2.0,
      },
    ],
  },
  {
    id: "email",
    title: "发布通知邮件",
    lead: { id: "lead-copy", name: "文案主控", mark: "spark", color: "var(--ui-palette-purple)" },
    result: "中英文三版通知邮件已通过送达率检查",
    appearTick: 7,
    subagents: [
      {
        id: "e1",
        agent: { id: "sub-script-1", name: "脚本专员", mark: "layers" },
        task: "起草核心功能亮点与升级路径说明",
        startTick: 8,
        doneTick: 14,
        tokensK: 2.4,
      },
      {
        id: "e2",
        agent: { id: "sub-i18n-1", name: "翻译专员", mark: "orbit" },
        task: "完成双语版本校对与术语一致性核查",
        startTick: 11,
        doneTick: 18,
        tokensK: 2.2,
      },
      {
        id: "e3",
        agent: { id: "sub-qa-2", name: "核验专员", mark: "hex" },
        task: "抽检退订链接与主流客户端排版渲染",
        startTick: 14,
        doneTick: 21,
        tokensK: 1.9,
      },
    ],
  },
  {
    id: "video",
    title: "产品演示短片",
    lead: { id: "lead-vis", name: "视觉主控", mark: "orbit", color: "var(--ui-palette-teal)" },
    result: "90 秒横竖屏成片与字幕轨导出完成",
    appearTick: 12,
    subagents: [
      {
        id: "v1",
        agent: { id: "sub-script-2", name: "脚本专员", mark: "layers" },
        task: "拆解五个核心场景分镜与旁白节奏",
        startTick: 13,
        doneTick: 19,
        tokensK: 2.6,
      },
      {
        id: "v2",
        agent: { id: "sub-fe-2", name: "前端专员", mark: "grid" },
        task: "录制高帧率交互演示并裁剪等待帧",
        startTick: 15,
        doneTick: 24,
        tokensK: 2.9,
      },
      {
        id: "v3",
        agent: { id: "sub-edit-1", name: "剪辑专员", mark: "pulse" },
        task: "合成转场配乐与高对比度双语字幕",
        startTick: 19,
        doneTick: 29,
        tokensK: 3.4,
      },
      {
        id: "v4",
        agent: { id: "sub-qa-3", name: "核验专员", mark: "hex" },
        task: "复核导出码率与封面缩略图清晰度",
        startTick: 25,
        doneTick: 33,
        tokensK: 2.1,
      },
    ],
  },
  {
    id: "bugs",
    title: "缺陷清零巡检",
    lead: { id: "lead-qa", name: "巡检主控", mark: "hex", color: "var(--ui-palette-orange)" },
    result: "已修复 9 个阻塞缺陷，剩余 2 项待人工确认",
    appearTick: 18,
    subagents: [
      {
        id: "b1",
        agent: { id: "sub-log-1", name: "日志专员", mark: "pulse" },
        task: "复现发布清单中的高优先级异常",
        startTick: 19,
        doneTick: 26,
        tokensK: 2.7,
      },
      {
        id: "b2",
        agent: { id: "sub-fe-3", name: "前端专员", mark: "grid" },
        task: "修复结算页优惠码边界校验问题",
        startTick: 22,
        doneTick: 32,
        tokensK: 3.2,
      },
      {
        id: "b3",
        agent: { id: "sub-qa-4", name: "核验专员", mark: "prism" },
        task: "比对关键页面基线截图回归差异",
        startTick: 27,
        doneTick: 37,
        tokensK: 2.5,
      },
      {
        id: "b4",
        agent: { id: "sub-search-2", name: "检索专员", mark: "compass" },
        task: "检索近 24 小时网关错误日志峰值",
        startTick: 30,
        doneTick: 40,
        tokensK: 2.3,
      },
    ],
  },
  {
    id: "social",
    title: "社媒发布排期",
    lead: { id: "lead-ops", name: "运营主控", mark: "compass", color: "var(--ui-palette-green)" },
    result: "发布周 12 条多渠道动态已全部排期就绪",
    appearTick: 26,
    subagents: [
      {
        id: "o1",
        agent: { id: "sub-search-3", name: "检索专员", mark: "compass" },
        task: "测算各技术社区互动高峰发布窗口",
        startTick: 27,
        doneTick: 36,
        tokensK: 2.4,
      },
      {
        id: "o2",
        agent: { id: "sub-script-3", name: "脚本专员", mark: "layers" },
        task: "撰写长图文与短帖多版本发布文案",
        startTick: 31,
        doneTick: 42,
        tokensK: 3.1,
      },
      {
        id: "o3",
        agent: { id: "sub-edit-2", name: "剪辑专员", mark: "spark" },
        task: "生成适配各平台比例的功能预览图",
        startTick: 35,
        doneTick: 46,
        tokensK: 3.4,
      },
    ],
  },
];

export const SPRING_LAUNCH_FINAL_TICK = 46;

function resolveSpecState(
  spec: TimedSubagentSpec,
  tick: number,
  stopped: boolean,
): MultiAgentSubagentState {
  if (tick >= spec.doneTick) return "done";
  if (stopped) return "stopped";
  return tick >= spec.startTick ? "working" : "queued";
}

export function buildSpringLaunchSnapshot(tick: number, stopped: boolean): MultiAgentRunData {
  const runs: MultiAgentRunGroup[] = [];
  let finished = 0;
  let tokensK = 0;

  for (const group of SPRING_LAUNCH_TIMELINE) {
    if (tick < group.appearTick) continue;
    const subagents = group.subagents.map((sub) => {
      const state = resolveSpecState(sub, tick, stopped);
      if (state === "done") {
        finished += 1;
        tokensK += sub.tokensK;
      } else if (state === "working") {
        const span = Math.max(1, sub.doneTick - sub.startTick);
        const ratio = Math.min(0.95, Math.max(0.15, (tick - sub.startTick) / span));
        tokensK += sub.tokensK * ratio;
      }
      return { id: sub.id, agent: sub.agent, task: sub.task, state };
    });
    runs.push({
      id: group.id,
      title: group.title,
      lead: group.lead,
      result: group.result,
      subagents,
    });
  }

  const allDone = !stopped && tick >= SPRING_LAUNCH_FINAL_TICK;
  const elapsedSec = Math.min(13.1, Number(((tick / SPRING_LAUNCH_FINAL_TICK) * 13.1).toFixed(1)));
  return {
    goal: SPRING_LAUNCH_GOAL,
    runs,
    state: stopped ? "stopped" : allDone ? "done" : "running",
    elapsed: `${elapsedSec.toFixed(1)}s`,
    stats: [
      { id: "finished", label: "已完成", value: `${finished}/17`, icon: "check" },
      { id: "tokens", label: "用量", value: `${tokensK.toFixed(1)}k`, icon: "tokens" },
    ],
  };
}

export const SPRING_LAUNCH_DONE_SAMPLE: MultiAgentRunData = buildSpringLaunchSnapshot(
  SPRING_LAUNCH_FINAL_TICK,
  false,
);

export const SPRING_LAUNCH_STOPPED_SAMPLE: MultiAgentRunData = buildSpringLaunchSnapshot(24, true);
