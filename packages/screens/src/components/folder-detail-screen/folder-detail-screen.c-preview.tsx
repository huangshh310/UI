"use client";

/**
 * FolderDetailScreen 文件缩略图部件，复用 FileType 组件渲染带扩展名徽标的折角文档图。
 */
import { FileType, getFileType } from "@matt-ui/ui/file-type";
import { isSafeFolderDetailUrl } from "./folder-detail-screen.a-model.js";
import type {
  FolderDetailFileItem,
  FolderDetailFileKind,
  FolderDetailScreenLabels,
} from "./folder-detail-screen.types.js";
import { folderDetailPreviewSurfaceClass } from "./folder-detail-screen.variants.js";

const fallbackExtensionForKind = (kind: FolderDetailFileKind): string => {
  if (kind === "sheet") return "xlsx";
  if (kind === "slide") return "pptx";
  if (kind === "image") return "png";
  if (kind === "code") return "ts";
  if (kind === "archive") return "zip";
  return "docx";
};

const resolveFileTypeToken = (file: FolderDetailFileItem): string => {
  const detected = getFileType(file.name);
  return detected && detected !== "empty" ? detected : fallbackExtensionForKind(file.kind);
};

export interface FolderDetailFilePreviewProps {
  file: FolderDetailFileItem;
  labels: FolderDetailScreenLabels;
}

export const FolderDetailFilePreview = ({ file }: FolderDetailFilePreviewProps) => {
  const safeThumb = isSafeFolderDetailUrl(file.thumbnailUrl) ? file.thumbnailUrl : undefined;
  return (
    <div data-slot="folder-detail-preview" className={folderDetailPreviewSurfaceClass}>
      {safeThumb ? (
        <img src={safeThumb} alt="" aria-hidden="true" className="size-full object-cover" />
      ) : (
        <span aria-hidden="true" className="inline-flex">
          <FileType type={resolveFileTypeToken(file)} size="lg" />
        </span>
      )}
    </div>
  );
};
