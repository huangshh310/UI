"use client";

import { FoldersOverviewScreen, type FoldersOverviewScreenData } from "@matt-ui/screens";
import { RAW_DIRECTORY_SNAPSHOT, type RawDirectorySnapshot } from "./data";

const adaptDirectorySnapshot = (raw: RawDirectorySnapshot): FoldersOverviewScreenData => ({
  title: raw.spaceTitle,
  folders: raw.buckets.map((bucket, idx) => ({
    id: bucket.code,
    name: bucket.label,
    description: bucket.note,
    tone: bucket.isArchived ? "neutral" : idx === 0 ? "info" : "primary",
    fileCount: bucket.docs,
    updatedAt: bucket.modified,
    shared: bucket.isShared,
    recent: !bucket.isArchived,
    archived: bucket.isArchived,
  })),
  templates: raw.blueprints.map((bp) => ({
    id: bp.code,
    title: bp.name,
    category: bp.tag,
    tone: "success",
    fileCount: bp.files,
  })),
});

export default function FoldersOverviewScreenAdapterDemo() {
  return (
    <FoldersOverviewScreen
      data={RAW_DIRECTORY_SNAPSHOT}
      adapter={adaptDirectorySnapshot}
      labels={{
        createFolderAction: "新增资料目录",
        templatesHeading: "推荐目录蓝图",
      }}
    />
  );
}
