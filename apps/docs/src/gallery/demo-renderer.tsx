"use client";

/**
 * 按 specimen.file 渲染示例：示例组件来自按需加载映射，每个示例是独立 chunk。
 * 未登记的文件直接抛错，让构建期静态生成失败，避免页面静默缺少示例。
 */
import { DEMO_LOADERS } from "@/demos/demo-loaders.generated";

export const DemoRenderer = ({ file }: { file: string }) => {
  const Demo = DEMO_LOADERS[file];
  if (!Demo) throw new Error(`示例 ${file} 不存在或缺少默认导出`);
  return <Demo />;
};
