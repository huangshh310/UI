"use client";

/**
 * 示例：Switch 的标签、说明与默认开启状态。
 */
import { Switch } from "@matt-ui/ui";

const SwitchBasic = () => (
  <div className="flex flex-col gap-3">
    <Switch label="自动保存" description="编辑停止后立即同步修改" defaultChecked />
    <Switch label="公开工作区" description="团队成员外的访客也可以查看" />
  </div>
);

export default SwitchBasic;
