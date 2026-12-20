import type { ComponentDoc } from "./registry.types";

export const FILE_MANAGER_BLOCK_DOC: ComponentDoc = {
  slug: "file-manager-block",
  name: "File Manager Block",
  description:
    "文件资产管理区块：文件数据由使用者提供并可经 adapter 从自有接口转换，含目录筛选卡、可受控勾选与 SelectionBasket 批量删除；上传与删除只通过回调交给使用者，支持加载 / 空 / 错误状态。",
  category: "blocks",
  registryName: "file-manager-block",
  usage: `import { FileManagerBlock, type FileManagerBlockItem } from "@/components/ui/file-manager-block";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface ArtifactResponse {
  artifacts: { key: string; filename: string; bucket: string; bytes: number; modified_at: string }[];
}

const toFileItems = (res: ArtifactResponse): FileManagerBlockItem[] =>
  res.artifacts.map((row) => ({
    id: row.key,
    name: row.filename,
    folder: row.bucket,
    size: row.bytes,
    updatedAt: new Date(row.modified_at),
  }));

export function AssetLibrary({ response, isLoading, error, refetch, removeFiles, uploadFiles }: {
  response?: ArtifactResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  removeFiles: (ids: string[]) => void;
  uploadFiles: (files: File[]) => void;
}) {
  return (
    <FileManagerBlock
      title="组件资产库"
      data={response}
      adapter={toFileItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDeleteFiles={removeFiles}
      onUploadFilesChange={(items) =>
        uploadFiles(items.filter((item) => item.status === "ready").map((item) => item.file))
      }
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "文件上传与批量管理",
      description:
        "文件列表由示例状态持有：上传面板回调把新文件并入 data，SelectionBasket 删除回调从 data 中移除条目。",
      file: "file-manager-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动文件区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "file-manager-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入发布产物接口",
      description: "data 直接传入后端原始响应，adapter 转换为文件条目；formatDate 覆盖时间格式。",
      file: "file-manager-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "浮层阴影、反色浮舱与受控勾选",
      description:
        'variant="elevated"、basketVariant="inverted" 与 compact 组合，selectedIds 受控同步外部计数。',
      file: "file-manager-block/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "FileManagerBlockItem[] | TSource",
      defaultValue: "—",
      description:
        "文件条目：id、name、folder，可选 size（字节）与 updatedAt；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => FileManagerBlockItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为文件条目；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有文件为 success，无文件为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "区块主标题，同时作为区块的可访问名称。",
    },
    { name: "description", type: "ReactNode", defaultValue: "—", description: "区块副标题说明。" },
    {
      name: "variant",
      type: '"default" | "elevated" | "minimal"',
      defaultValue: '"default"',
      description: "容器外框与阴影层级变体。",
    },
    {
      name: "basketVariant",
      type: '"default" | "inverted" | "glass"',
      defaultValue: '"default"',
      description: "底部 SelectionBasket 批量操作浮舱风格。",
    },
    { name: "compact", type: "boolean", defaultValue: "false", description: "紧凑密度模式。" },
    {
      name: "selectedIds",
      type: "string[]",
      defaultValue: "—",
      description: "受控的已选文件 id。",
    },
    {
      name: "defaultSelectedIds",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始已选文件 id。",
    },
    {
      name: "activeFolder",
      type: "string | null",
      defaultValue: "—",
      description: "受控的目录筛选；null 表示全部。",
    },
    {
      name: "defaultActiveFolder",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始目录筛选。",
    },
    {
      name: "uploadOpen",
      type: "boolean",
      defaultValue: "—",
      description: "受控的上传面板展开状态。",
    },
    {
      name: "defaultUploadOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始上传面板展开状态。",
    },
    {
      name: "maxUploadFiles",
      type: "number",
      defaultValue: "4",
      description: "上传面板允许保留的最大文件数。",
    },
    {
      name: "uploadAdapter",
      type: "UploadAdapter",
      defaultValue: "—",
      description: "透传给内置 AnimatedFileUpload 的异步上传适配器。",
    },
    {
      name: "formatSize",
      type: "(bytes: number) => string",
      defaultValue: "1024 进位",
      description: "覆盖文件体积格式化。",
    },
    {
      name: "formatDate",
      type: "(value: Date | string | number) => string",
      defaultValue: "字符串原样，日期按运行环境格式",
      description: "覆盖更新时间格式化。",
    },
    {
      name: "labels",
      type: "Partial<FileManagerBlockLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案（标题、计数、上传按钮、表头、空视图、勾选名称、删除与状态文案等）。",
    },
    {
      name: "onSelectedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "勾选、全选、清空或筛选裁剪选中项时触发。",
    },
    {
      name: "onActiveFolderChange",
      type: "(folder: string | null) => void",
      defaultValue: "—",
      description: "切换目录筛选时触发。",
    },
    {
      name: "onUploadOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开或收起上传面板时触发。",
    },
    {
      name: "onUploadFilesChange",
      type: "(files: UploadFileItem[]) => void",
      defaultValue: "—",
      description: "上传面板文件列表变化时触发；提供时才渲染上传入口，由使用者把结果并入 data。",
    },
    {
      name: "onDeleteFiles",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "批量删除时触发，参数为删除的文件 id；未提供时不渲染删除按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "区块以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "目录筛选卡片使用 aria-pressed 声明激活态，每条文件复选框带独立 aria-label（可经 labels.selectFile 覆盖）。",
    "上传开关带 aria-expanded；选中数量变动由 SelectionBasket 的 aria-live 播报，空视图提供一键恢复筛选按钮。",
  ],
};
