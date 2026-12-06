/**
 * 示例：NavigationMenu 的基本用法。
 */
import { NavigationMenu } from "@matt-ui/ui";

export const NavigationMenuBasic = () => (
  <NavigationMenu
    items={[
      { id: "home", label: "首页", href: "/", active: true },
      {
        id: "docs",
        label: "文档",
        links: [
          { id: "components", label: "组件", href: "/components", description: "浏览全部组件" },
          { id: "tokens", label: "令牌", href: "/tokens", description: "颜色、动效与层级" },
        ],
      },
    ]}
  />
);
