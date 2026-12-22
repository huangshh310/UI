"use client";

import { FEATURED_DEMO_LOADERS } from "@/demos/demo-loaders-featured.generated";

export const FeaturedDemoRenderer = ({ file }: { file: string }) => {
  const Demo = FEATURED_DEMO_LOADERS[file];
  if (!Demo) throw new Error(`首页精选示例 ${file} 不存在或缺少默认导出`);
  return <Demo />;
};
