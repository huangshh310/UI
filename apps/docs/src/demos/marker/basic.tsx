"use client";

import { Marker } from "@matt-ui/ui";

export default function MarkerBasicDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Marker>读取 src/billing 目录下的 14 个文件</Marker>
      <Marker variant="separator">规划阶段</Marker>
      <Marker variant="border">写入 3 个文件，累计变更 128 行</Marker>
    </div>
  );
}
