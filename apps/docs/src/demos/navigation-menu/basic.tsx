"use client";

/**
 * 示例：NavigationMenu 的基本用法。onNavigate 拦截默认跳转，交给使用者的路由处理。
 */
import { NavigationMenu } from "@matt-ui/ui";
import { useState } from "react";
import { SITE_NAVIGATION } from "./data";

const NavigationMenuBasic = () => {
  const [current, setCurrent] = useState("home");
  const items = SITE_NAVIGATION.map((item) => ({
    ...item,
    active: item.id === current,
    links: item.links?.map((link) => ({ ...link, active: link.id === current })),
  }));

  return (
    <div className="flex flex-col items-start gap-3">
      <NavigationMenu
        aria-label="站点导航"
        items={items}
        onNavigate={(item, event) => {
          // 示例中不离开当前页面：阻止默认跳转，只记录选中项
          event.preventDefault();
          setCurrent(item.id);
        }}
      />
      <p className="m-0 text-xs text-muted-foreground">当前页面：{current}</p>
    </div>
  );
};

export default NavigationMenuBasic;
