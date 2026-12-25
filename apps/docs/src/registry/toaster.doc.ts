import type { ComponentDoc } from "./registry.types";

export const TOASTER_DOC: ComponentDoc = {
  slug: "toaster",
  name: "Toaster",
  description:
    "可层叠展开的命令式通知栈组件，内置悬停扇形展开、状态变形 SVG 图标、Promise 生命周期追踪、水平拖拽关闭、顶部倒计时细线、F8 / Escape 键盘导航与多实例 id 隔离。",
  category: "overlays",
  registryName: "toaster",
  usage: `import { Toaster, toast } from "@/components/ui/toaster";

export function ReportToolbar({ upload }: { upload: () => Promise<number> }) {
  return (
    <>
      <button
        type="button"
        onClick={() =>
          toast.promise(upload, {
            loading: "正在上传报告…",
            success: (count) => ({ title: "报告已上传", description: \`已共享给 \${count} 位成员\` }),
            error: "上传失败，请稍后重试",
          })
        }
      >
        上传报告
      </button>
      <Toaster position="bottom-right" visibleToasts={3} />
    </>
  );
}`,
  createdAt: "2026-12-25",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 文档操作台与层叠通知栈",
      description:
        "展示普通提示、带撤销动作的自定义图标提示、toast.promise 加载转成功与转失败动画，以及 F8 快捷键聚焦与悬停展开。",
      file: "toaster/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 展开态与按 id 原位更新",
      description:
        'surface="classic" 搭配 expand 常驻展开模式，演示重复使用同一 id 原位更新状态与重新计时。',
      file: "toaster/classic.tsx",
      directory: false,
    },
    {
      slug: "scoped",
      name: "多栈隔离 · 按 id 定向投递与清空",
      description:
        "同一页面并存 builds 与 billing 两个独立 Toaster，通过 toaster 字段精准投递并互不干扰。",
      file: "toaster/scoped.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "id",
      type: "string",
      defaultValue: '"default"',
      description: "通知栈标识；配合 toast 选项中的 toaster 字段实现多栈隔离。",
    },
    {
      name: "position",
      type: '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"',
      defaultValue: '"bottom-right"',
      description: "通知栈锚定方位与堆叠方向。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "卡片表面风格。",
    },
    {
      name: "visibleToasts",
      type: "number",
      defaultValue: "3",
      description: "同时可见并启动倒计时的最大通知条数，超出条目排队等待前项关闭后递补。",
    },
    {
      name: "expand",
      type: "boolean",
      defaultValue: "false",
      description: "是否始终保持扇形展开并暂停自动倒计时。",
    },
    {
      name: "gap",
      type: "number",
      defaultValue: "10",
      description: "展开态相邻通知卡片之间的像素间距。",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "4000",
      description: "未单独指定时的默认自动关闭时长（毫秒）；Infinity 表示不自动关闭。",
    },
    {
      name: "inline",
      type: "boolean",
      defaultValue: "false",
      description: "启用相对定位内嵌模式，用于在局部容器内展示通知栈。",
    },
    {
      name: "hotkey",
      type: "string | null",
      defaultValue: '"F8"',
      description: "跳转聚焦最新通知并展开栈的全局快捷键，传 null 可关闭。",
    },
    {
      name: "store",
      type: "ToasterStore",
      defaultValue: "全局默认 Store",
      description: "通过 createToasterStore() 创建的独立状态实例。",
    },
    {
      name: "defaultToasts",
      type: "readonly ToasterSeedItem[]",
      defaultValue: "—",
      description: "挂载且目标栈为空时自动预置的初始通知列表。",
    },
    {
      name: "labels",
      type: "Partial<ToasterLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖通知区域无障碍名称与关闭按钮标签。",
    },
  ],
  accessibility: [
    "容器使用原生 <section aria-label> 与 <ol>/<li> 语义结构，按通知类型分别播报 aria-live='polite' 与 aria-live='assertive'。",
    "按 F8 将焦点移至最新通知并展开通知栈，按 Escape 关闭当前通知并将焦点移交至下一条，全部关闭后焦点自动归还至触发前元素。",
    "悬停或聚焦栈内元素时自动暂停倒计时进度线；状态变形与出入场动画遵循 prefers-reduced-motion。",
  ],
};
