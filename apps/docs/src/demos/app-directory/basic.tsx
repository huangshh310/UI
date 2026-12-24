"use client";

import { AppDirectory } from "@matt-ui/motion";
import { APP_DIRECTORY_SAMPLE_DATA } from "./data";

export default function AppDirectoryBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <AppDirectory data={APP_DIRECTORY_SAMPLE_DATA} label="应用集成目录（默认预览）" />
    </div>
  );
}
