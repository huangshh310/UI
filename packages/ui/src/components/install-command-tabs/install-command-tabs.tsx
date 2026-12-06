"use client";

/**
 * InstallCommandTabs：包管理器安装命令选项卡，切换时滑块跟随且仅渐变重写差异字符，复制后展开后续引导代码。
 */
import { UxElement } from "../ux-element/index.js";
import { INSTALL_COMMAND_TABS_SPEC } from "./install-command-tabs.data.js";
import type { InstallCommandTabsProps } from "./install-command-tabs.types.js";

export const InstallCommandTabs = (props: InstallCommandTabsProps) => (
  <UxElement spec={INSTALL_COMMAND_TABS_SPEC} {...props} />
);
