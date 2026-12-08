"use client";
/**
 * Item 基本用法：图标媒体、标题描述与操作按钮的三段式行。
 */
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@matt-ui/ui";
import { FileText } from "lucide-react";

export default function ItemBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Item variant="outline">
        <ItemMedia variant="icon">
          <FileText />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>设计规范 v3.fig</ItemTitle>
          <ItemDescription>昨天 14:32 更新 · 2.4 MB</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            下载
          </Button>
        </ItemActions>
      </Item>
    </div>
  );
}
