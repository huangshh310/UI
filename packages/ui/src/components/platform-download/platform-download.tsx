"use client";

/**
 * PlatformDownload：自动识别系统平台的应用下载区块，切换平台标签时按钮图文翻转更新，点击下载后依次点亮安装步骤。
 */
import { UxElement } from "../ux-element/index.js";
import { PLATFORM_DOWNLOAD_SPEC } from "./platform-download.data.js";
import type { PlatformDownloadProps } from "./platform-download.types.js";

export const PlatformDownload = (props: PlatformDownloadProps) => (
  <UxElement spec={PLATFORM_DOWNLOAD_SPEC} {...props} />
);
