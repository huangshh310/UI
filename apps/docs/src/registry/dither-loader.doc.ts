/**
 * DitherLoader 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DITHER_LOADER_DOC: ComponentDoc = {
  slug: "dither-loader",
  name: "DitherLoader",
  description:
    "Bayer 4×4 有序抖动的像素 spinner：头部实心、尾部碎裂消散成棋盘像素屑，16 帧构建期预渲染 + CSS steps() 硬切步进零 JS 定时器，role=status 加载语义，reduced-motion 降级为首帧定格呼吸明暗。",
  category: "ai",
  registryName: "dither-loader",
  usage: `import { DitherLoader } from "@/components/ui/dither-loader";

export function Demo() {
  return <DitherLoader size={20} tone="signal" aria-label="正在生成" />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "dither-loader-basic",
      name: "色调与尺寸阶梯",
      description:
        "三档色调（muted/foreground/signal）与四档尺寸并排：Bayer 抖动的碎裂尾部在不同密度下都保持可读。",
      file: "dither-loader/basic.tsx",
    },
    {
      slug: "dither-loader-tasks",
      name: "任务队列实战",
      description:
        "模拟任务队列：进行中的任务行内嵌 spinner 并以 aria-label 暴露任务名，完成后换成对勾，演示 role=status 语义如何嵌入真实加载流。",
      file: "dither-loader/tasks.tsx",
    },
  ],
  api: [
    {
      name: "size",
      type: "number",
      defaultValue: "20",
      description: "渲染边长（像素）；内部始终是 12×12 像素网格，crispEdges 保证锐利。",
    },
    {
      name: "tone",
      type: '"muted" | "foreground" | "signal"',
      defaultValue: '"muted"',
      description: "着色语义：弱化辅助色、正文色或信号色，全部走 --ui-* Token，深浅主题自动适配。",
    },
    {
      name: "labels",
      type: "Partial<DitherLoaderLabels>",
      defaultValue: '{ loading: "加载中" }',
      description: "覆盖默认文案（默认可访问名称），用于整体本地化。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.loading",
      description: "单个实例的可访问名称；嵌入任务行时建议传入具体任务名（如「编译类型中」）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "追加到 svg 根节点的类名；其余原生 svg 属性同样透传。",
    },
  ],
  accessibility: [
    "渲染语义 role=status + aria-label，屏幕阅读器按加载状态播报；spinner 是单帧步进而非高频闪烁，无光敏风险。",
    "prefers-reduced-motion 下降级为首帧定格 + 2.6s 缓慢呼吸明暗，旋转完全停止。",
    "帧动画是纯 CSS steps() 硬切：每帧停留约 68ms、帧间零插值，合成器单条 transform 动画，无 JS 定时器与排版开销。",
  ],
};
