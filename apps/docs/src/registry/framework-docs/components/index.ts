/** 合并各业务域的共享内核文档，形成 slug -> 文档的单一查询表。 */
import type { WebComponentKernelSlug } from "@/registry/framework-support";
import type { KernelComponentDoc } from "../types";
import { accordionDoc } from "./accordion";
import { dataTableDocs } from "./data-table";
import { disclosureNavigationDocs } from "./disclosure-navigation";
import { inputDocs } from "./inputs";
import { overlayDocs } from "./overlays";
import { compositionDocs } from "./composition";
import { displayDocs } from "./display";
import { primitiveDocs } from "./primitives";
import { reasoningEffortDoc } from "./reasoning-effort";

export const KERNEL_COMPONENT_DOCS: Record<WebComponentKernelSlug, KernelComponentDoc> = {
  accordion: accordionDoc,
  "reasoning-effort": reasoningEffortDoc,
  ...primitiveDocs,
  ...displayDocs,
  ...compositionDocs,
  ...inputDocs,
  ...disclosureNavigationDocs,
  ...overlayDocs,
  ...dataTableDocs,
};
