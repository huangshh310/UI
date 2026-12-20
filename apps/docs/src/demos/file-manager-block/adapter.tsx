"use client";

import { FileManagerBlock } from "@matt-ui/motion";
import { useState } from "react";
import { RELEASE_ARTIFACTS, toFileItems, type ArtifactResponse } from "./data";

export default function FileManagerBlockAdapterDemo() {
  const [response, setResponse] = useState(RELEASE_ARTIFACTS);

  return (
    <FileManagerBlock
      title="发布产物"
      description="data 直接传入后端原始响应，adapter 转换为文件条目。"
      data={response}
      adapter={toFileItems}
      formatDate={(value) => new Date(value).toISOString().slice(0, 16).replace("T", " ")}
      onDeleteFiles={(ids) =>
        setResponse((prev): ArtifactResponse => ({
          artifacts: prev.artifacts.filter((row) => !ids.includes(row.key)),
        }))
      }
    />
  );
}
