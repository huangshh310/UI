"use client";

import { Accordion } from "@matt-ui/ui";
import { FolderTree, Layers } from "lucide-react";

const TOKEN_SUB_ITEMS = [
  {
    value: "colors",
    title: "语义色与表面配对",
    content: "所有前景与表面成对定义，浅色与深色下正文对比度均不低于 4.5:1。",
  },
  {
    value: "scales",
    title: "圆角、动效与层级刻度",
    content: "通过 --ui-radius-*、--ui-duration-* 与 --ui-z-* 统一管理非主题变量。",
  },
];

const KERNEL_SUB_ITEMS = [
  {
    value: "ssr",
    title: "Light DOM 完整 SSR 接管",
    content: "服务端直出完整语义 HTML，客户端升级后原地接管节点不丢焦点与输入值。",
  },
  {
    value: "frameworks",
    title: "多框架薄适配层",
    content: "Vue、Svelte、Solid 与 Angular 共享同一自定义元素内核，不重复实现状态机。",
  },
];

export default function AccordionNestedDemo() {
  return (
    <div className="w-full max-w-md">
      <Accordion
        variant="card"
        defaultValue={["tokens"]}
        items={[
          {
            value: "tokens",
            title: "设计 Token 体系",
            subtitle: "2 项子规范",
            icon: <Layers className="size-3.5" />,
            content: (
              <Accordion
                variant="default"
                indicator="plus"
                defaultValue={["colors"]}
                items={TOKEN_SUB_ITEMS}
              />
            ),
          },
          {
            value: "kernel",
            title: "跨框架共享内核",
            subtitle: "2 项子规范",
            icon: <FolderTree className="size-3.5" />,
            content: <Accordion variant="default" indicator="plus" items={KERNEL_SUB_ITEMS} />,
          },
        ]}
      />
    </div>
  );
}
