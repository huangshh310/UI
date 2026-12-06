"use client";

/**
 * 示例：Select 的单选、多选、分组与清空行为。
 */
import { Select } from "@matt-ui/ui";

const REGIONS = [
  { value: "tokyo", label: "东京", description: "ap-northeast-1", group: "亚洲" },
  { value: "singapore", label: "新加坡", description: "ap-southeast-1", group: "亚洲" },
  { value: "frankfurt", label: "法兰克福", description: "eu-central-1", group: "欧洲" },
  { value: "oregon", label: "俄勒冈", description: "us-west-2", group: "美洲" },
];

export const SelectBasic = () => (
  <div className="flex w-full max-w-md flex-col gap-4 sm:flex-row">
    <Select label="部署区域" placeholder="选择区域" options={REGIONS} clearable />
    <Select
      multiple
      label="备份节点"
      placeholder="选择多个节点"
      options={REGIONS}
      maxTagCount={2}
    />
  </div>
);
