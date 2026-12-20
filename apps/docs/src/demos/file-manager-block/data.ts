/**
 * FileManagerBlock 示例数据：文件条目与模拟的后端原始响应。
 */
import type { FileManagerBlockItem, UploadFileItem } from "@matt-ui/motion";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

/** 组件资产库 */
export const ASSET_FILES: FileManagerBlockItem[] = [
  {
    id: "1",
    name: "design-tokens.css",
    folder: "Token 主题",
    size: 18_432,
    updatedAt: "2 分钟前",
  },
  {
    id: "2",
    name: "registry.json",
    folder: "Registry 清单",
    size: 43_008,
    updatedAt: "15 分钟前",
  },
  {
    id: "3",
    name: "component-roadmap.md",
    folder: "架构文档",
    size: 11_264,
    updatedAt: "1 小时前",
  },
];

/** 设计资产与归档包 */
export const MEDIA_FILES: FileManagerBlockItem[] = [
  {
    id: "m1",
    name: "hero-spotlight.svg",
    folder: "品牌视觉",
    size: 24_576,
    updatedAt: minutesAgo(3),
  },
  {
    id: "m2",
    name: "release-notes-v2.md",
    folder: "发布日志",
    size: 9_216,
    updatedAt: minutesAgo(20),
  },
  {
    id: "m3",
    name: "design-system-kit.zip",
    folder: "品牌视觉",
    size: 4_404_019,
    updatedAt: minutesAgo(120),
  },
];

/** 后端返回的原始结构：字段命名由后端决定 */
export interface ArtifactResponse {
  artifacts: {
    key: string;
    filename: string;
    bucket: string;
    bytes: number;
    modified_at: string;
  }[];
}

export const RELEASE_ARTIFACTS: ArtifactResponse = {
  artifacts: [
    {
      key: "r1",
      filename: "matt-ui-ui-0.4.0.tgz",
      bucket: "npm 产物",
      bytes: 65_536,
      modified_at: "2026-12-20T09:30:00Z",
    },
    {
      key: "r2",
      filename: "matt-ui-motion-0.4.0.tgz",
      bucket: "npm 产物",
      bytes: 38_912,
      modified_at: "2026-12-20T09:25:00Z",
    },
    {
      key: "r3",
      filename: "axe-audit-report.json",
      bucket: "门禁报告",
      bytes: 19_456,
      modified_at: "2026-12-19T18:12:00Z",
    },
  ],
};

export const toFileItems = (res: ArtifactResponse): FileManagerBlockItem[] =>
  res.artifacts.map((row) => ({
    id: row.key,
    name: row.filename,
    folder: row.bucket,
    size: row.bytes,
    updatedAt: new Date(row.modified_at),
  }));

/** 把上传面板中已就绪的文件并入文件列表（示例：归入「新上传」目录） */
export const mergeUploads = (
  files: FileManagerBlockItem[],
  uploads: UploadFileItem[],
): FileManagerBlockItem[] => {
  const known = new Set(files.map((f) => f.id));
  const added = uploads
    .filter((u) => u.status !== "error" && !known.has(u.id))
    .map((u) => ({
      id: u.id,
      name: u.name,
      folder: "新上传",
      size: u.size,
      updatedAt: new Date(),
    }));
  return [...added, ...files];
};
