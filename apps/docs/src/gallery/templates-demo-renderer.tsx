"use client";

import { TEMPLATES_HERO_DEMO_LOADERS } from "@/demos/demo-loaders-templates.generated";

export const TemplatesHeroDemoRenderer = ({ file }: { file: string }) => {
  const Demo = TEMPLATES_HERO_DEMO_LOADERS[file];
  if (!Demo) throw new Error(`模板目录主示例 ${file} 不存在或缺少默认导出`);
  return <Demo />;
};
