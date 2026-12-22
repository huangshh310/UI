/**
 * 组件详情页下方各示例「代码」页签的静态 JSON：{ [specimenSlug]: SpecimenFile[] }。
 * 示例默认处于「预览」页签，将多文件 Shiki 高亮 HTML 剥离出首屏 RSC 负载，
 * 使详情页切换体积下降 85% 以上，并在首次悬停或打开「代码」页签时按需加载。
 */
import { COMPONENTS, findComponent } from "@/registry/registry";
import { readSpecimenFiles, type SpecimenFile } from "@/registry/source";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => COMPONENTS.map(({ slug }) => ({ slug }));

export const GET = async (_request: Request, { params }: RouteContext) => {
  const { slug } = await params;
  const component = findComponent(slug);
  if (!component) return new Response("Not Found", { status: 404 });

  const entries = await Promise.all(
    component.specimens.map(async (specimen): Promise<[string, SpecimenFile[]]> => [
      specimen.slug,
      await readSpecimenFiles(specimen.file, component.registryName),
    ]),
  );
  return Response.json(Object.fromEntries(entries));
};
