/**
 * Avatar 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { AvatarBasic } from "@/demos/avatar/basic";
import type { ComponentDoc } from "./registry.types";

export const AVATAR_DOC: ComponentDoc = {
  slug: "avatar",
  name: "Avatar",
  description: "用户或实体头像，图片不可用时回退到姓名缩写。",
  category: "display",
  registryName: "avatar",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Avatar } from "@/components/ui/avatar";

export function Demo() {
  return <Avatar name="Ada Lovelace" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "avatar-basic",
      name: "基本用法",
      description: "不同尺寸的头像与姓名缩写 fallback。",
      file: "avatar/basic.tsx",
      Demo: AvatarBasic,
    },
  ],
  api: [
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "用于图片替代文本与默认缩写。",
    },
    {
      name: "src / fallback",
      type: "string / ReactNode",
      defaultValue: "— / 姓名缩写",
      description: "图片地址与自定义回退内容。",
    },
  ],
  accessibility: ["图片替代文本默认使用 name；图片加载失败或未完成时保留可读 fallback。"],
};
