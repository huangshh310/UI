/**
 * 详情页「源码」页签的静态 JSON：{ path, code, html }。
 * 组件完整源码的高亮 HTML 占详情页负载的八成以上，改为页签首次打开时按需下载。
 */
import { detailSource } from "@/detail/detail-selectors";
import { frameworkDoc } from "@/registry/framework-docs";
import { supportedFrameworks } from "@/registry/framework-support";
import { COMPONENTS, findComponent } from "@/registry/registry";

interface RouteContext {
  params: Promise<{ slug: string; framework: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  COMPONENTS.flatMap(({ slug }) =>
    supportedFrameworks(slug).map((framework) => ({ slug, framework })),
  );

export const GET = async (_request: Request, { params }: RouteContext) => {
  const { slug, framework } = await params;
  const component = findComponent(slug);
  const supported = supportedFrameworks(slug).find((id) => id === framework);
  if (!component || !supported) return new Response("Not Found", { status: 404 });
  return Response.json(await detailSource(component, supported, frameworkDoc(slug, supported)));
};
