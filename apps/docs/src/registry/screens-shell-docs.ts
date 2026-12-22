/**
 * 4 套应用外壳模板文档定义（App Shell Flat / Floating / Inset / Island）。
 */
import type { ApiProp, ComponentDoc } from "./registry.types";

const APP_SHELL_API: ApiProp[] = [
  {
    name: "data",
    type: "AppShellData | TSource",
    defaultValue: "—",
    description: "工作区、导航、项目、公告、命令与右侧工具数据。",
  },
  {
    name: "adapter",
    type: "(source: TSource) => AppShellData",
    defaultValue: "—",
    description: "将业务原始数据结构转换为 AppShellData。",
  },
  {
    name: "status",
    type: '"loading" | "empty" | "error" | "success"',
    defaultValue: "按 data 推导",
    description: "主工作区的数据状态。",
  },
  { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的信息。" },
  { name: "onRetry", type: "() => void", defaultValue: "—", description: "错误态重试按钮回调。" },
  { name: "loadingState", type: "ReactNode", defaultValue: "骨架", description: "自定义加载态。" },
  { name: "emptyState", type: "ReactNode", defaultValue: "空态", description: "自定义空态。" },
  { name: "errorState", type: "ReactNode", defaultValue: "错误态", description: "自定义错误态。" },
  {
    name: "labels",
    type: "Partial<AppShellLabels>",
    defaultValue: "中文默认文案",
    description: "覆盖组件内部生成文案与无障碍标签。",
  },
  {
    name: "header",
    type: "AppShellHeaderConfig | false",
    defaultValue: "flat 默认显示",
    description: "主区域顶部栏配置，传 false 隐藏。",
  },
  {
    name: "children",
    type: "ReactNode",
    defaultValue: "默认占位插槽",
    description: "主内容区页面内容。",
  },
  {
    name: "workspaceContent",
    type: "ReactNode",
    defaultValue: "—",
    description: "替换右侧工作区默认内容。",
  },
  {
    name: "showWorkspace",
    type: "boolean",
    defaultValue: "true",
    description: "是否启用右侧工作区面板。",
  },
  { name: "activeNav", type: "string", defaultValue: "—", description: "受控当前激活导航 ID。" },
  {
    name: "defaultActiveNav",
    type: "string",
    defaultValue: "首项 ID",
    description: "非受控初始导航 ID。",
  },
  {
    name: "sidebarCollapsed",
    type: "boolean",
    defaultValue: "—",
    description: "受控左侧栏折叠状态。",
  },
  {
    name: "defaultSidebarCollapsed",
    type: "boolean",
    defaultValue: "false",
    description: "非受控初始折叠状态。",
  },
  {
    name: "workspaceOpen",
    type: "boolean",
    defaultValue: "—",
    description: "受控右侧工作区展开状态。",
  },
  {
    name: "defaultWorkspaceOpen",
    type: "boolean",
    defaultValue: "true",
    description: "非受控初始展开状态。",
  },
  {
    name: "onNavChange",
    type: "(navId: string) => void",
    defaultValue: "—",
    description: "切换侧栏导航或项目时触发。",
  },
  {
    name: "onSidebarCollapsedChange",
    type: "(collapsed: boolean) => void",
    defaultValue: "—",
    description: "折叠或展开左侧栏时触发。",
  },
  {
    name: "onWorkspaceOpenChange",
    type: "(open: boolean) => void",
    defaultValue: "—",
    description: "关闭或重新打开右侧工作区时触发。",
  },
  {
    name: "onCommandSelect",
    type: "(commandId: string, query?: string) => void",
    defaultValue: "—",
    description: "在命令面板执行条目时触发。",
  },
  {
    name: "onToolSelect",
    type: "(toolId: string) => void",
    defaultValue: "—",
    description: "点击右侧工作区工具项时触发。",
  },
];

const SHELL_A11Y = [
  "侧栏、主内容区与右侧工作区通过 useId() 绑定唯一地标名称，避免同页多实例冲突。",
  "左右拖拽调宽手柄支持键盘方向键步进调整；所有滚动区域支持 tabIndex={0} 键盘聚焦与焦点环。",
  "推荐来源外链经协议白名单校验（仅允许 http/https 与站内相对路径），拦截脚本协议。",
];

const buildShellUsage = (slug: string, exportName: string): string =>
  `import { ${exportName}, type AppShellData } from "@/components/ui/${slug}";

interface RawSession {
  org: string;
  routes: { id: string; label: string }[];
}

const adaptSession = (raw: RawSession): AppShellData => ({
  workspace: { name: raw.org },
  navItems: raw.routes,
});

export function WorkspaceFrame({ session, isLoading, error, reload }: {
  session?: RawSession;
  isLoading: boolean;
  error?: string;
  reload: () => void;
}) {
  return (
    <${exportName}
      data={session}
      adapter={adaptSession}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={reload}
      onNavChange={(id) => console.log("navigate", id)}
      onCommandSelect={(cmd) => console.log("command", cmd)}
    >
      <div className="p-6">业务页面内容</div>
    </${exportName}>
  );
}`;

const makeShellDoc = (config: {
  slug: string;
  name: string;
  exportName: string;
  description: string;
}): ComponentDoc => ({
  slug: config.slug,
  name: config.name,
  description: config.description,
  category: "blocks",
  kind: "template",
  registryName: config.slug,
  createdAt: "2026-12-22",
  usage: buildShellUsage(config.slug, config.exportName),
  specimens: [
    {
      slug: "basic",
      name: `${config.name} 交互演示`,
      description: config.description,
      file: `${config.slug}/basic.tsx`,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空态与错误重试",
      description: "通过 status 切换工作区加载骨架、空态与带重试回调的错误态。",
      file: `${config.slug}/states.tsx`,
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 适配自有工作区数据结构",
      description: "通过 adapter 将业务接口原始对象转换为标准 AppShellData。",
      file: `${config.slug}/adapter.tsx`,
      directory: false,
    },
  ],
  api: APP_SHELL_API,
  accessibility: SHELL_A11Y,
});

export const SCREEN_SHELL_DOCS: ComponentDoc[] = [
  makeShellDoc({
    slug: "app-shell-flat",
    name: "App Shell Flat",
    exportName: "AppShellFlat",
    description:
      "单像素细线分隔的全铺三栏应用外壳：灰色侧栏、无外边距平铺滚动主区与右侧多标签工具面板，内置命令面板与双侧调宽。",
  }),
  makeShellDoc({
    slug: "app-shell-floating",
    name: "App Shell Floating",
    exportName: "AppShellFloating",
    description:
      "灰色画布配左右浮动白卡的三栏应用外壳：侧栏与右侧工作区均以圆角浮层卡片呈现，折叠导轨保持浮卡轮廓。",
  }),
  makeShellDoc({
    slug: "app-shell-inset",
    name: "App Shell Inset",
    exportName: "AppShellInset",
    description:
      "灰底内嵌白卡三栏应用外壳：侧边栏融入灰底画布，主内容与右侧工作区以 8px 内嵌圆角白卡呈现，适合绝大多数工作台页面。",
  }),
  makeShellDoc({
    slug: "app-shell-island",
    name: "App Shell Island",
    exportName: "AppShellIsland",
    description:
      "纯白平铺画布配双侧圆角灰底岛式面板的三栏应用外壳：左右岛式面板内嵌白底工具卡与推荐卡形成清晰表面对比。",
  }),
];
