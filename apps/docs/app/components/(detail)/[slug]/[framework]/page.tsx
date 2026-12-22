/**
 * 组件详情页（共享 Web Components 内核的各框架视图）：构建期静态预渲染。
 * 旧地址 /components/<slug>?framework=<id> 由 next.config.ts 重定向到这里。
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KernelFrameworkArticle } from "@/detail/kernel-framework-article";
import { FRAMEWORKS, supportedFrameworks, type FrameworkId } from "@/registry/framework-support";
import { COMPONENTS, findComponent } from "@/registry/registry";

interface PageProps {
  params: Promise<{ slug: string; framework: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () =>
  COMPONENTS.flatMap(({ slug }) =>
    supportedFrameworks(slug)
      .filter((framework) => framework !== "react")
      .map((framework) => ({ slug, framework })),
  );

const resolve = async (params: PageProps["params"]) => {
  const { slug, framework } = await params;
  const component = findComponent(slug);
  const supported = supportedFrameworks(slug).find(
    (id): id is Exclude<FrameworkId, "react"> => id !== "react" && id === framework,
  );
  return component && supported ? { component, framework: supported } : null;
};

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const resolved = await resolve(params);
  if (!resolved) return {};
  const label = FRAMEWORKS.find(({ id }) => id === resolved.framework)?.label;
  return {
    title: `${resolved.component.name} · ${label}`,
    description: resolved.component.description,
  };
};

const FrameworkPage = async ({ params }: PageProps) => {
  const resolved = await resolve(params);
  if (!resolved) notFound();
  return <KernelFrameworkArticle component={resolved.component} framework={resolved.framework} />;
};

export default FrameworkPage;
