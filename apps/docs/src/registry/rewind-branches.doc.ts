import { RewindBranchesBasic } from "@/demos/rewind-branches/basic";
import { RewindBranchesClassic } from "@/demos/rewind-branches/classic";
import { RewindBranchesParallel } from "@/demos/rewind-branches/parallel";
import type { ComponentDoc } from "./registry.types";

export const REWIND_BRANCHES_DOC: ComponentDoc = {
  slug: "rewind-branches",
  name: "Rewind Branches",
  category: "ai",
  registryName: "rewind-branches",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "以 Git 分叉图呈现 AI Agent 失败、回退到检查点并分叉重试的完整时间线，支持时间轴定位与倍速控制、点击任务或检查点展开诊断快照、从检查点触发重跑以及三段式上下文与丢弃统计。",
  usage: `import { RewindBranches } from "@/components/ui/rewind-branches";

export function Demo() {
  return (
    <RewindBranches
      title="计费表结构迁移"
      branches={[
        {
          id: "a1",
          name: "尝试 1",
          tasks: [{ id: "t1", label: "读取结构", start: 0, end: 8, tokens: 12000 }],
          checkpoints: [{ id: "cp1", at: 8, label: "结构已读取", filesChanged: 1 }],
          result: { ok: false, label: "校验失败" },
        },
      ]}
      onRewind={(branchId, checkpointId) => {
        console.log("从检查点重新分叉", branchId, checkpointId);
      }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "运行回放、内联诊断与回退控制",
      description:
        "支持拖动时间轴、切换 1x/2x/4x 倍速、按回退节点前后步进；点击任意任务块或检查点方块可展开失败原因与快照摘要，并触发从此检查点重新运行。",
      file: "rewind-branches/basic.tsx",
      Demo: RewindBranchesBasic,
    },
    {
      slug: "parallel",
      name: "同检查点多分支对比与生效路径过滤",
      description:
        "从同一检查点派生多条策略尝试时自动标注相对首条兄弟分支的耗时与 token 差值；点击“仅看生效路径”可折叠淘汰分支，悬停上下文行查看恢复/新增/丢弃明细。",
      file: "rewind-branches/parallel.tsx",
      Demo: RewindBranchesParallel,
    },
    {
      slug: "classic",
      name: "Classic · 静态终态",
      description:
        "采用外层浅灰托盘包裹泳道画布的经典层次与胶囊标签，默认停在终态，点击播放按钮可随时重播。",
      file: "rewind-branches/classic.tsx",
      Demo: RewindBranchesClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "title",
      type: "string",
      defaultValue: "必填",
      description: "顶栏展示的运行标题。",
    },
    {
      name: "branches",
      type: "readonly RewindBranch[]",
      defaultValue: "必填",
      description:
        "按执行顺序排列的分支列表；支持任务 detail/error、检查点 summary/reason/filesChanged 与单分支 costUsd。",
    },
    {
      name: "agentId / contextLimit",
      type: "string / number",
      defaultValue: '"agent" / 200000',
      description: "用于生成确定性 3×3 像素标识的代理 ID 与上下文窗口 token 上限。",
    },
    {
      name: "speed / speeds / autoPlay",
      type: "number / readonly number[] / boolean",
      defaultValue: "4 / [1, 2, 4] / true",
      description:
        "初始倍速、可切换倍速列表与是否自动播放；播完自动停在终态，支持时间轴拖拽定位与节点步进。",
    },
    {
      name: "showCost",
      type: "boolean",
      defaultValue: "true",
      description: "当分支包含 costUsd 时，在上下文窗口顶栏与悬停分解中展示费用统计。",
    },
    {
      name: "onRewind",
      type: "(branchId: string, checkpointId: string) => void",
      defaultValue: "undefined",
      description: "传入后在检查点详情面板提供“从此检查点重新运行”操作按钮。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择卡片叠加抽屉（clean）或外层托盘嵌套画布（classic）外观。",
    },
  ],
  accessibility: [
    "时间轴使用原生 range 滑块支持拖拽与方向键定位；尝试标题支持点击锁定血缘、↑/↓ 切换泳道与 Esc 解除锁定。",
    '任务块与检查点方块均为原生按钮并声明 aria-expanded；回退与结束通过 aria-live="polite" 礼貌播报。',
    "遵循 prefers-reduced-motion：减弱动态效果时关闭像素闪烁与时间轴动画并直接呈现终态。",
  ],
};
