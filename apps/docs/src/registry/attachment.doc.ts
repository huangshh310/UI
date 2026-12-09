/**
 * Attachment 的文档数据：示例清单、API 表格与可访问性说明。
 */
import AttachmentBasicDemo from "@/demos/attachment/basic";
import AttachmentComposerTrayDemo from "@/demos/attachment/composer-tray";
import AttachmentFilePickerDemo from "@/demos/attachment/file-picker";
import AttachmentPolaroidDemo from "@/demos/attachment/polaroid";
import AttachmentSizesDemo from "@/demos/attachment/sizes";
import AttachmentUploadQueueDemo from "@/demos/attachment/upload-queue";
import type { ComponentDoc } from "./registry.types";

export const ATTACHMENT_DOC: ComponentDoc = {
  slug: "attachment",
  name: "Attachment",
  description:
    "触感工作室标本风附件卡片与胶囊：支持 artifact / glass / polaroid 三种材质、液态进度背景、标题流光与五态生命周期。",
  category: "display",
  registryName: "attachment",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { FileType } from "@/components/ui/file-type";

export function Demo() {
  return (
    <Attachment variant="artifact">
      <AttachmentMedia>
        <FileType type="fig" variant="solid" size="sm" />
      </AttachmentMedia>
      <AttachmentBody>
        <AttachmentTitle>品牌空间系统.fig</AttachmentTitle>
        <AttachmentDescription>14.8 MB · Figma 画布</AttachmentDescription>
      </AttachmentBody>
      <AttachmentActions>
        <AttachmentRemove />
      </AttachmentActions>
    </Attachment>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "雕塑感标本卡",
      description: "带顶边微光、悬停微抬与媒体标本微倾反馈的默认附件卡片，支持整卡点击与独立移除。",
      file: "attachment/basic.tsx",
      Demo: AttachmentBasicDemo,
    },
    {
      slug: "polaroid",
      name: "拍立得竖版情绪板",
      description:
        '使用 variant="polaroid" 搭配 AttachmentTray，将图片与文档呈现为创意工作台样本卡。',
      file: "attachment/polaroid.tsx",
      Demo: AttachmentPolaroidDemo,
      directory: false,
    },
    {
      slug: "upload-queue",
      name: "液态进度与五态队列",
      description:
        "完整演示 idle / uploading / processing / error / done 五种生命周期与液态填充动效。",
      file: "attachment/upload-queue.tsx",
      Demo: AttachmentUploadQueueDemo,
      directory: false,
    },
    {
      slug: "sizes",
      name: "三档尺寸与磨砂材质",
      description: "对比 default / sm / xs 三档尺度以及 artifact 与 glass 两种通透材质。",
      file: "attachment/sizes.tsx",
      Demo: AttachmentSizesDemo,
      directory: false,
    },
    {
      slug: "composer-tray",
      name: "对话输入浮动托盘",
      description:
        '组合 AttachmentTray（ribbon）与 size="xs" 胶囊，在对话输入框上方横向滑动管理附件。',
      file: "attachment/composer-tray.tsx",
      Demo: AttachmentComposerTrayDemo,
      directory: false,
    },
    {
      slug: "file-picker",
      name: "虚线待选卡与本地选择",
      description: '使用 state="idle" 与 AttachmentTrigger 触发系统文件选择器并实时生成附件卡。',
      file: "attachment/file-picker.tsx",
      Demo: AttachmentFilePickerDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"artifact" | "glass" | "polaroid"',
      defaultValue: '"artifact"',
      description: "表面材质与排布形态：雕塑标本卡 / 磨砂浮舱 / 拍立得竖版样张卡",
    },
    {
      name: "size",
      type: '"default" | "sm" | "xs"',
      defaultValue: '"default"',
      description: "尺寸层级：大卡、紧凑行卡或输入框圆胶囊（polaroid 固定竖版比例）",
    },
    {
      name: "state",
      type: '"idle" | "uploading" | "processing" | "error" | "done"',
      defaultValue: '"done"',
      description: "附件生命周期状态，自动联动虚线框、液态进度背景、标题流光与错误色",
    },
    {
      name: "progress",
      type: "number",
      defaultValue: "-",
      description: '上传进度（0–100），在 state="uploading" 时驱动液态填充背景与 progressbar 语义',
    },
    {
      name: "AttachmentTray.layout",
      type: '"ribbon" | "grid"',
      defaultValue: '"ribbon"',
      description: "附件容器排列形态：可键盘滚动的横向丝带托盘或自适应网格",
    },
  ],
  accessibility: [
    "uploading 状态内嵌原生 <progress> 语义元素与实时进度值，uploading 与 processing 自动标记 aria-busy。",
    "AttachmentTrigger 采用绝对定位覆盖层与 z-index 分层，避免嵌套按钮，确保移除/重试等操作钮可独立键盘聚焦。",
    "遵循 prefers-reduced-motion：减少动态效果时自动停用抬升微倾、液态过渡与流光扫掠。",
  ],
};
