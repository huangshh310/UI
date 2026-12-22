/** 组件详情页头部：层级面包屑、标题、当前事实描述与框架选择器。 */
import { FrameworkSelector } from "@/detail/framework-selector";
import type { FrameworkId } from "@/registry/framework-support";
import { entryCategoryLabel, entryKind, SECTION_META } from "@/registry/helpers";
import type { ComponentDoc } from "@/registry/registry.types";
import { IntentLink } from "@/site/intent-link";

export const ComponentHeader = ({
  component,
  framework,
  description,
}: {
  component: ComponentDoc;
  framework: FrameworkId;
  description: string;
}) => {
  const section = SECTION_META[entryKind(component)];
  const categoryLabel = entryCategoryLabel(component);

  return (
    <header>
      <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <IntentLink
          href={section.href}
          className="rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {section.label}
        </IntentLink>
        <span aria-hidden="true">/</span>
        <span>{categoryLabel}</span>
      </div>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{component.name}</h1>
      <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-5">
        <FrameworkSelector slug={component.slug} current={framework} />
      </div>
    </header>
  );
};
