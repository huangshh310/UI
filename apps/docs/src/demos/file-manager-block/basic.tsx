"use client";

import { FileManagerBlock } from "@matt-ui/motion";
import { useState } from "react";
import { ASSET_FILES, mergeUploads } from "./data";

export default function FileManagerBlockBasicDemo() {
  const [files, setFiles] = useState(ASSET_FILES);

  return (
    <FileManagerBlock
      title="组件资产库"
      description="管理样式源码、清单与静态资源。"
      data={files}
      onUploadFilesChange={(uploads) => setFiles((prev) => mergeUploads(prev, uploads))}
      onDeleteFiles={(ids) => setFiles((prev) => prev.filter((f) => !ids.includes(f.id)))}
    />
  );
}
