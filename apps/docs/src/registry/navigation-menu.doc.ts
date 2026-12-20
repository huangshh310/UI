/**
 * NavigationMenu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const NAVIGATION_MENU_DOC: ComponentDoc = {
  slug: "navigation-menu",
  name: "NavigationMenu",
  description:
    "站点级导航，支持普通链接、悬停/点击展开的链接分组、禁用项、受控展开分组与 onNavigate 跳转接管（适配 SPA 路由）。",
  category: "navigation",
  registryName: "navigation-menu",
  usage: `import { NavigationMenu } from "@/components/ui/navigation-menu";
import { useRouter } from "next/navigation";

export function SiteNav() {
  const router = useRouter();
  return (
    <NavigationMenu
      aria-label="站点导航"
      items={[
        { id: "home", label: "首页", href: "/" },
        {
          id: "docs",
          label: "文档",
          links: [{ id: "components", label: "组件", href: "/components" }],
        },
      ]}
      onNavigate={(item, event) => {
        if (!("href" in item) || !item.href) return;
        event.preventDefault();
        router.push(item.href);
      }}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "navigation-menu-basic",
      name: "基本用法",
      description: "普通链接、文档分组面板与禁用项；onNavigate 拦截默认跳转并记录当前页面。",
      file: "navigation-menu/basic.tsx",
    },
  ],
  api: [
    {
      name: "items",
      type: "NavigationMenuEntry[]",
      defaultValue: "必填",
      description: "导航配置；带 links 的项渲染为展开分组，否则渲染为链接。",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "排布方向。",
    },
    {
      name: "value",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开分组 id，null 表示全部收起。",
    },
    {
      name: "defaultValue",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始展开分组 id。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "—",
      description: "导航地标的可访问名称，页面有多个导航时用于区分。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点追加类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
    {
      name: "onValueChange",
      type: "(value: string | null) => void",
      defaultValue: "—",
      description: "展开分组变化时触发。",
    },
    {
      name: "onNavigate",
      type: "(item: NavigationMenuNavigateItem, event: MouseEvent<HTMLAnchorElement>) => void",
      defaultValue: "—",
      description: "点击任意导航链接时触发；调用 event.preventDefault() 接管跳转。禁用项不触发。",
    },
  ],
  accessibility: [
    "使用 navigation 地标，可经 aria-label 区分多个导航；分组触发器暴露 aria-expanded。",
    "当前页面链接带 data-active 高亮；禁用链接设置 aria-disabled 并移除 href，不可激活。",
    "href 仅放行相对地址与 http/https 协议，javascript: 等危险协议被拦截。",
  ],
};
