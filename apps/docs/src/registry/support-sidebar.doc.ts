import type { ComponentDoc } from "./registry.types";

export const SUPPORT_SIDEBAR_DOC: ComponentDoc = {
  slug: "support-sidebar",
  name: "Support Sidebar",
  description:
    "人机协同客服收件箱侧边栏区块：白底浮起圆角卡片结构，集成 272px/56px 窄轨折叠、收件箱与智能体草稿像素标队列、带 L 型连接线的一级可折叠视图树、品牌渠道磁贴、团队在线状态头像、首次响应 SLA 三段比例卡及底部客服人员卡。",
  category: "blocks",
  registryName: "support-sidebar",
  createdAt: "2026-12-24",
  usage: `import { SupportSidebar, type SupportSidebarData } from "@/components/ui/support-sidebar";

export function Example({ data }: { data: SupportSidebarData }) {
  return (
    <div className="h-[690px]">
      <SupportSidebar
        data={data}
        defaultCurrent="inbox"
        onSearch={() => console.log("search")}
      />
    </div>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 客服收件箱双栏窗口（默认）",
      description:
        "白底浮起侧边栏置于浅灰画布内：支持队列/视图树/渠道/成员统一选中、分组与子树独立折叠、团队在线态、首次响应 SLA 比例条及 56px 窄轨折叠。",
      file: "support-sidebar/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框表面",
      description: "以 Classic 显式边框展示智能体草稿队列选中态。",
      file: "support-sidebar/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空队列提示与带重试回调的错误视图。",
      file: "support-sidebar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部工单系统映射与受控折叠",
      description:
        "通过 adapter 将外部工单队列结构映射为 SupportSidebarData，并演示外部按钮受控切换展开与窄轨状态。",
      file: "support-sidebar/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "SupportSidebarData | TSource",
      defaultValue: "—",
      description: "客服侧边栏结构化数据与外部适配函数，支持顶层属性单独覆写。",
    },
    {
      name: "nav / groups",
      type: "SupportItem[] / SupportGroup[]",
      defaultValue: "[]",
      description:
        "顶部核心队列与下方可折叠分组，条目支持一级嵌套子树、渠道磁贴、团队在线状态与像素标。",
    },
    {
      name: "sla",
      type: "SupportSlaSummary",
      defaultValue: "—",
      description: "底部 SLA 达标/即将超时/已超时三段比例卡，非正数自动归零并在窄轨折叠态隐藏。",
    },
    {
      name: "current / defaultCurrent / onSelect",
      type: "string / (id, meta) => void",
      defaultValue: "首个队列",
      description: "全菜单共享的受控或非受控激活条目 ID 与选中回调。",
    },
    {
      name: "collapsed / defaultCollapsed / onCollapsedChange",
      type: "boolean / (collapsed) => void",
      defaultValue: "false",
      description: "受控或非受控 56px 图标窄轨折叠状态。",
    },
  ],
  accessibility: [
    '外层 <aside>、主队列 <nav> 与各分组 <section> 均附加 useId() 保持唯一地标名称；激活项标注 aria-current="page"。',
    "分组折叠与一级子树折叠均使用独立兄弟按钮配 aria-expanded 与 aria-controls，避免嵌套按钮。",
    "团队在线状态、未读红点与计数均聚合进按钮可读名称，所有动效遵循 prefers-reduced-motion。",
  ],
};
