"use client";

/**
 * 示例：AnimatedFileUpload 的拖拽上传、校验与模拟异步上传进度。
 */
import { AnimatedFileUpload } from "@matt-ui/motion";
import { demoUploadAdapter } from "./data";

export default function AnimatedFileUploadBasic() {
  return (
    <AnimatedFileUpload
      accept="image/*,.pdf,.md,.txt"
      maxSize={10 * 1024 * 1024}
      maxFiles={4}
      description="支持图片、PDF 或 Markdown，单文件上限 10 MB"
      uploadAdapter={demoUploadAdapter}
    />
  );
}
