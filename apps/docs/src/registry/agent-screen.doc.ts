import AgentScreenBasicDemo from "@/demos/agent-screen/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_SCREEN_DOC: ComponentDoc = {
  slug: "agent-screen",
  name: "AgentScreen",
  description:
    "智能体实时操作屏幕视口容器，集成虚拟浏览器地址顶栏、人工接管控制、虚拟光标叠加层、隔离沙盒连接态与步骤时间轴回放底栏。",
  category: "ai",
  registryName: "agent-screen",
  dependencies: ["class-variance-authority", "lucide-react", "clsx", "tailwind-merge"],
  createdAt: "2026-11-24",
  usage: `import { AgentScreen } from "@/components/ui/agent-screen";

export function Example() {
  return (
    <AgentScreen
      status="working"
      title="智能体电脑"
      url="https://ops.internal/inventory"
      allowTakeover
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
      Demo: AgentScreenBasicDemo,
    },
  ],
  api: [
    {
      name: "status / mode",
      type: '"working" | "loading" | "paused" | "takeover" / "browser" | "terminal" | "desktop"',
      defaultValue: '"loading" / "browser"',
      description: "当前视口运行状态（含人工接管态）与隔离沙盒环境类型。",
    },
    {
      name: "title / url / loadingLabel / activityLabel",
      type: "string / string / string / string",
      defaultValue: '"智能体屏幕" / — / "正在连接智能体屏幕" / —',
      description: "顶栏标题、地址栏路径、连接握手提示文案与左下角实况步骤微标。",
    },
    {
      name: "cursor / allowTakeover / onTakeoverChange",
      type: "AgentScreenCursor / boolean / (takingOver: boolean) => void",
      defaultValue: "— / false / —",
      description: "虚拟光标坐标与动作胶囊叠加层、是否显示右上角人机接管按钮及切换回调。",
    },
    {
      name: "steps / currentStep / onStepChange",
      type: "AgentScreenStep[] / number / (index: number) => void",
      defaultValue: "— / — / —",
      description: "底部步骤回放时间轴数据、当前帧索引与回溯/回到实况回调。",
    },
    {
      name: "aspectRatio / actions / onStatusChange",
      type: "string / ReactNode / (status) => void",
      defaultValue: '"16 / 10" / — / —',
      description: "视口比例、顶栏右侧自定义扩展按钮与底栏状态切换回调。",
    },
  ],
  accessibility: [
    "使用语义化 <section aria-label> 标识实时视口区域，接管控制与状态切换按钮均通过 aria-pressed 声明当前态。",
    '步骤时间轴按钮附带完整中文步骤 aria-label 与 aria-current="step" 标记，虚拟光标装饰层标记 aria-hidden。',
  ],
};
