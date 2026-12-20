import type { ComponentDoc } from "./registry.types";

export const SELECTION_BASKET_DOC: ComponentDoc = {
  slug: "selection-basket",
  name: "Selection Basket",
  description:
    "磨砂悬浮多选操作浮舱，带计数跳动徽章、default / inverted / glass 三种视觉风格与全选清空控制。选中状态由使用者维护，全选、清空与批量动作只触发回调，未提供回调时不渲染对应按钮；全部文案可经 labels 覆盖。",
  category: "overlays",
  registryName: "selection-basket",
  usage: `import { SelectionBasket } from "@/components/ui/selection-basket";

export function BulkBar({ selectedIds, allIds, setSelectedIds, archive }: {
  selectedIds: string[];
  allIds: string[];
  setSelectedIds: (ids: string[]) => void;
  archive: (ids: string[]) => void;
}) {
  return (
    <SelectionBasket
      count={selectedIds.length}
      totalCount={allIds.length}
      variant="inverted"
      actions={[{ id: "archive", label: "归档", onClick: () => archive(selectedIds) }]}
      onSelectAll={() => setSelectedIds(allIds)}
      onClear={() => setSelectedIds([])}
      labels={{ selected: (count) => \`已勾选 \${count} 个文件\` }}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "批量操作胶囊",
      description: "支持悬浮或内联模式，选中数归零时弹性收起。",
      file: "selection-basket/basic.tsx",
    },
    {
      slug: "assets",
      name: "归档与危险批量操作栏",
      description: "同时提供归档与 destructive 删除批量动作，全选与清空实时联动计数。",
      file: "selection-basket/assets.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "反色浮舱与紧凑轻透变体",
      description: '展示 inverted 高对比反色命令浮舱与 glass + size="sm" 紧凑轻透风格。',
      file: "selection-basket/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "count",
      type: "number",
      defaultValue: "必填",
      description: "当前选中数量，为 0 时收起。",
    },
    {
      name: "totalCount",
      type: "number",
      defaultValue: "—",
      description: "可选总数；与 onSelectAll 同时提供且未全选时显示全选按钮。",
    },
    {
      name: "actions",
      type: "SelectionBasketAction[]",
      defaultValue: "必填",
      description:
        "批量动作列表，每项带 onClick，支持 icon、disabled 与 default / signal / destructive 色调。",
    },
    {
      name: "variant",
      type: '"default" | "inverted" | "glass"',
      defaultValue: '"default"',
      description: "浮舱视觉风格。",
    },
    { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "尺寸密度。" },
    {
      name: "floating",
      type: "boolean",
      defaultValue: "true",
      description: "是否固定悬浮于视口边缘。",
    },
    {
      name: "position",
      type: '"bottom" | "top"',
      defaultValue: '"bottom"',
      description: "悬浮吸附位置，仅 floating 为 true 时生效。",
    },
    {
      name: "labels",
      type: "Partial<SelectionBasketLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖操作栏名称、计数模板、播报模板、全选与清空文案。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "浮舱根节点类名。" },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "浮舱根节点内联样式。",
    },
    {
      name: "onSelectAll",
      type: "() => void",
      defaultValue: "—",
      description: "点击全选时触发；未提供时不渲染全选按钮。",
    },
    {
      name: "onClear",
      type: "() => void",
      defaultValue: "—",
      description: "点击清空时触发；未提供时不渲染清空按钮。",
    },
  ],
  accessibility: [
    '内置 aria-live="polite" 区域，数量变化时屏幕阅读器自动播报已选条目数（labels.announce 可覆盖）。',
    '浮舱使用 role="toolbar" 并以 labels.toolbar 作为可访问名称；图标清空按钮带 aria-label。',
    "进出场动效遵循 prefers-reduced-motion。",
  ],
};
