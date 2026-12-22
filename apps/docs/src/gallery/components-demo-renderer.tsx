"use client";

import { COMPONENTS_HERO_DEMO_LOADERS } from "@/demos/demo-loaders-components.generated";

export const ComponentsHeroDemoRenderer = ({ file }: { file: string }) => {
  const Demo = COMPONENTS_HERO_DEMO_LOADERS[file];
  if (!Demo) throw new Error(`组件目录主示例 ${file} 不存在或缺少默认导出`);
  return <Demo />;
};
