/**
 * Collapsible 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const COLLAPSIBLE_DOC: ComponentDoc = {
  slug: "collapsible",
  name: "Collapsible",
  description: "单个可展开内容区域，适合高级设置卡片、筛选抽屉区段、文件树与渐进披露。",
  category: "navigation",
  registryName: "collapsible",
  usage: `import { useState } from "react";
import { Collapsible } from "@/components/ui/collapsible";

export function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible trigger="高级选项" open={open} onOpenChange={setOpen}>
      内容
    </Collapsible>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "collapsible-basic",
      name: "基本用法",
      description: "点击触发器展开或收起补充内容。",
      file: "collapsible/basic.tsx",
    },
    {
      slug: "settings-card",
      name: "卡片式高级参数折叠",
      description: "将 Collapsible 嵌入 Card，头部组合图标与计数徽章呈现参数清单。",
      file: "collapsible/settings-card.tsx",
      directory: false,
    },
    {
      slug: "filter-section",
      name: "多段筛选器折叠面板",
      description: "组合多个 Collapsible 与 Checkbox，并在头部实时反馈已选数量。",
      file: "collapsible/filter-section.tsx",
      directory: false,
    },
    {
      slug: "file-tree",
      name: "源码目录折叠树",
      description: "以等宽字体和左侧层级引导线构建轻盈的文件目录展开结构。",
      file: "collapsible/file-tree.tsx",
      directory: false,
    },
    {
      slug: "controlled",
      name: "外部受控与禁用态",
      description: "通过 open / onOpenChange 从外部按钮同步控制，并对比 disabled 禁用状态。",
      file: "collapsible/controlled.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactNode",
      defaultValue: "—",
      description: "触发器内容。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "展开面板内容。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始展开状态。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用展开与收起交互。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名；style 等原生属性同样透传到根节点。",
    },
    {
      name: "triggerClassName",
      type: "string",
      defaultValue: "—",
      description: "定制触发器行样式。",
    },
    {
      name: "contentClassName",
      type: "string",
      defaultValue: "—",
      description: "定制展开面板容器样式。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开状态变化回调。",
    },
  ],
  accessibility: [
    "触发器使用原生按钮语义，面板状态由底层无障碍原语同步 aria-expanded 与 aria-controls。",
    "展开图标为装饰性 aria-hidden，禁用态通过原生 disabled 阻止交互。",
  ],
};
