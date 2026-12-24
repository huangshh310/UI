"use client";

import { AppDirectory } from "@matt-ui/motion";
import { APP_DIRECTORY_SAMPLE_DATA } from "./data";

export default function AppDirectoryClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <AppDirectory
        surface="classic"
        data={APP_DIRECTORY_SAMPLE_DATA}
        defaultConnectedIds={["pulse-chat", "code-hub"]}
        label="应用集成目录（Classic 风格）"
      />
    </div>
  );
}
