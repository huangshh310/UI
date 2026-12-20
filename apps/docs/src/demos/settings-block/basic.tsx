"use client";

import { SettingsBlock } from "@matt-ui/ui";
import { WORKSPACE_SETTINGS_DATA } from "./data";

export default function SettingsBlockBasicDemo() {
  return (
    <SettingsBlock
      title="工作区偏好设置"
      description="统一配置部署默认区域、成员权限与构建通知策略。"
      data={WORKSPACE_SETTINGS_DATA}
      defaultValue={{ region: "ap-northeast-1" }}
      onSave={() => {}}
    />
  );
}
