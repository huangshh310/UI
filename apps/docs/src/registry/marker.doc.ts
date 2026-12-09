/**
 * Marker 的文档数据。
 */
import MarkerBasicDemo from "@/demos/marker/basic";
import MarkerChangedFilesDemo from "@/demos/marker/changed-files";
import MarkerInteractiveDemo from "@/demos/marker/interactive";
import MarkerPhaseSeparatorsDemo from "@/demos/marker/phase-separators";
import MarkerRunStatusDemo from "@/demos/marker/run-status";
import MarkerToolLogDemo from "@/demos/marker/tool-log";
import type { ComponentDoc } from "./registry.types";

export const MARKER_DOC: ComponentDoc = {
  slug: "marker",
  name: "Marker",
  description:
    "轻量单行状态标记与阶段分隔基元：提供 default、separator、border 三种形态与 MarkerIcon / MarkerContent 组合，适用于代理运行日志、工具调用轨迹与文件变更摘要。",
  category: "display",
  registryName: "marker",
  dependencies: ["@base-ui/react", "class-variance-authority"],
  usage: `import { GitBranch } from "lucide-react";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";

export function Demo() {
  return (
    <div className="flex flex-col gap-3">
      <Marker variant="separator">规划阶段</Marker>
      <Marker>
        <MarkerIcon>
          <GitBranch />
        </MarkerIcon>
        <MarkerContent>已检出分支 fix/rate-limit-window</MarkerContent>
      </Marker>
    </div>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "默认、分隔线与底边框变体",
      description:
        "直观对照 default 纯文本行、separator 左右细线阶段分隔与 border 底边框列表行三种基础形态。",
      file: "marker/basic.tsx",
      Demo: MarkerBasicDemo,
    },
    {
      slug: "tool-log",
      name: "带图标的工具调用轨迹",
      description:
        "通过 MarkerIcon 固定 16px 图标槽与 MarkerContent 弹性内容区，确保多行工具日志左缘严格对齐。",
      file: "marker/tool-log.tsx",
      Demo: MarkerToolLogDemo,
      directory: false,
    },
    {
      slug: "run-status",
      name: "代理运行状态与实时步骤",
      description: '结合完成、失败徽章与旋转进行态图标（role="status"），清晰呈现实时执行进度。',
      file: "marker/run-status.tsx",
      Demo: MarkerRunStatusDemo,
      directory: false,
    },
    {
      slug: "phase-separators",
      name: "按阶段分隔的运行日志",
      description: '利用 variant="separator" 将长轨迹划分为「规划」「编辑」「验证」三个可读阶段。',
      file: "marker/phase-separators.tsx",
      Demo: MarkerPhaseSeparatorsDemo,
      directory: false,
    },
    {
      slug: "changed-files",
      name: "底边框变更文件摘要",
      description:
        '使用 variant="border" 搭配等宽路径、状态徽章与增删行计数，构建清爽的变更文件列表。',
      file: "marker/changed-files.tsx",
      Demo: MarkerChangedFilesDemo,
      directory: false,
    },
    {
      slug: "interactive",
      name: "多态链接与操作按钮",
      description:
        "通过 Base UI render 属性将 Marker 渲染为下划线链接或交互按钮，支持键盘焦点环与悬停高亮。",
      file: "marker/interactive.tsx",
      Demo: MarkerInteractiveDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "separator" | "border"',
      defaultValue: '"default"',
      description: "行形态：default 默认单行、separator 居中文字加两侧细线、border 带底部分隔线",
    },
    {
      name: "render",
      type: "ReactElement | (props, state) => ReactElement",
      defaultValue: "div",
      description: "Base UI 多态渲染插槽，可无缝切换为 <a> 链接或 <button> 操作按钮",
    },
    {
      name: "MarkerIcon",
      type: "ComponentProps<'span'>",
      defaultValue: "aria-hidden={true}",
      description: "固定 16px 防收缩前导图标槽，默认对屏幕阅读器隐藏装饰性图标",
    },
    {
      name: "MarkerContent",
      type: "ComponentProps<'span'>",
      defaultValue: "-",
      description: "弹性正文槽（min-w-0 flex-1 break-words），防止长路径或命令撑破容器",
    },
  ],
  accessibility: [
    'variant="separator" 刻意不使用 role="separator"，避免屏幕阅读器将阶段标题视为纯装饰而忽略朗读。',
    'MarkerIcon 默认设置 aria-hidden="true"；实时执行步骤建议配合 role="status" 与 prefers-reduced-motion 降级动画。',
  ],
};
