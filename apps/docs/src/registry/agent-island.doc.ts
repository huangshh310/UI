import type { ComponentDoc } from "./registry.types";

export const AGENT_ISLAND_DOC: ComponentDoc = {
  slug: "agent-island",
  name: "Agent Island",
  description:
    "动态形变智能体灵动岛：收起态为自适应宽度的实时步骤胶囊，点击后通过超调弹簧展开为三行步骤历史与暂停/停止控制面板。",
  category: "ai",
  registryName: "agent-island",
  createdAt: "2026-12-24",
  usage: `import { AgentIsland, type AgentIslandData } from "@/components/ui/agent-island";

export function Example({ data }: { data: AgentIslandData }) {
  return <AgentIsland data={data} onPauseChange={(paused) => console.log(paused)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时步骤推进与动态形变灵动岛（默认）",
      description:
        "实时循环演示「退出登录会话异常排查」6 步进展、读秒计时与进度圆弧；点击胶囊通过超调弹簧展开为三行步骤控制面板，并支持真实暂停冻结计时与停止后重启。",
      file: "agent-island/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 展开控制面板与完成态对比",
      description:
        "对比 Classic 显式边框风格下的默认展开控制面板（含暂停/继续与停止双胶囊）以及已完成态胶囊摘要。",
      file: "agent-island/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空数据提示与附带重试按钮的错误状态视图。",
      file: "agent-island/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部任务负载适配与受控开关",
      description:
        "使用 adapter 映射自有任务数据结构，并与受控 open、runStatus 联动实现外部按钮与内部控制按钮的双向同步。",
      file: "agent-island/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentIslandData | TSource",
      defaultValue: "—",
      description:
        "完整任务数据 { steps, agent?, runStatus?, progress?, elapsed?, summary? }；传入 adapter 可直接适配外部业务数据。",
    },
    {
      name: "steps / agent / runStatus",
      type: "readonly IslandStep[] / IslandAgent / IslandStatus",
      defaultValue: "—",
      description:
        "直传步骤数组、智能体信息与运行状态（idle | working | paused | done），优先级高于 data 对应字段。",
    },
    {
      name: "progress / elapsed / summary",
      type: "number / number / string",
      defaultValue: "—",
      description:
        "0..1 进度值（未传时 working 态显示旋转弧）、耗时秒数（格式化为 m:ss）以及 done 态优先展示的完成摘要。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控展开状态与状态变更回调；支持点击外部区域或按 Escape 自动收起。",
    },
    {
      name: "onPauseChange / onStop",
      type: "(paused: boolean) => void / () => void",
      defaultValue: "—",
      description:
        "在 working 或 paused 态展开面板底部渲染等宽暂停/继续与停止胶囊按钮并回调对应操作。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换发丝阴影悬浮表面（clean）或显式边框容器（classic）。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "加载骨架、空态提示与错误重试视图，支持自定义状态槽位覆盖。",
    },
    {
      name: "labels",
      type: "Partial<AgentIslandLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态词、按钮文字、空步骤提示及无障碍播报摘要。",
    },
  ],
  accessibility: [
    "收起态为单个语义化 <button aria-expanded='false'>，完整播报智能体名称、当前状态、步骤文案与耗时。",
    "展开态面板标记 role='group' 与 aria-label，顶部收起按钮为 aria-expanded='true'，打开时自动聚焦顶部按钮，按 Escape 或点击收起后将焦点归还胶囊按钮。",
    "步骤区固定 3 行高度并在空步骤或 idle 态使用 aria-hidden 占位行防止布局跳动；内置 aria-live='polite' 区域礼貌播报状态与步骤变化。",
    "所有微光扫过、像素错峰闪烁、旋转弧与弹簧形变均遵循 prefers-reduced-motion 系统偏好设置。",
  ],
};
