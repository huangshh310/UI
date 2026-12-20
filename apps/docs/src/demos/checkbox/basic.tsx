"use client";

/**
 * 示例：Checkbox 的标签、说明、半选与错误状态。
 */
import { Checkbox } from "@matt-ui/ui";

const CheckboxBasic = () => (
  <div className="flex flex-col gap-3">
    <Checkbox label="接收产品更新" description="每月最多一封邮件" defaultChecked />
    <Checkbox label="我已阅读服务条款" error="请先同意服务条款" />
  </div>
);

export default CheckboxBasic;
