/**
 * Draw Checkbox 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const DRAW_CHECKBOX_DOC: ComponentDoc = {
  slug: "draw-checkbox",
  name: "Draw Checkbox",
  description:
    "勾选时对勾沿 SVG 路径平滑绘制出来的复选框；支持卡片选项、胶囊标签、轻盈列表行、圆形几何与待办划线动效。",
  category: "forms",
  registryName: "draw-checkbox",
  usage: `import { useState } from "react";
import { DrawCheckbox } from "@/components/ui/draw-checkbox";

export function SyncSetting() {
  const [checked, setChecked] = useState(true);
  return (
    <DrawCheckbox
      checked={checked}
      onCheckedChange={setChecked}
      variant="card"
      shape="circle"
      tone="signal"
      controlPosition="right"
      label="开启云端自动同步"
      description="实时备份项目快照并支持随时回滚。"
      error={checked ? undefined : "关闭后本地修改不会自动备份"}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "draw-checkbox-basic",
      name: "路径绘制勾选",
      description: "支持默认墨色、信号色高亮与半选（indeterminate）状态。",
      file: "draw-checkbox/basic.tsx",
    },
    {
      slug: "cards",
      name: "C 端服务卡片与订阅加购",
      description:
        "卡片变体搭配圆形勾选、右侧控件排布、图标容器、推荐徽章与实时价格汇总，适合套餐与增值服务选择。",
      file: "draw-checkbox/cards.tsx",
      directory: false,
    },
    {
      slug: "pills",
      name: "兴趣偏好与筛选胶囊",
      description: "胶囊标签（pill）变体带轻盈按压弹性，适合引导页兴趣多选与内容筛选。",
      file: "draw-checkbox/pills.tsx",
      directory: false,
    },
    {
      slug: "checklist",
      name: "待办清单与划线完成态",
      description:
        "tile 列表行配合圆形勾选与 strikethrough 划线淡出效果，搭配顶部完成进度条呈现清脆的 C 端清单体验。",
      file: "draw-checkbox/checklist.tsx",
      directory: false,
    },
    {
      slug: "styles",
      name: "形状、尺寸、语义色与协议校验",
      description: "涵盖方角/圆角/全圆三种几何、三档尺寸、破坏性警示色、禁用态与错误提示校验。",
      file: "draw-checkbox/styles.tsx",
      directory: false,
    },
    {
      slug: "group",
      name: "半选态全选分组清单",
      description: "父级复选框随子项勾选自动在全选、半选与未选间切换，配品牌蓝信号色与计数。",
      file: "draw-checkbox/group.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "card" | "pill" | "tile"',
      defaultValue: '"default"',
      description: "容器外观：行内默认、C 端服务卡片、胶囊标签或轻盈列表行。",
    },
    {
      name: "shape",
      type: '"rounded" | "circle" | "square"',
      defaultValue: '"rounded"',
      description: "复选框几何形状：柔润圆角、全圆（iOS/Things 风格）或利落方角。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "复选框与标签文案的尺寸规格。",
    },
    {
      name: "tone",
      type: '"primary" | "signal" | "destructive"',
      defaultValue: '"primary"',
      description: "勾选态语义底色（墨色、品牌蓝或警示红）。",
    },
    {
      name: "controlPosition",
      type: '"left" | "right"',
      defaultValue: '"left"',
      description: "复选框位于文案左侧或右侧（卡片与设置行常用 right）。",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "-",
      description: "复选框旁的标签内容，同时作为复选框的可访问名称。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "-",
      description: "标签下方的补充说明，经 aria-describedby 关联。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "-",
      description: "左侧图标或徽标（适合 card / pill / tile 变体）。",
    },
    {
      name: "badge",
      type: "ReactNode",
      defaultValue: "-",
      description: "标签旁的轻盈徽章，如「推荐」「PRO」。",
    },
    {
      name: "trailing",
      type: "ReactNode",
      defaultValue: "-",
      description: "右侧附加信息，如价格或截止时间。",
    },
    {
      name: "strikethrough",
      type: "boolean",
      defaultValue: "false",
      description: "待办清单划线模式：勾选后文案柔和淡出并添加删除线。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "-",
      description: "错误校验提示；传入后声明 aria-invalid 并通过 role=alert 关联播报。",
    },
    { name: "checked", type: "boolean", defaultValue: "-", description: "受控勾选状态。" },
    {
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式下的初始勾选状态。",
    },
    {
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: '半选态，声明 aria-checked="mixed"。',
    },
    { name: "disabled", type: "boolean", defaultValue: "false", description: "禁用交互。" },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：保持当前状态，不响应切换。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填，同步到隐藏的原生复选框。",
    },
    { name: "name", type: "string", defaultValue: "-", description: "表单字段名。" },
    { name: "value", type: "string", defaultValue: "-", description: "勾选时提交的表单值。" },
    { name: "className", type: "string", defaultValue: "-", description: "追加到根节点的类名。" },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "-",
      description: "追加到根节点的内联样式。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "-",
      description: "状态变化回调。",
    },
  ],
  accessibility: [
    "内置隐藏原生表单同步与标准无障碍复选语义，支持点击整卡/标签与空格键切换。",
    '半选状态正确声明 aria-checked="mixed"，错误态通过 aria-invalid 与 role="alert" 通知辅助技术。',
    "减少动态效果时路径绘制与按压缩放过渡自动压缩，不依赖动画传达状态。",
  ],
};
