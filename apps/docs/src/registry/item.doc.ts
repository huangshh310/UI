/**
 * Item 的文档数据：示例清单、API 表格、可访问性说明。
 */
import ItemBasicDemo from "@/demos/item/basic";
import ItemGroupDemo from "@/demos/item/group";
import ItemLinkRowDemo from "@/demos/item/link-row";
import type { ComponentDoc } from "./registry.types";

export const ITEM_DOC: ComponentDoc = {
  slug: "item",
  name: "Item",
  description:
    "列表行组合基元：媒体、标题/描述内容与操作区三段式布局，支持描边与哑色表面、紧凑尺寸、整行头尾扩展与行分组分隔。",
  category: "display",
  registryName: "item",
  dependencies: ["class-variance-authority", "@base-ui/react"],
  usage: `import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { FileText } from "lucide-react";

export function Demo() {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <FileText />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>设计规范 v3.fig</ItemTitle>
      </ItemContent>
    </Item>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "图标媒体、标题描述与操作按钮的三段式描边行。",
      file: "item/basic.tsx",
      Demo: ItemBasicDemo,
    },
    {
      slug: "group",
      name: "行分组",
      description:
        "ItemGroup 承载紧凑行集合与行间分隔；真实列表场景用 role=list/listitem 显式声明语义。",
      file: "item/group.tsx",
      Demo: ItemGroupDemo,
    },
    {
      slug: "link-row",
      name: "可点击行",
      description: "render 组合把整行渲染为链接，ItemFooter 以 basis-full 折到独立整行。",
      file: "item/link-row.tsx",
      Demo: ItemLinkRowDemo,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "outline" | "muted"',
      defaultValue: '"default"',
      description: "表面形态：透明 / 描边 / 哑色底",
    },
    {
      name: "size",
      type: '"default" | "sm"',
      defaultValue: '"default"',
      description: "内边距与间距规格",
    },
    {
      name: "render",
      type: "ReactElement",
      defaultValue: "—",
      description: "base-ui render 组合，把行渲染为链接或按钮",
    },
  ],
  accessibility: [
    "行本身无交互语义：可点击行用 render 组合渲染为 a/button，可访问名称与焦点行为由该元素承担。",
    "Item 与 ItemGroup 语义中性：作为列表使用时由消费方在组上声明 role=list、行上声明 role=listitem 并对行分隔线加 aria-hidden；独立行不需要任何角色。",
    "ItemDescription 截断两行；完整内容过长时应提供详情入口而不是依赖截断文本。",
  ],
};
