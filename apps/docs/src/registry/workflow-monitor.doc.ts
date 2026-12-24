import type { ComponentDoc } from "./registry.types";

export const WORKFLOW_MONITOR_DOC: ComponentDoc = {
  slug: "workflow-monitor",
  name: "Workflow Monitor",
  description:
    "智能体浏览器工作流监控区块：上半区内置实时浏览器操作视口、3×3 像素活跃标、虚拟操作光标与「接管控制 / 交还智能体」一键切换；下半区串联秒级页面访问时间轴、动作相位圆点、动态图例及点击即开的相位明细浮层卡片。",
  category: "blocks",
  registryName: "workflow-monitor",
  createdAt: "2026-12-24",
  usage: `import { WorkflowMonitor, type WorkflowMonitorData } from "@/components/ui/workflow-monitor";

export function Example({ data }: { data: WorkflowMonitorData }) {
  return <WorkflowMonitor data={data} onOpen={(id) => console.log("open", id)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 浏览器实时操作与秒级时间轴（默认）",
      description:
        "点击视口右下角「接管控制」可立即切入人工控制态并同步在时间轴标注「需你处理」与追加图例；点击任一页面轨道胶囊展开完整相位耗时明细。",
      file: "workflow-monitor/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框与默认人工接管态",
      description: "以 Classic 显式边框默认进入人工接管态并展开首条页面访问的相位明细浮层。",
      file: "workflow-monitor/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空运行提示与带重试回调的错误视图。",
      file: "workflow-monitor/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部沙盒会话映射与受控状态机",
      description:
        "通过 adapter 接入外部沙盒会话负载，并演示外部按钮受控切换「智能体执行中 / 人工接管 / 已完成」三种运行态。",
      file: "workflow-monitor/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "WorkflowMonitorData | TSource",
      defaultValue: "—",
      description:
        "包含浏览器视口配置 agent、页面访问列表 runs 与时间窗口 from/to/now 的数据源或外部适配函数。",
    },
    {
      name: "control / defaultControl / onControlChange",
      type: '"working" | "you" | "done" / (next) => void',
      defaultValue: '"working"',
      description:
        "受控或非受控控制权状态；在 working 与 you 之间切换时同步更新光标停靠与时间轴标记。",
    },
    {
      name: "selectedRunId / defaultSelectedRunId / onOpen",
      type: "string | null / (id) => void",
      defaultValue: "null",
      description: "受控或非受控展开相位明细浮层的页面运行 ID 及打开回调。",
    },
    {
      name: "onShift",
      type: "(dir: -1 | 1) => void",
      defaultValue: "—",
      description: "传入后在时间轴底栏右侧展示前后时间段切换按钮。",
    },
  ],
  accessibility: [
    "浏览器运行态徽章采用 role='status' 播报控制权变化；每条页面轨道为语义化 <button> 并标注起止时刻与 aria-expanded。",
    "相位明细浮层使用 role='dialog'，支持 Escape 键与关闭按钮快速收起；所有光标位移与旋转动效遵循 prefers-reduced-motion。",
  ],
};
