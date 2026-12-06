/**
 * TextareaAutosize 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { TextareaAutosizeBasic } from "@/demos/textarea-autosize/basic";
import type { ComponentDoc } from "./registry.types";

export const TEXTAREA_AUTOSIZE_DOC: ComponentDoc = {
  slug: "textarea-autosize",
  name: "TextareaAutosize",
  description: "随内容自动增长的多行文本框，可限制最小与最大行数。",
  category: "forms",
  registryName: "textarea-autosize",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { TextareaAutosize } from "@/components/ui/textarea-autosize";

export function Demo() {
  return <TextareaAutosize minRows={2} maxRows={6} aria-label="备注" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "textarea-autosize-basic",
      name: "基本用法",
      description: "输入多行内容时高度自动增长，超过 maxRows 后出现内部滚动。",
      file: "textarea-autosize/basic.tsx",
      Demo: TextareaAutosizeBasic,
    },
  ],
  api: [
    {
      name: "minRows",
      type: "number",
      defaultValue: "1",
      description: "最小可见行数。",
    },
    {
      name: "maxRows",
      type: "number",
      defaultValue: "—",
      description: "最大可见行数，超过后内部滚动。",
    },
    {
      name: "onHeightChange",
      type: "(height: number) => void",
      defaultValue: "—",
      description: "实际像素高度变化时调用。",
    },
    {
      name: "actionsRef",
      type: "RefObject<TextareaAutosizeActions | null>",
      defaultValue: "—",
      description: "暴露 updateHeight，用于命令式重算高度。",
    },
  ],
  accessibility: [
    "宽度变化时通过 ResizeObserver 重新计算高度。",
    "初始化、受控值变化和命令式 updateHeight 都会同步真实 DOM 高度。",
  ],
};
