/** 详情页内容选择器：按 framework 从 canonical React 或共享内核事实源选择预览、源码与提示词。 */
import type { ReactNode } from "react";
import { KernelPreview } from "@/detail/kernel-preview";
import { MissingFrameworkCard } from "@/detail/missing-framework-card";
import { DemoRenderer } from "@/gallery/demo-renderer";
import { KERNEL_PACKAGE } from "@/registry/framework-docs";
import type { FrameworkDoc } from "@/registry/framework-docs/types";
import type { FrameworkId } from "@/registry/framework-support";
import { entryKind, SECTION_BLOCK_SLUGS } from "@/registry/helpers";
import { installPrompt } from "@/registry/install-prompt";
import type { ComponentDoc } from "@/registry/registry.types";
import {
  highlightCode,
  readComponentSource,
  readWebComponentSource,
  type SourceDocument,
} from "@/registry/source";

const missingUsage = (component: ComponentDoc, framework: FrameworkId): string =>
  `// ${component.name} 的 ${framework} 用法尚未登记。\n// 这里不会回退展示 canonical React 示例。`;

const USAGE_FILE_NAME: Record<FrameworkId, string> = {
  react: "usage.tsx",
  web: "usage.html",
  vue: "usage.vue",
  svelte: "usage.svelte",
  solid: "usage.tsx",
  angular: "usage.ts",
};

export const detailUsage = async (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): Promise<{ fileName: string; code: string; html: string }> => {
  const code =
    framework === "react" ? component.usage : (kernel?.usage ?? missingUsage(component, framework));
  return { fileName: USAGE_FILE_NAME[framework], code, html: await highlightCode(code) };
};

/** 「源码」页签的内容：体积占详情页负载的大头，经 /code/<slug>/<framework> 静态 JSON 按需下载 */
export const detailSource = async (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): Promise<SourceDocument> => {
  if (framework === "react") return readComponentSource(component.registryName);
  if (kernel) return readWebComponentSource(kernel.sourceFiles);
  const code = "// 共享内核文档尚未登记，暂不展示可能误导的源码。";
  return { path: "", code, html: await highlightCode(code) };
};

export const detailPreview = (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): ReactNode => {
  const hero = component.specimens[0];
  if (framework === "react") return hero ? <DemoRenderer file={hero.file} /> : null;
  if (!kernel) return <MissingFrameworkCard title="预览" />;
  return <KernelPreview markup={kernel.markup} />;
};

export const detailDescription = (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): string =>
  framework === "react"
    ? component.description
    : (kernel?.summary ??
      `${component.name} 的共享 Web Components 内核版本。能力以 Attributes 与示例为准，不包含 canonical React 的全部视觉变体。`);

const frameworkPrompt = (component: ComponentDoc, kernel?: FrameworkDoc): string =>
  kernel
    ? `安装 ${KERNEL_PACKAGE}，在应用入口导入 ${kernel.importPath}，然后按当前文档中的 markup 使用 ${component.name} 的自定义元素。`
    : `查询 ${component.name} 的共享 Web Components 内核支持状态；不要假设 canonical React API 可直接跨框架使用。`;

export const detailPrompt = (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): string =>
  framework === "react" ? installPrompt(component) : frameworkPrompt(component, kernel);

export const isResponsiveDetail = (component: ComponentDoc): boolean => {
  const kind = entryKind(component);
  return (
    kind === "template" ||
    SECTION_BLOCK_SLUGS.has(component.slug) ||
    component.category === "blocks" ||
    component.category === "commerce" ||
    component.slug === "data-table" ||
    component.slug === "advanced-data-table"
  );
};
