/**
 * 示例：IconTile 的基本用法——默认 outline 表面包裹一枚文件夹图标。
 */
"use client";

import { IconTile } from "@matt-ui/ui";
import { Folder } from "lucide-react";

export default function IconTileBasicDemo() {
  return (
    <IconTile>
      <Folder />
    </IconTile>
  );
}
