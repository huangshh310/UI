/**
 * FileType 的文档数据：示例清单、API 表格、可访问性说明。
 */
import FileTypeAttachmentDemo from "@/demos/file-type/attachment-list";
import FileTypeBasicDemo from "@/demos/file-type/basic";
import FileTypeFormatPickerDemo from "@/demos/file-type/format-picker";
import FileTypeResolveDemo from "@/demos/file-type/resolve-name";
import FileTypeSizesDemo from "@/demos/file-type/sizes";
import FileTypeVariantsDemo from "@/demos/file-type/variants";
import type { ComponentDoc } from "./registry.types";

export const FILE_TYPE_DOC: ComponentDoc = {
  slug: "file-type",
  name: "File Type",
  description:
    "品牌色与家族色的文件类型图标：四种形态、六档尺寸、家族字形与扩展名标签，可从文件名、路径、URL 或 MIME 类型解析。",
  category: "display",
  registryName: "file-type",
  dependencies: ["class-variance-authority"],
  usage: `import { FileType, getFileType } from "@/components/ui/file-type";

export function Demo() {
  return (
    <div className="flex items-center gap-2">
      <FileType type="pdf" />
      <FileType type={getFileType("设计稿.fig")} variant="light" size="sm" />
    </div>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "常见格式",
      description: "默认 outline 形态下的十种日常格式，各类型自带品牌色或家族色。",
      file: "file-type/basic.tsx",
      Demo: FileTypeBasicDemo,
    },
    {
      slug: "variants",
      name: "四种形态",
      description: "outline / solid / light / mono 逐行对比，同样的格式只换表面质感。",
      file: "file-type/variants.tsx",
      Demo: FileTypeVariantsDemo,
    },
    {
      slug: "sizes",
      name: "六档尺寸",
      description: "mini 到 xl 底部对齐；mini 的 18px 密度适配数据表格行。",
      file: "file-type/sizes.tsx",
      Demo: FileTypeSizesDemo,
    },
    {
      slug: "resolve-name",
      name: "从文件名解析",
      description: "getFileType 覆盖点文件、well-known 名称、路径与 MIME 类型的解析结果。",
      file: "file-type/resolve-name.tsx",
      Demo: FileTypeResolveDemo,
    },
    {
      slug: "attachment-list",
      name: "附件列表",
      description: "浅色页面搭配文件名与下载操作；label 表达版本、icon 表达加密状态。",
      file: "file-type/attachment-list.tsx",
      Demo: FileTypeAttachmentDemo,
    },
    {
      slug: "format-picker",
      name: "导出格式选择器",
      description: "solid 实心图标作为可选卡片，选中态用信号色描边。",
      file: "file-type/format-picker.tsx",
      Demo: FileTypeFormatPickerDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "type",
      type: "FileTypeName | string",
      defaultValue: '"empty"',
      description: "扩展名、家族名或 empty；未知扩展名渲染为中性文件，用 getFileType 解析文件名",
    },
    {
      name: "variant",
      type: '"outline" | "solid" | "light" | "mono"',
      defaultValue: '"outline"',
      description: "表面形态；mono 用主题灰替代类型色",
    },
    {
      name: "size",
      type: '"mini" | "xs" | "sm" | "default" | "lg" | "xl"',
      defaultValue: '"default"',
      description: "盒体尺寸；标签与笔画随容器查询单位等比缩放",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "—",
      description: "替换扩展名标签（版本标记、文档编号）；null 隐藏标签",
    },
    {
      name: "glyph",
      type: "boolean",
      defaultValue: "false",
      description: "显示家族字形而不是标签",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "—",
      description: "在页面上绘制自定义图标（锁、链接等），取代字形与标签",
    },
    {
      name: "labelClassName",
      type: "string",
      defaultValue: "—",
      description: "标签徽章的覆盖类名，可替换背景、圆角、内边距与位置",
    },
  ],
  accessibility: [
    "根节点带 role=img 与拼写出来的可访问名称（如 PDF file），内部 SVG 全部 aria-hidden。",
    "组件自身不可聚焦、无键盘行为；需要操作时由外层 Button 或链接包装并提供自己的可访问名称。",
    "type 属性接受扩展名而非文件名：直接传入 report.pdf 会把整个名字当作标签，文件名须先经 getFileType 解析。",
  ],
};
