/**
 * 命令面板可以跳转到的条目：由服务端页头生成并作为纯数据传入客户端，避免客户端打包全量 Demo。
 */
import { COMPONENTS } from "@/registry/registry";
import { matchesCommand, type CommandItem } from "./command-types";

export { matchesCommand, type CommandItem };

const PAGES: CommandItem[] = [
  { id: "page-home", label: "首页", group: "页面", href: "/", keywords: "首页 home" },
  {
    id: "page-components",
    label: "组件目录",
    group: "页面",
    href: "/components",
    keywords: "组件 目录 components",
  },
  {
    id: "page-docs",
    label: "快速开始",
    group: "页面",
    href: "/docs",
    keywords: "文档 快速开始 安装 docs",
  },
];

export const COMMAND_ITEMS: CommandItem[] = [
  ...COMPONENTS.map(({ slug, name, description }) => ({
    id: `component-${slug}`,
    label: name,
    group: "组件",
    href: `/components/${slug}`,
    keywords: `${name} ${description}`,
  })),
  ...PAGES,
];
