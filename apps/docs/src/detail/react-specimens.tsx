/** canonical React 示例列表：每个 specimen 展示实时 React 预览、示例代码与它引用的 Demo 数据文件。 */
import { SpecimenBlock } from "@/detail/specimen-block";
import { DemoRenderer } from "@/gallery/demo-renderer";
import { readSpecimenFiles } from "@/registry/source";
import type { ComponentDoc } from "@/registry/registry.types";

export const ReactSpecimens = async ({
  component,
  responsive,
}: {
  component: ComponentDoc;
  responsive: boolean;
}) => {
  const files = await Promise.all(
    component.specimens.map(({ file }) => readSpecimenFiles(file, component.registryName)),
  );

  return (
    <section aria-labelledby="examples-title" className="flex flex-col gap-5">
      <h2 id="examples-title" className="px-1 text-lg font-semibold tracking-tight">
        示例
      </h2>
      {component.specimens.map(({ slug, name, description, file }, index) => (
        <SpecimenBlock
          key={slug}
          id={slug}
          name={name}
          description={description}
          preview={<DemoRenderer file={file} />}
          files={files[index] ?? []}
          responsive={responsive}
        />
      ))}
    </section>
  );
};
