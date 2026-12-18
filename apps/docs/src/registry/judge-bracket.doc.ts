import { JudgeBracketBasic } from "@/demos/judge-bracket/basic";
import { JudgeBracketLive } from "@/demos/judge-bracket/live";
import { JudgeBracketReadOnly } from "@/demos/judge-bracket/read-only";
import type { ComponentDoc } from "./registry.types";

export const JUDGE_BRACKET_DOC: ComponentDoc = {
  slug: "judge-bracket",
  name: "Judge Bracket",
  category: "ai",
  registryName: "judge-bracket",
  createdAt: "2026-12-17",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "用淘汰赛展示评审如何从多个候选方案中选出最佳输出。逐轮跟随实时裁决，或打开任意场次对照双方的输出、得分和胜出理由。",
  usage: `import { JudgeBracket, type Contender } from "@/components/ui/judge-bracket";

const contenders: Contender[] = [
  { id: "a", name: "简短版", output: "导出完成。" },
  { id: "b", name: "明细版", output: "已将 24 条明细导出为 CSV。" },
];

export function Demo() {
  return (
    <JudgeBracket
      contenders={contenders}
      judge="内容编辑"
      task="选择导出提示"
      verdicts={{ "0:0": { winner: "b", scores: [7, 9.2], reason: "包含条数与格式。" } }}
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
      Demo: JudgeBracketBasic,
    },
    {
      slug: "live",
      name: "逐条接收流式裁决",
      description:
        "每次接收一条结果，更新 verdicts 并把 judging 指向下一场。没有分数时以对勾标记晋级，只有一方确定时也能提前查看其输出。",
      file: "judge-bracket/live.tsx",
      Demo: JudgeBracketLive,
      directory: false,
    },
    {
      slug: "read-only",
      name: "只读复盘",
      description:
        "查看十六个候选文案的完整晋级路径。省略 onPick 即可隐藏采用按钮，仍可查看每一场的裁决。",
      file: "judge-bracket/read-only.tsx",
      Demo: JudgeBracketReadOnly,
      directory: false,
    },
  ],
  api: [
    {
      name: "contenders",
      type: "readonly Contender[]",
      defaultValue: "必填",
      description: "按种子顺序传入 2、4、8 或 16 份方案，首轮相邻配对。",
    },
    {
      name: "Contender",
      type: "{ id: string; name: string; icon?: ReactNode; meta?: ReactNode; output?: ReactNode }",
      defaultValue: "类型",
      description:
        "id 须唯一。name 概括方案差异，icon 用于识别来源，meta 展示耗时或测试结果，output 为完整输出。",
    },
    {
      name: "verdicts",
      type: "Readonly<Record<string, JudgeVerdict>>",
      defaultValue: "无",
      description: "以从零开始的轮次和场次为键。0:2 表示首轮第三场，双方都确定后才接受该场裁决。",
    },
    {
      name: "JudgeVerdict",
      type: "{ winner: string; reason?: ReactNode; scores?: readonly [number, number] }",
      defaultValue: "类型",
      description:
        "winner 必须是本场某一方的 id。reason 解释胜因，scores 按上、下席位排列，窄屏对应左、右。",
    },
    {
      name: "judging",
      type: "string",
      defaultValue: "无",
      description: "正在评审的场次键，例如 1:0。当前双方名称闪动，详情随评审进度更新。",
    },
    {
      name: "judge",
      type: "string",
      defaultValue: "无",
      description: "评审者名称，在对决详情中展示。",
    },
    { name: "task", type: "string", defaultValue: "无", description: "显示在标题旁的共同任务。" },
    {
      name: "onPick",
      type: "(winner: Contender) => void",
      defaultValue: "无",
      description: "提供后，决赛详情显示采用按钮，点击时回传原始获胜方案。",
    },
    { name: "title", type: "string", defaultValue: '"评审"', description: "顶部标题。" },
    {
      name: "className / ref",
      type: "string / Ref<HTMLDivElement>",
      defaultValue: "无",
      description:
        "传递给根容器，支持 div 原生属性。可通过 CSS 变量 --ui-jbc-path 和 --ui-jbc-dim 调整冠军连线颜色与未选中场次的不透明度。",
    },
  ],
  accessibility: [
    "Tab 依轮次访问场次和采用按钮。双方都未确定的场次不可操作。按钮会读出轮次、双方名称、评审状态和胜者。",
    "上下方向键在同轮移动，向右进入下一轮对应场次，向左回到首个来源。Enter 或空格固定或取消查看，Esc 恢复跟随评审。",
    "进度与对决详情通过礼貌级实时区域播报。得分、对勾、虚线和决赛奖杯共同区分结果。",
    "窄屏按轮次纵向排列，每行展示双方，输出上下堆叠。开启减少动态效果后直接显示裁决和获胜路径。",
  ],
};
