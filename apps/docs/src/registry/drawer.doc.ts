/**
 * Drawer 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DRAWER_DOC: ComponentDoc = {
  slug: "drawer",
  name: "Drawer",
  description:
    "从屏幕底部升起的模态抽屉，适合移动端设置、筛选与详情操作；打开状态支持受控（open）与非受控（defaultOpen），关闭按钮文案可经 labels 覆盖。",
  category: "overlays",
  registryName: "drawer",
  usage: `import { useState } from "react";
import { Drawer } from "@/components/ui/drawer";

export function FilterDrawer({ onApply }: { onApply: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger={<button type="button">打开筛选</button>}
      title="筛选结果"
      description="调整当前列表的显示条件"
      labels={{ close: "关闭筛选" }}
      footer={
        <button type="button" onClick={() => onApply().then(() => setOpen(false))}>
          应用筛选
        </button>
      }
    >
      {/* 筛选表单 */}
    </Drawer>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "drawer-basic",
      name: "基本用法",
      description: "受控抽屉：带标题、说明、内容与底部操作，点击应用后由使用者关闭。",
      file: "drawer/basic.tsx",
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "打开抽屉的触发元素；完全受控时可省略。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "必填",
      description: "抽屉标题，同时作为对话框的可访问名称。",
    },
    { name: "description", type: "ReactNode", defaultValue: "—", description: "标题下方的说明。" },
    { name: "children", type: "ReactNode", defaultValue: "—", description: "抽屉主体内容。" },
    { name: "footer", type: "ReactNode", defaultValue: "—", description: "底部操作区。" },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控打开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式下的初始打开状态。",
    },
    {
      name: "labels",
      type: "Partial<DrawerLabels>",
      defaultValue: '{ close: "关闭抽屉" }',
      description: "覆盖内部文案（关闭按钮的可访问名称）。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "追加到抽屉面板的类名。" },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "触发器、关闭按钮、遮罩点击或 Escape 导致打开状态变化时触发。",
    },
  ],
  accessibility: [
    "模态打开时锁定外部交互，Escape 关闭并把焦点还给触发元素。",
    "关闭按钮具有明确可访问名称，可经 labels.close 本地化。",
  ],
};
