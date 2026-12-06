"use client";

/**
 * FillProgressDownload：下载按钮点击后先化为进度条实时填充，完成后收缩成圆并绘制对勾再展开为已保存状态。
 */
import { UxElement } from "../ux-element/index.js";
import { FILL_PROGRESS_DOWNLOAD_SPEC } from "./fill-progress-download.data.js";
import type { FillProgressDownloadProps } from "./fill-progress-download.types.js";

export const FillProgressDownload = (props: FillProgressDownloadProps) => (
  <UxElement spec={FILL_PROGRESS_DOWNLOAD_SPEC} {...props} />
);
