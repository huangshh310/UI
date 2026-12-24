import type { ComponentDoc } from "./registry.types";

export const APP_DIRECTORY_DOC: ComponentDoc = {
  slug: "app-directory",
  name: "App Directory",
  description:
    "应用集成目录区块：包含左侧响应式分类导航与静态计数、全文搜索与连接状态单选筛选菜单、三列应用卡片网格、官方认证徽章、连接中/已连接/悬停断开四态按钮及「发现更多」引导卡片。",
  category: "blocks",
  registryName: "app-directory",
  createdAt: "2026-12-24",
  usage: `import { AppDirectory, type AppDirectoryData } from "@/components/ui/app-directory";

export function Example({ data }: { data: AppDirectoryData }) {
  return (
    <AppDirectory
      data={data}
      onConnectChange={(id, connected) => console.log(id, connected)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 应用集成目录（默认）",
      description:
        "左侧 13 项分类侧栏配右侧 3×3 精选应用网格与「发现更多」叠放图标引导卡，支持全文检索、连接状态单选筛选及四态连接/断开切换。",
      file: "app-directory/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 外层托盘与窗口栏风格",
      description:
        "以 Classic 浅灰托盘、窗口标题栏、40px 图标瓦片与虚线引导卡呈现多应用集成市场视图。",
      file: "app-directory/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空目录提示与带重试回调的错误视图。",
      file: "app-directory/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部插件注册表与受控连接",
      description:
        "通过 adapter 映射外部连接器目录接口，并使用 connectedIds 受控管理已安装应用列表。",
      file: "app-directory/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AppDirectoryData | TSource",
      defaultValue: "—",
      description: "应用目录数据（含分类列表与应用集合）及可选外部接口适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "外观风格：clean 为轻量通透卡片，classic 为外托盘、窗口栏与 40px 大瓦片。",
    },
    {
      name: "activeCategory / defaultCategory",
      type: "string",
      defaultValue: '"essentials"',
      description: "受控或非受控当前选中的分类 ID。",
    },
    {
      name: "searchQuery / defaultSearchQuery",
      type: "string",
      defaultValue: '""',
      description: "受控或非受控全文搜索关键词；有搜索词时跨全部分类过滤。",
    },
    {
      name: "statusFilter / defaultStatusFilter",
      type: '"all" | "connected" | "disconnected"',
      defaultValue: '"all"',
      description: "受控或非受控连接状态单选筛选。",
    },
    {
      name: "connectedIds / defaultConnectedIds",
      type: "readonly string[]",
      defaultValue: "取数据内 connected 项",
      description: "受控或非受控已连接应用 ID 集合。",
    },
    {
      name: "onConnectChange",
      type: "(appId: string, connected: boolean, app: AppDirectoryItem) => void",
      defaultValue: "—",
      description: "应用完成连接或断开连接后触发。",
    },
    {
      name: "connectDelayMs",
      type: "number",
      defaultValue: "320",
      description: "点击连接后的异步过渡时长（毫秒）；设为 0 时同步切换。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"应用集成目录"',
      description: "外层 <section> 地标无障碍名称，未传入时自动附加唯一实例标识。",
    },
  ],
  accessibility: [
    '外层 <section> 与左侧分类 <nav> 均结合 useId() 保持多实例页面地标唯一名称，激活分类标记 aria-current="true"。',
    '状态筛选菜单采用 role="menu" 与 role="menuitemradio"，支持 ArrowUp / ArrowDown / Home / End / Escape 键盘导航与外部点击关闭。',
    "所有连接/断开按钮携带明确应用名称的无障碍标签，外链执行 http/https 协议白名单校验，并完整遵循 prefers-reduced-motion。",
  ],
};
