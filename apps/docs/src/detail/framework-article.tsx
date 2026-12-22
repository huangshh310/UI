/**
 * 组件详情页正文（canonical React）：仅在 /components/[slug] 路由挂载。
 */
import { ComponentFooterNav } from "@/detail/component-footer-nav";
import { ComponentHeader } from "@/detail/component-header";
import { ComponentMain } from "@/detail/component-main";
import {
  DetailAccessibility,
  DetailApi,
  DetailInstall,
  DetailTypes,
} from "@/detail/detail-sections";
import {
  detailDescription,
  detailPrompt,
  detailUsage,
  isResponsiveDetail,
} from "@/detail/detail-selectors";
import { ReactSpecimens } from "@/detail/react-specimens";
import { DemoRenderer } from "@/gallery/demo-renderer";
import { entryKind } from "@/registry/helpers";
import type { ComponentDoc } from "@/registry/registry.types";

export const FrameworkArticle = async ({ component }: { component: ComponentDoc }) => {
  const usage = await detailUsage(component, "react");
  const responsive = isResponsiveDetail(component);
  const hero = component.specimens[0];
  const preview = hero ? <DemoRenderer file={hero.file} /> : null;

  return (
    <article className="flex min-w-0 flex-col gap-8">
      <ComponentHeader
        component={component}
        framework="react"
        description={detailDescription(component, "react")}
      />
      <ComponentMain
        key={`${component.slug}:react`}
        preview={preview}
        usage={usage}
        sourceUrl={`/code/${component.slug}/react`}
        prompt={detailPrompt(component, "react")}
        responsive={responsive}
        isTemplate={entryKind(component) === "template"}
      />
      <DetailInstall component={component} framework="react" />
      <DetailApi component={component} framework="react" />
      <DetailTypes component={component} framework="react" />
      <ReactSpecimens component={component} responsive={responsive} />
      <DetailAccessibility component={component} framework="react" />
      <ComponentFooterNav component={component} />
    </article>
  );
};
