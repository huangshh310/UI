/**
 * Animated File Upload 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const ANIMATED_FILE_UPLOAD_DOC: ComponentDoc = {
  slug: "animated-file-upload",
  name: "Animated File Upload",
  description:
    "支持拖拽高光、紧凑条模式、视觉变体、类型与体积校验、图片缩略图、适配器上传进度与弹簧列表动效的文件上传表单控件。",
  category: "forms",
  registryName: "animated-file-upload",
  usage: `import { useState } from "react";
import {
  AnimatedFileUpload,
  type UploadAdapter,
  type UploadFileItem,
} from "@/components/ui/animated-file-upload";

const uploadToStorage: UploadAdapter = async (file, { onProgress, signal }) => {
  onProgress(50);
  await uploadFile(file, { signal });
  onProgress(100);
};

export function AttachmentsField({ error }: { error?: string }) {
  const [files, setFiles] = useState<UploadFileItem[]>([]);
  return (
    <AnimatedFileUpload
      accept="image/*,.pdf"
      maxSize={10 * 1024 * 1024}
      maxFiles={4}
      required
      error={error}
      files={files}
      onFilesChange={setFiles}
      uploadAdapter={uploadToStorage}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "animated-file-upload-basic",
      name: "拖拽上传与实时进度",
      description:
        "拖入高亮虚线框，展示体积与份数徽章，选中文件后通过 uploadAdapter 汇报底部进度条。",
      file: "animated-file-upload/basic.tsx",
    },
    {
      slug: "gallery-drop",
      name: "画廊样张上传与 Attachment 联动",
      description: "紧凑填充上传条结合 Attachment 器物卡片，展示摄影样张归档与移除交互。",
      file: "animated-file-upload/gallery-drop.tsx",
      directory: false,
    },
    {
      slug: "avatar-upload",
      name: "工坊头像单图上传卡",
      description: "限制 multiple={false} 与单图格式，实时同步 Avatar 标识预览。",
      file: "animated-file-upload/avatar-upload.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "紧凑条模式、填充风格与校验态",
      description:
        "展示 compact 横向上传条（适合窄栏与表单行）、filled 填充风与外部 error 校验态。",
      file: "animated-file-upload/variants.tsx",
      directory: false,
    },
    {
      slug: "docs",
      name: "限制类型与大小的规范文档上传",
      description: "通过 accept、maxFiles 与 maxSize 限制上传格式，拦截超规文件并给出清晰提示。",
      file: "animated-file-upload/docs.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "files",
      type: "UploadFileItem[]",
      defaultValue: "—",
      description: "受控的文件列表。",
    },
    {
      name: "defaultFiles",
      type: "UploadFileItem[]",
      defaultValue: "[]",
      description: "非受控模式的初始文件列表。",
    },
    {
      name: "uploadAdapter",
      type: "(file: File, helpers: UploadAdapterHelpers) => Promise<void>",
      defaultValue: "—",
      description: "外部注入的上传适配器，负责与业务后端交互并汇报进度。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "隐藏文件输入框的表单字段名。",
    },
    {
      name: "accept",
      type: "string",
      defaultValue: "—",
      description: "允许的 MIME 类型或扩展名（逗号分隔）。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "true",
      description: "是否允许多文件选择与追加。",
    },
    {
      name: "maxSize",
      type: "number",
      defaultValue: "—",
      description: "单文件允许的最大字节数。",
    },
    {
      name: "maxFiles",
      type: "number",
      defaultValue: "—",
      description: "最多允许保留的文件数量。",
    },
    {
      name: "showMetaBadges",
      type: "boolean",
      defaultValue: "true",
      description: "是否在非紧凑模式的拖拽区展示体积与数量约束徽章。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "minimal"',
      defaultValue: '"default"',
      description: "拖拽区视觉表面（虚线框 / 柔灰填充 / 极简实线）。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑横向条模式，适合嵌入窄栏或表单行。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用拖拽区及列表操作按钮。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式：禁止添加、移除、重试与清空文件。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记字段必填并同步 aria-required。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "外部表单校验错误提示，传入时标记 aria-invalid 并以 role=alert 播报。",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "labels.defaultLabel",
      description: "拖拽区主提示内容。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "labels.defaultDescription",
      description: "拖拽区副说明内容。",
    },
    {
      name: "formatSize",
      type: "(bytes: number) => string",
      defaultValue: "B / KB / MB 自动换算",
      description: "覆盖文件体积格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<AnimatedFileUploadLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部的提示、按钮、状态与校验错误文案。",
    },
    {
      name: "onFilesChange",
      type: "(files: UploadFileItem[]) => void",
      defaultValue: "—",
      description: "文件列表或上传状态变化时回调。",
    },
  ],
  accessibility: [
    "拖拽区本身为原生 button，支持 Tab 聚焦与 Enter/Space 唤起系统文件选择器。",
    '校验失败或外部 error 提示使用 role="alert" 实时播报并同步 aria-invalid / aria-describedby，失败行提供具名重试与移除按钮。',
    "组件卸载或移除文件时自动调用 AbortController 中止上传并释放 createObjectURL 内存，遵守减弱动效偏好。",
  ],
};
