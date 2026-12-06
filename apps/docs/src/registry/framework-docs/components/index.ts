/** 合并各业务域的共享内核文档，形成 slug -> 文档的单一查询表。 */
import type { WebComponentKernelSlug } from "@/registry/framework-support";
import type { KernelComponentDoc } from "../types";
import { accordionDoc } from "./accordion";
import { dataTableDocs } from "./data-table";
import { disclosureNavigationDocs } from "./disclosure-navigation";
import { inputDocs } from "./inputs";
import { overlayDocs } from "./overlays";
import { primitiveDocs } from "./primitives";

export const KERNEL_COMPONENT_DOCS: Record<WebComponentKernelSlug, KernelComponentDoc> = {
  accordion: accordionDoc,
  ...primitiveDocs,
  ...inputDocs,
  ...disclosureNavigationDocs,
  ...overlayDocs,
  ...dataTableDocs,
};
