import type { ComponentDoc } from "./registry.types";

export const PLATFORM_SIDEBAR_DOC: ComponentDoc = {
  slug: "platform-sidebar",
  name: "Platform Sidebar",
  description:
    "AI 平台侧边导航栏区块：顶部集成工作区切换、未读通知红点与搜索折叠工具栏，内置带滑动白底胶囊的「主页 / 智能问答」双视图切换器、主业务计数导航、渐变方块与部署状态指示的多环境列表、月度 GPU 算力环形进度卡及底部账户栏。",
  category: "blocks",
  registryName: "platform-sidebar",
  createdAt: "2026-12-24",
  usage: `import { PlatformSidebar, type PlatformSidebarData } from "@/components/ui/platform-sidebar";

export function Example({ data }: { data: PlatformSidebarData }) {
  return (
    <div className="h-[680px]">
      <PlatformSidebar
        data={data}
        defaultCurrent="env-prod"
        defaultMode="home"
        onSearch={() => console.log("search")}
        onSelect={(id, meta) => console.log(id, meta.label)}
      />
    </div>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean AI 平台双栏窗口（默认）",
      description:
        "左侧 272px 平台导航栏搭配右侧联动预览画布：支持「主页 / 智能问答」滑动胶囊切换、主业务计数导航、渐变环境方块与部署状态、GPU 环形进度卡及 56px 窄轨折叠。",
      file: "platform-sidebar/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边界层次与高负载算力告警",
      description:
        "展示 Classic 边框投影、GPU 算力使用率超过 90% 时进度环切换为粉色提示以及环境部署异常状态。",
      file: "platform-sidebar/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空导航提示与带重试回调的错误视图。",
      file: "platform-sidebar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部集群数据映射与受控折叠",
      description:
        "通过 adapter 将外部控制面集群数据结构映射为 PlatformSidebarData，并支持外部受控切换折叠窄轨。",
      file: "platform-sidebar/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "PlatformSidebarData | TSource",
      defaultValue: "—",
      description: "平台导航结构化数据与外部适配函数，也支持通过顶层散列属性覆写。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格：clean 为 0.5px 内嵌细描边，classic 为显式边框与层次阴影。",
    },
    {
      name: "modes / mode / defaultMode / onModeChange",
      type: "PlatformModeOption[] / string / (id) => void",
      defaultValue: "首个模式",
      description:
        "顶部双视图切换器（仅在传入 2 项且未折叠时渲染），支持滑动白底胶囊与方向键切换。",
    },
    {
      name: "current / defaultCurrent / onSelect",
      type: "string / (id, meta) => void",
      defaultValue: "首个运行环境",
      description: "主导航、运行环境与底部文档/支持链接共享单一激活项 ID 与选中回调。",
    },
    {
      name: "spaces",
      type: "PlatformSpacesGroup",
      defaultValue: "—",
      description:
        "渐变方块运行环境列表，支持 5 组预设渐变、live/deploying/failed 部署状态及折叠角标。",
    },
    {
      name: "usage",
      type: "PlatformGpuUsage",
      defaultValue: "—",
      description:
        "月度 GPU 算力环形进度卡（value 范围 0~1，>=0.9 切换粉色告警，折叠态收敛为迷你环）。",
    },
    {
      name: "collapsed / defaultCollapsed / onCollapsedChange",
      type: "boolean / (collapsed) => void",
      defaultValue: "false",
      description: "受控或非受控 56px 窄轨折叠状态。",
    },
  ],
  accessibility: [
    '外层 <aside>、主导航 <nav> 与运行环境 <section> 均结合 useId() 保持多实例唯一地标名称；共享激活项标注 aria-current="page"。',
    "顶部双视图切换器采用 role='tablist' 与 role='tab'，支持 ArrowLeft / ArrowRight 键盘切换并完整遵循 prefers-reduced-motion。",
    "通知按钮动态播报未读数量，环境行聚合运行状态与版本号作为完整可读名称。",
  ],
};
