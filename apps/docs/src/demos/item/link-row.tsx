"use client";
/**
 * 可点击行：render 组合渲染为链接，头部/尾部整行扩展。
 */
import { Item, ItemContent, ItemDescription, ItemFooter, ItemMedia, ItemTitle } from "@matt-ui/ui";
import { ChevronRight, Package } from "lucide-react";

export default function ItemLinkRowDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Item
        variant="outline"
        // useRender 会把行内容合并进此链接;注释占位满足静态检查,运行时不渲染
        render={<a href="#item-link-demo">{/* merged by useRender */}</a>}
        className="transition-colors hover:bg-accent/50"
      >
        <ItemMedia variant="icon">
          <Package />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>@matt-ui/ui 0.9.2</ItemTitle>
          <ItemDescription>跨框架内核新增文件类型图标，修复表单还原行为。</ItemDescription>
        </ItemContent>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        <ItemFooter className="text-xs text-muted-foreground">
          <span>发布于 2 小时前</span>
          <span>+412 −38</span>
        </ItemFooter>
      </Item>
    </div>
  );
}
