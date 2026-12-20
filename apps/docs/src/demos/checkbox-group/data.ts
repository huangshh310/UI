/**
 * CheckboxGroup 示例数据：组件不内置任何选项，这里的数据只服务于展示站示例。
 */
import type { CheckboxGroupOption } from "@matt-ui/ui";

export const NOTIFY_CHANNELS: CheckboxGroupOption[] = [
  { value: "email", label: "电子邮件", description: "账单与安全提醒" },
  { value: "sms", label: "短信", description: "仅发送关键通知" },
  { value: "push", label: "浏览器推送", description: "实时产品消息" },
];
