import type { ComponentDoc } from "./registry.types";

export const JUDGE_BRACKET_DOC: ComponentDoc = {
  slug: "judge-bracket",
  name: "Judge Bracket",
  category: "ai",
  registryName: "judge-bracket",
  createdAt: "2026-12-17",
  description:
    "用淘汰赛展示评审如何从多个候选方案中选出最佳输出。候选方案、裁决与评审进度经 data（可配合 adapter）提供，支持加载 / 空 / 错误状态、受控查看场次、文案与得分格式覆盖，以及采用获胜方案的回调。",
  usage: `import { JudgeBracket, type JudgeBracketData } from "@/components/ui/judge-bracket";

// 评测服务返回的原始结构，字段命名由你的后端决定
interface EvalResponse {
  runs: { id: string; model: string; answer: string }[];
  results: { slot: string; winner: string; why: string }[];
  current?: string;
}

const toBracket = (res: EvalResponse): JudgeBracketData => ({
  contenders: res.runs.map((run) => ({ id: run.id, name: run.model, output: run.answer })),
  verdicts: Object.fromEntries(
    res.results.map((r) => [r.slot, { winner: r.winner, reason: r.why }]),
  ),
  judging: res.current,
});

export function EvalBracket({ response, isLoading, error, refetch, adopt }: {
  response?: EvalResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  adopt: (runId: string) => void;
}) {
  return (
    <JudgeBracket
      title="模型评审"
      judge="审查员"
      data={response}
      adapter={toBracket}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onPick={(winner) => adopt(winner.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "八个修复方案逐轮晋级",
      description:
        "自动演示七场评审。点击任意场次固定查看双方输出，再次点击恢复跟随。决赛结束后可采用获胜方案并重新演示。",
      file: "judge-bracket/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动对阵区域的加载骨架、空态与带重试的错误态；标题与任务保持可见。",
      file: "judge-bracket/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入评测服务结构",
      description:
        "data 直接传入评测服务原始响应，adapter 转换为 JudgeBracketData；同时演示 formatScore 与英文 labels。",
      file: "judge-bracket/adapter.tsx",
      directory: false,
    },
    {
      slug: "live",
      name: "逐条接收流式裁决",
      description:
        "每次接收一条结果，更新 data.verdicts 并把 data.judging 指向下一场；selectedMatch 受控记录固定查看的场次。",
      file: "judge-bracket/live.tsx",
      directory: false,
    },
    {
      slug: "read-only",
      name: "只读复盘",
      description:
        "查看十六个候选文案的完整晋级路径。省略 onPick 即可隐藏采用按钮，仍可查看每一场的裁决。",
      file: "judge-bracket/read-only.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "JudgeBracketData | TSource",
      defaultValue: "—",
      description:
        "contenders（2、4、8 或 16 份方案，首轮相邻配对）、verdicts（以「轮次:场次」为键的裁决）与 judging（正在评审的场次键）；无候选时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => JudgeBracketData",
      defaultValue: "—",
      description: "把自有接口数据转换为 JudgeBracketData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有候选为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<JudgeBracketLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖轮次名、进度、评审状态、采用按钮、读屏文案与状态文案。",
    },
    {
      name: "Contender",
      type: "{ id: string; name: string; icon?: ReactNode; meta?: ReactNode; output?: ReactNode }",
      defaultValue: "类型",
      description:
        "id 须唯一。name 概括方案差异，icon 用于识别来源，meta 展示耗时或测试结果，output 为完整输出。",
    },
    {
      name: "JudgeVerdict",
      type: "{ winner: string; reason?: ReactNode; scores?: readonly [number, number] }",
      defaultValue: "类型",
      description:
        "winner 必须是本场某一方的 id，双方都确定后才接受该场裁决。reason 解释胜因，scores 按上、下席位排列。",
    },
    {
      name: "judge",
      type: "string",
      defaultValue: "—",
      description: "评审者名称，在对决详情中展示。",
    },
    { name: "task", type: "string", defaultValue: "—", description: "显示在标题旁的共同任务。" },
    { name: "title", type: "string", defaultValue: "labels.title", description: "顶部标题。" },
    {
      name: "selectedMatch",
      type: "string | null",
      defaultValue: "—",
      description: "受控的固定查看场次键；null 表示跟随当前评审。",
    },
    {
      name: "defaultSelectedMatch",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始固定查看场次键。",
    },
    {
      name: "formatScore",
      type: "(score: number) => string",
      defaultValue: "保留一位小数",
      description: "覆盖席位与详情中的得分格式。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description:
        "合并到根容器，支持 div 原生属性。可通过 CSS 变量 --ui-jbc-path 和 --ui-jbc-dim 调整冠军连线颜色与未选中场次的不透明度。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onSelectedMatchChange",
      type: "(key: string | null) => void",
      defaultValue: "—",
      description: "固定或取消固定查看场次时回传场次键。",
    },
    {
      name: "onPick",
      type: "(winner: Contender) => void",
      defaultValue: "—",
      description: "提供后，决赛详情显示采用按钮，点击时回传原始获胜方案；未提供时不渲染。",
    },
  ],
  accessibility: [
    "加载态标记 aria-busy，错误态以 role=alert 播报并可重试；标题与任务在各状态下保持可见。",
    "Tab 依轮次访问场次和采用按钮。双方都未确定的场次不可操作。按钮会读出轮次、双方名称、评审状态和胜者。",
    "上下方向键在同轮移动，向右进入下一轮对应场次，向左回到首个来源。Enter 或空格固定或取消查看，Esc 恢复跟随评审。",
    "进度与对决详情通过礼貌级实时区域播报。得分、对勾、虚线和决赛奖杯共同区分结果。",
    "窄屏按轮次纵向排列，每行展示双方，输出上下堆叠。开启减少动态效果后直接显示裁决和获胜路径。",
  ],
};
