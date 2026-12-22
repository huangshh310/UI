"use client";

import { DEMO_LOADERS } from "@/demos/demo-loaders.generated";

export const DemoRenderer = ({ file }: { file: string }) => {
  const Demo = DEMO_LOADERS[file];
  if (!Demo) throw new Error(`示例 ${file} 不存在或缺少默认导出`);
  return <Demo />;
};
