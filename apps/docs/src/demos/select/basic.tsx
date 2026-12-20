"use client";

/**
 * 示例：Select 的受控单选、非受控多选、分组与清空行为。
 */
import { Select } from "@matt-ui/ui";
import { useState } from "react";
import { REGION_OPTIONS } from "./data";

const SelectBasic = () => {
  const [region, setRegion] = useState<string | null>("tokyo");
  return (
    <div className="flex w-full max-w-md flex-col gap-4 sm:flex-row">
      <Select
        label="部署区域"
        placeholder="选择区域"
        options={REGION_OPTIONS}
        value={region}
        onValueChange={setRegion}
        clearable
      />
      <Select
        multiple
        label="备份节点"
        placeholder="选择多个节点"
        options={REGION_OPTIONS}
        defaultValue={["singapore"]}
        maxTagCount={2}
        labels={{ selectedCount: (count) => `已选 ${count} 个节点` }}
      />
    </div>
  );
};

export default SelectBasic;
