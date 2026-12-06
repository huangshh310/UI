/** canonical React 示例列表：每个 specimen 展示实时 React 预览与安装后源码。 */
import { SpecimenBlock } from "@/detail/specimen-block";
import { highlightSpecimen } from "@/registry/source";
import type { ComponentDoc } from "@/registry/registry.types";

export const ReactSpecimens = async ({
  component,
  responsive,
}: {
  component: ComponentDoc;
  responsive: boolean;
}) => {
  const codes = await Promise.all(
    component.specimens.map(({ file }) => highlightSpecimen(file, component.registryName)),
  );

  return (
    <section aria-labelledby="examples-title" className="flex flex-col gap-5">
      <h2 id="examples-title" className="px-1 text-lg font-semibold tracking-tight">
        示例
      </h2>
      {component.specimens.map(({ slug, name, description, Demo }, index) => (
        <SpecimenBlock
          key={slug}
          id={slug}
          name={name}
          description={description}
          preview={<Demo />}
          codeHtml={codes[index] ?? ""}
          responsive={responsive}
        />
      ))}
    </section>
  );
};
