"use client";

/**
 * 示例：CheckboxGroup 的数组值与父级全选控制。
 */
import { CheckboxGroup } from "@matt-ui/ui";

export const CheckboxGroupBasic = () => (
  <CheckboxGroup
    aria-label="通知渠道"
    showParent
    defaultValue={["email"]}
    options={[
      { value: "email", label: "电子邮件", description: "账单与安全提醒" },
      { value: "sms", label: "短信", description: "仅发送关键通知" },
      { value: "push", label: "浏览器推送", description: "实时产品消息" },
    ]}
    className="max-w-sm"
  />
);
