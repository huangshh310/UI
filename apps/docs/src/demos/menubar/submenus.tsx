"use client";

/**
 * 示例：侧滑子菜单，嵌套两层展示导出与共享路径。
 */
import { Menubar } from "@matt-ui/ui";

const MENUS = [
  {
    id: "file",
    label: "文件",
    items: [
      { id: "save", label: "保存", shortcut: "⌘S" },
      {
        type: "submenu" as const,
        id: "export",
        label: "导出为",
        children: [
          { id: "pdf", label: "PDF 文档" },
          { id: "png", label: "PNG 图像", shortcut: "⌥⌘E" },
          { id: "svg", label: "SVG 矢量" },
        ],
      },
      {
        id: "share",
        label: "共享",
        children: [
          { id: "link", label: "复制链接" },
          { id: "invite", label: "邀请成员…" },
          { id: "publish", label: "发布到社区" },
        ],
      },
      { type: "separator" as const, id: "s1" },
      { id: "close", label: "关闭窗口", shortcut: "⇧⌘W" },
    ],
  },
  {
    id: "view",
    label: "视图",
    items: [
      {
        id: "layout",
        label: "面板布局",
        children: [
          { id: "editor-only", label: "仅编辑器" },
          { id: "split", label: "双栏预览" },
          { id: "zen", label: "专注模式" },
        ],
      },
      { id: "fullscreen", label: "全屏", shortcut: "⌃⌘F" },
    ],
  },
];

export default function MenubarSubmenusDemo() {
  return <Menubar menus={MENUS} />;
}
