"use client";

import { FolderDetailScreen, type FolderDetailScreenData } from "@matt-ui/screens";
import { RAW_FOLDER_PAYLOAD, type RawFolderPayload } from "./data";

const adaptFolderPayload = (raw: RawFolderPayload): FolderDetailScreenData => ({
  folderName: raw.folderTitle,
  description: raw.summary,
  breadcrumbs: raw.path.map((node) => ({ id: node.slug, label: node.title })),
  files: raw.entries.map((entry) => ({
    id: entry.uid,
    name: entry.filename,
    kind: entry.category,
    previewSummary: entry.excerpt,
    sizeLabel: entry.formattedSize,
    sizeBytes: entry.rawBytes,
    updatedAt: entry.modifiedAt,
    owner: entry.author,
  })),
});

export default function FolderDetailScreenAdapterDemo() {
  return (
    <FolderDetailScreen
      data={RAW_FOLDER_PAYLOAD}
      adapter={adaptFolderPayload}
      labels={{
        uploadFileAction: "导入文件",
        createFileAction: "创建规格",
      }}
    />
  );
}
