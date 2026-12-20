/**
 * 组件详情页（React canonical）：构建期静态预渲染。
 * 其余框架的内核页位于 [framework] 子路由，各自只携带本框架的内容。
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FrameworkArticle } from "@/detail/framework-article";
import { COMPONENTS, findComponent } from "@/registry/registry";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** 全部详情页在构建期静态预渲染；禁止动态写入 route-cache，避免大小写不敏感文件系统上误访大写路径污染静态缓存 */
export const dynamicParams = false;

export const generateStaticParams = () => COMPONENTS.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const component = findComponent((await params).slug);
  return component ? { title: component.name, description: component.description } : {};
};

const ComponentPage = async ({ params }: PageProps) => {
  const component = findComponent((await params).slug);
  if (!component) notFound();
  return <FrameworkArticle component={component} framework="react" />;
};

export default ComponentPage;
