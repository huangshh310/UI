/**
 * Dropzone 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DROPZONE_DOC: ComponentDoc = {
  slug: "dropzone",
  name: "Dropzone",
  description:
    "多文件拖拽与选择上传区：顶部三张扇形文档插画在悬停与拖拽时弹簧展开，行内按扩展名显示彩色文件类型徽章、已传体积与剩余时间估算、失败抖动重试与校验拒绝提示，提供 Clean（单层蓝条卡片）与 Classic（双层嵌套托盘 + 大号纸页徽章）两种表面。",
  category: "forms",
  registryName: "dropzone",
  usage: `import { Dropzone, type DropzoneUploader } from "@/components/ui/dropzone";

const uploadToStorage: DropzoneUploader = async (file, { onProgress, signal }) => {
  const formData = new FormData();
  formData.append("file", file);
  onProgress(0.3);
  const res = await fetch("/api/upload", { method: "POST", body: formData, signal });
  if (!res.ok) throw new Error("上传失败，请检查网络连接");
  onProgress(1);
};

export function AttachmentsField() {
  return (
    <Dropzone
      name="attachments"
      accept={[".pdf", ".png", ".jpg", ".xlsx"]}
      maxSize={25 * 1024 * 1024}
      onUpload={uploadToStorage}
    />
  );
}`,
  createdAt: "2026-12-21",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 拖拽上传、进度估算与失败重试",
      description:
        'surface="clean" 单层紧凑卡片：扇形文档悬停展开、折角彩色文件小图标、蓝色进度条、实心绿勾与失败重试按钮；支持真实拖入或选择文件测试上传。',
      file: "dropzone/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 双层嵌套托盘与大号文件徽章",
      description:
        'surface="classic" 双层卡片托盘：内层卡片包裹拖拽区与大号扩展名纸页徽章（PDF / PNG / XLSX / MP4），单色高对比度进度条，底栏与无边框清空操作置于外层托盘。',
      file: "dropzone/classic.tsx",
      directory: false,
    },
    {
      slug: "form-states",
      name: "表单状态 · 必填错误、禁用与只读",
      description:
        "演示外部表单级 error 提示（role=alert）、disabled 禁用拖拽与选择，以及 readOnly 只读查看已上传清单。",
      file: "dropzone/form-states.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "隐藏文件输入框的表单字段名。",
    },
    {
      name: "accept",
      type: "string[]",
      defaultValue: "—",
      description:
        '允许的扩展名或 MIME 类型列表（如 [".pdf", ".png"]）；不匹配的文件仍生成行并标记为 rejected。',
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
      defaultValue: "26214400 (25 MB)",
      description: "单文件最大字节数；超出时标记为 rejected 并展示超限错误。",
    },
    {
      name: "maxFiles",
      type: "number",
      defaultValue: "—",
      description: "最多允许保留的文件总数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "双视觉表面：clean 为单层蓝条紧凑卡片，classic 为双层嵌套托盘与大号纸页徽章。",
    },
    {
      name: "hint",
      type: "ReactNode",
      defaultValue: "按 accept 与 maxSize 自动生成",
      description: "拖拽区主提示下方的副说明。",
    },
    {
      name: "items",
      type: "DropzoneItem[]",
      defaultValue: "—",
      description: "受控文件列表。",
    },
    {
      name: "defaultItems",
      type: "DropzoneItem[]",
      defaultValue: "[]",
      description: "非受控初始文件列表。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用拖拽、选择与全部行内操作。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读态：允许浏览已上传清单，隐藏移除、重试与清空入口。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "透传至底层文件输入框的必填属性。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "表单级校验错误提示，以 role=alert 展示并关联 aria-describedby。",
    },
    {
      name: "formatSize",
      type: "(bytes: number) => string",
      defaultValue: "B / KB / MB / GB",
      description: "覆盖文件大小格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<DropzoneLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案与无障碍标签。",
    },
    {
      name: "onUpload",
      type: "(file: File, helpers: DropzoneUploadHelpers) => Promise<void>",
      defaultValue: "—",
      description:
        "单文件异步上传器；提供 onProgress(0..1) 与 AbortSignal，拒绝时进入 error 态并允许重试。",
    },
    {
      name: "onItemsChange",
      type: "(items: DropzoneItem[]) => void",
      defaultValue: "—",
      description: "文件列表每次变更时触发。",
    },
    {
      name: "onFilesDrop",
      type: "(files: File[]) => void",
      defaultValue: "—",
      description: "用户拖入或选择原生文件时触发。",
    },
    {
      name: "onRetry",
      type: "(item: DropzoneItem) => void",
      defaultValue: "—",
      description: "点击单条重试按钮时触发。",
    },
    {
      name: "onRemove",
      type: "(item: DropzoneItem) => void",
      defaultValue: "—",
      description: "点击单条移除按钮时触发（同时中止进行中的上传 AbortSignal）。",
    },
    {
      name: "onClear",
      type: "() => void",
      defaultValue: "—",
      description: "点击底栏清空按钮时触发。",
    },
  ],
  accessibility: [
    "拖拽上传区为原生 button，键盘聚焦时按 Enter 或 Space 可打开系统文件选择器；隐藏 input[type=file] 设为 tabIndex=-1 避免重复聚焦。",
    "每个上传中与失败文件行均内置原生 progress 语义元素播报进度百分比；重试与移除按钮的 aria-label 包含具体文件名。",
    "完成、失败与校验拒绝计数通过 aria-live=polite 区域实时通知读屏器；表单级错误通过 role=alert 与 aria-describedby 关联。",
    "扇形文档展开、行入场折叠与失败抖动均严格遵守 prefers-reduced-motion 降级。",
  ],
};
