/** 详情页内容选择器：按 framework 从 canonical React 或共享内核事实源选择预览、源码与提示词。 */
import type { ReactNode } from "react";
import { KernelPreview } from "@/detail/kernel-preview";
import { MissingFrameworkCard } from "@/detail/missing-framework-card";
import { KERNEL_PACKAGE } from "@/registry/framework-docs";
import type { FrameworkDoc } from "@/registry/framework-docs/types";
import { supportedFrameworks, type FrameworkId } from "@/registry/framework-support";
import { entryKind, SECTION_BLOCK_SLUGS } from "@/registry/helpers";
import { installPrompt } from "@/registry/install-prompt";
import type { ComponentDoc } from "@/registry/registry.types";
import {
  highlightCode,
  highlightComponentSource,
  highlightWebComponentSource,
} from "@/registry/source";

const missingUsage = (component: ComponentDoc, framework: FrameworkId): string =>
  `// ${component.name} 的 ${framework} 用法尚未登记。\n// 这里不会回退展示 canonical React 示例。`;

export const highlightDetail = async (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): Promise<{ usageHtml: string; sourceHtml: string }> => {
  const usage =
    framework === "react" ? component.usage : (kernel?.usage ?? missingUsage(component, framework));
  const source =
    framework === "react"
      ? highlightComponentSource(component.registryName)
      : kernel
        ? highlightWebComponentSource(kernel.sourceFiles)
        : highlightCode("// 共享内核文档尚未登记，暂不展示可能误导的源码。");
  const [usageHtml, sourceHtml] = await Promise.all([highlightCode(usage), source]);
  return { usageHtml, sourceHtml };
};

export const detailPreview = (
  component: ComponentDoc,
  framework: FrameworkId,
  kernel?: FrameworkDoc,
): ReactNode => {
  const Hero = component.specimens[0]?.Demo;
  if (framework === "react") return Hero ? <Hero /> : null;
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

export const resolveFramework = (slug: string, requested?: FrameworkId): FrameworkId =>
  requested && supportedFrameworks(slug).includes(requested) ? requested : "react";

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
