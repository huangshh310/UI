/**
 * Dialog 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { DialogBasic } from "@/demos/dialog/basic";
import type { ComponentDoc } from "./registry.types";

export const DIALOG_DOC: ComponentDoc = {
  slug: "dialog",
  name: "Dialog",
  description: "标准模态对话框。用于放置需要集中注意力处理的内容、表单或设置。",
  category: "overlays",
  registryName: "dialog",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
    "lucide-react",
  ],
  usage: `import { Dialog } from "@/components/ui/dialog";

export function Demo() {
  return (
    <Dialog trigger={<button>打开</button>} title="设置" description="修改后立即生效。">
      内容
    </Dialog>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "dialog-basic",
      name: "基本用法",
      description: "展示触发器、标题说明、正文、底部操作栏与关闭行为。",
      file: "dialog/basic.tsx",
      Demo: DialogBasic,
    },
  ],
  api: [
    {
      name: "open / defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "受控或非受控打开状态。",
    },
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "直接作为触发器渲染的元素。",
    },
    {
      name: "title / description",
      type: "string",
      defaultValue: "—",
      description: "对话框名称与辅助说明。",
    },
    { name: "footer", type: "ReactNode", defaultValue: "—", description: "底部操作栏内容。" },
  ],
  accessibility: [
    "打开后焦点进入对话框，Escape 可关闭，关闭后焦点回到触发器。",
    "标题通过 dialog 语义成为可访问名称。",
  ],
};
