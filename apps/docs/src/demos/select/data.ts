/**
 * Select 示例数据：部署区域选项（业务数据由使用者提供）。
 */
import type { SelectOption } from "@matt-ui/ui";

export const REGION_OPTIONS: SelectOption[] = [
  { value: "tokyo", label: "东京", description: "ap-northeast-1", group: "亚洲" },
  { value: "singapore", label: "新加坡", description: "ap-southeast-1", group: "亚洲" },
  { value: "frankfurt", label: "法兰克福", description: "eu-central-1", group: "欧洲" },
  { value: "oregon", label: "俄勒冈", description: "us-west-2", group: "美洲" },
];
