"use client";

import { BLOCKS_HERO_DEMO_LOADERS } from "@/demos/demo-loaders-blocks.generated";

export const BlocksHeroDemoRenderer = ({ file }: { file: string }) => {
  const Demo = BLOCKS_HERO_DEMO_LOADERS[file];
  if (!Demo) throw new Error(`区块目录主示例 ${file} 不存在或缺少默认导出`);
  return <Demo />;
};
