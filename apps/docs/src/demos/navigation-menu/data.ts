/**
 * NavigationMenu 示例数据：站点导航配置。
 */
import type { NavigationMenuEntry } from "@matt-ui/ui";

export const SITE_NAVIGATION: NavigationMenuEntry[] = [
  { id: "home", label: "首页", href: "/" },
  {
    id: "docs",
    label: "文档",
    links: [
      { id: "components", label: "组件", href: "/components", description: "浏览全部组件" },
      { id: "tokens", label: "令牌", href: "/tokens", description: "颜色、动效与层级" },
      { id: "legacy", label: "旧版文档", href: "/legacy", description: "已下线", disabled: true },
    ],
  },
  { id: "changelog", label: "更新日志", href: "/changelog" },
];
