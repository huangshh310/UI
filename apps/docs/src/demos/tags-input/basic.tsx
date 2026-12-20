"use client";

/**
 * 示例：TagsInput 添加、删除、清空与数量上限。
 */
import { TagsInput } from "@matt-ui/ui";

const TagsInputBasic = () => (
  <div className="flex w-full max-w-md flex-col gap-4">
    <TagsInput
      label="技能"
      description="按 Enter 或逗号添加，空输入时退格删除最后一项。"
      defaultValue={["react", "typescript"]}
      max={5}
      clearable
    />
  </div>
);

export default TagsInputBasic;
