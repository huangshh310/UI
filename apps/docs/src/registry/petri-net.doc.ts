import { PetriNetBasic } from "@/demos/petri-net/basic";
import { PetriNetClassic } from "@/demos/petri-net/classic";
import type { ComponentDoc } from "./registry.types";

export const PETRI_NET_DOC: ComponentDoc = {
  slug: "petri-net",
  name: "Petri Net",
  category: "ai",
  registryName: "petri-net",
  createdAt: "2026-12-18",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  description:
    "用 Petri 网展示并行任务。圆形库所中的令牌表示就绪的输入，步骤卡片显示还缺哪些条件。所有输入就绪后，步骤才能消耗令牌并将结果传给下游。",
  usage: `import { PetriNet, type PetriPlace, type PetriTransition } from "@/components/ui/petri-net";

const places: PetriPlace[] = [
  { id: "build", label: "构建完成", col: 0, row: 0, tokens: 1 },
  { id: "review", label: "审核通过", col: 0, row: 1, tokens: 1 },
  { id: "live", label: "已上线", col: 2, row: 0.5, kind: "end" },
];
const transitions: PetriTransition[] = [
  {
    id: "ship", label: "部署", col: 1, row: 0.5,
    inputs: ["build", "review"], outputs: ["live"],
    person: { name: "发布负责人" },
  },
];

export function Demo() {
  return <PetriNet name="发布审批" places={places} transitions={transitions} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行开发与发布",
      description:
        "接口、界面和文档同时开始。集成测试等待接口与界面就绪，发布还需文档审阅通过。暂停后打开步骤卡片，可检查各个输入的令牌。",
      file: "petri-net/basic.tsx",
      Demo: PetriNetBasic,
    },
    {
      slug: "classic",
      name: "人工审批",
      description:
        "打开「确认上线」并批准，观察两个输入令牌汇合，终点显示完成标记。点击「重置」可恢复初始状态。",
      file: "petri-net/classic.tsx",
      Demo: PetriNetClassic,
      directory: false,
    },
  ],
  api: [
    { name: "name", type: "string", defaultValue: "必填", description: "显示在标题栏的流程名称。" },
    {
      name: "places",
      type: "readonly PetriPlace[]",
      defaultValue: "必填",
      description:
        "每个库所提供 id、label、col、row。坐标支持小数，tokens 指定初始令牌数，kind 设为 end 时在收到令牌后显示完成标记。",
    },
    {
      name: "transitions",
      type: "readonly PetriTransition[]",
      defaultValue: "必填",
      description:
        "每个变迁提供 id、label、col、row，inputs 和 outputs 引用库所 ID。agent 可指定 id、name、color，人工步骤用 person 指定 name 和可选的 photo。",
    },
    {
      name: "run",
      type: "readonly (string | readonly string[])[]",
      defaultValue: "无",
      description:
        "按顺序自动触发变迁，同一子数组内的变迁并行执行。自动演示会模拟审批，需人工确认的流程请省略 run。",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "true",
      description: "自动执行结束后从初始令牌分布重新开始。",
    },
    {
      name: "pace",
      type: "number",
      defaultValue: "650",
      description: "令牌传入或传出一次所用的毫秒数，智能体处理阶段耗时为该值的两倍。",
    },
    {
      name: "onFire",
      type: "(transitionId: string) => void",
      defaultValue: "无",
      description: "变迁触发时收到对应的 ID。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择卡片和状态标签样式。",
    },
  ],
  accessibility: [
    "Tab 可依次访问播放控件和步骤。按 Enter 或空格打开详情，按 Esc 关闭并返回原步骤。",
    "每个步骤提供执行者和状态，库所标题包含令牌数，实时区域播报运行进度。",
    "网图随容器缩放，窄屏可在图内横向滚动。启用减少动态效果后保留状态变化。",
  ],
};
