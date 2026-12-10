import TraceAgentRunDemo from "@/demos/trace/agent-run";
import TraceCiPipelineDemo from "@/demos/trace/ci-pipeline";
import TraceSubagentsDemo from "@/demos/trace/subagents";
import type { ComponentDoc } from "./registry.types";

export const TRACE_DOC: ComponentDoc = {
  slug: "trace",
  name: "Trace",
  description:
    "可展开的步骤轨迹：数据驱动呈现智能体推理、工具调用或 CI 流水线各阶段的状态、详情与嵌套子步骤。",
  category: "ai",
  registryName: "trace",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import { Trace } from "@/components/ui/trace";

const nodes = [
  { id: "search", title: "搜索相关文件", status: "success" },
  {
    id: "test",
    title: "运行测试",
    status: "failed",
    detail: <pre>2 个用例未通过</pre>,
  },
];

export function Demo() {
  return <Trace nodes={nodes} defaultExpanded={["test"]} />;
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "agent-run",
      name: "智能体运行轨迹",
      description: "一次完整的修复流程：搜索、读取、测试失败默认展开 diff 与日志、修复步骤运行中。",
      file: "trace/agent-run.tsx",
      Demo: TraceAgentRunDemo,
    },
    {
      slug: "ci-pipeline",
      name: "CI 流水线",
      description:
        "四个流水线任务，失败项默认展开日志；行尾重试按钮演示失败 → 运行中 → 成功的状态迁移，点击不触发展开。",
      file: "trace/ci-pipeline.tsx",
      Demo: TraceCiPipelineDemo,
    },
    {
      slug: "subagents",
      name: "并行子代理",
      description: "父步骤嵌套三个并行子代理，受控展开状态配合缩进参考线呈现层级。",
      file: "trace/subagents.tsx",
      Demo: TraceSubagentsDemo,
    },
  ],
  api: [
    { name: "nodes", type: "TraceNode[]", defaultValue: "必填", description: "递归步骤节点数组" },
    {
      name: "expanded / defaultExpanded",
      type: "string[]",
      defaultValue: "—",
      description: "受控 / 非受控展开的节点 id 列表，节点级 defaultExpanded 布尔标记同样生效",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: string[]) => void",
      defaultValue: "—",
      description: "展开集合变化回调",
    },
    {
      name: "node.detail / node.children",
      type: "ReactNode / TraceNode[]",
      defaultValue: "—",
      description: "展开后的详情内容与嵌套子步骤；两者皆无的行不呈现展开交互",
    },
    {
      name: "node.actions",
      type: "ReactNode",
      defaultValue: "—",
      description: "行尾自定义操作区（如重试按钮），点击不触发展开",
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"步骤轨迹"',
      description: "根容器无障碍名称",
    },
  ],
  accessibility: [
    "可展开行使用原生 button 承载 aria-expanded 与 aria-controls，键盘 Enter / Space 均可切换。",
    "运行中、失败、排队等状态除颜色外均有文字徽章与差异化图标，色弱用户可分辨。",
    "运行中的旋转指示与 chevron 展开动画均遵循 prefers-reduced-motion 降级为静态。",
  ],
};
