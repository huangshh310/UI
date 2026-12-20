import type { ComponentDoc } from "./registry.types";

export const AGENT_SCREEN_DOC: ComponentDoc = {
  slug: "agent-screen",
  name: "AgentScreen",
  description:
    "智能体实时操作屏幕视口容器，集成虚拟浏览器地址顶栏、人工接管控制、虚拟光标叠加层、隔离沙盒连接态与步骤时间轴回放底栏。",
  category: "ai",
  registryName: "agent-screen",
  createdAt: "2026-11-24",
  usage: `import { AgentScreen } from "@/components/ui/agent-screen";

export function Example() {
  return (
    <AgentScreen
      defaultStatus="working"
      title="智能体电脑"
      url="https://ops.internal/inventory"
      allowTakeover
      onTakeoverChange={(takingOver) => console.info("takeover", takingOver)}
    >
      <div>实时沙盒画面</div>
    </AgentScreen>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "智能体沙盒电脑视口与时间轴回放",
      description:
        "支持步骤时间轴逐帧回溯、回到实况、虚拟光标动作指示、「接管控制 / 交还智能体」人机接管以及连接态切换。",
      file: "agent-screen/basic.tsx",
    },
  ],
  api: [
    {
      name: "status",
      type: '"working" | "loading" | "paused" | "takeover"',
      defaultValue: "—",
      description: "受控的当前视口运行状态。",
    },
    {
      name: "defaultStatus",
      type: '"working" | "loading" | "paused" | "takeover"',
      defaultValue: '"loading"',
      description: "非受控的初始视口运行状态。",
    },
    {
      name: "mode",
      type: '"browser" | "terminal" | "desktop"',
      defaultValue: '"browser"',
      description: "隔离沙盒环境类型，决定顶栏图标与连接态提示。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体屏幕"',
      description: "顶栏标题，同时作为 section 的可访问名称。",
    },
    {
      name: "url",
      type: "string",
      defaultValue: "—",
      description: "顶栏中央展示的地址栏 URL 或工作目录路径。",
    },
    {
      name: "loadingLabel",
      type: "string",
      defaultValue: "labels.loading",
      description: "连接中态的居中提示文案。",
    },
    {
      name: "activityLabel",
      type: "string",
      defaultValue: "—",
      description: "视口左下角的实况步骤说明胶囊。",
    },
    {
      name: "cursor",
      type: "AgentScreenCursor",
      defaultValue: "—",
      description: "虚拟光标百分比坐标、点击脉冲态与动作标签。",
    },
    {
      name: "steps",
      type: "readonly AgentScreenStep[]",
      defaultValue: "—",
      description: "底部步骤回放时间轴列表。",
    },
    {
      name: "currentStep",
      type: "number",
      defaultValue: "—",
      description: "受控的当前步骤索引（0-based）。",
    },
    {
      name: "defaultCurrentStep",
      type: "number",
      defaultValue: "steps.length - 1",
      description: "非受控的初始步骤索引（0-based）。",
    },
    {
      name: "aspectRatio",
      type: "string",
      defaultValue: '"16 / 10"',
      description: "视口宽高比 CSS 值。",
    },
    {
      name: "actions",
      type: "ReactNode",
      defaultValue: "—",
      description: "顶栏右侧的自定义扩展操作区域。",
    },
    {
      name: "allowTakeover",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示右上角「接管控制 / 交还智能体」按钮。",
    },
    {
      name: "labels",
      type: "Partial<AgentScreenLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部的标题、连接态、接管提示、时间轴与状态切换文案。",
    },
    {
      name: "onStatusChange",
      type: "(status: AgentScreenStatus) => void",
      defaultValue: "—",
      description: "提供时底栏显示状态切换器，状态变更时回调新状态。",
    },
    {
      name: "onTakeoverChange",
      type: "(takingOver: boolean) => void",
      defaultValue: "—",
      description: "点击接管控制或交还智能体时触发。",
    },
    {
      name: "onStepChange",
      type: "(index: number) => void",
      defaultValue: "—",
      description: "切换回放步骤或回到实况时回调目标步骤索引。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
  ],
  accessibility: [
    "使用语义化 <section aria-labelledby> 标识实时视口区域，加载态标记 aria-busy，接管控制与状态切换按钮均通过 aria-pressed 声明当前态。",
    '步骤时间轴按钮附带完整步骤 aria-label 与 aria-current="step" 标记，虚拟光标装饰层标记 aria-hidden，动效遵循 prefers-reduced-motion。',
  ],
};
