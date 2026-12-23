import type { Metadata } from "next";
import { TemplatesDirectory } from "@/gallery/templates-directory";
import { TEMPLATE_ITEMS, toWorkbenchEntry } from "@/registry/registry";

export const metadata: Metadata = {
  title: "页面模板",
  description: "整页级应用骨架与多模态工作台模板，支持响应式视口预览与一键源码安装。",
};

const TemplatesPage = () => <TemplatesDirectory entries={TEMPLATE_ITEMS.map(toWorkbenchEntry)} />;

export default TemplatesPage;
