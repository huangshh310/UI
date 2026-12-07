"use client";

/**
 * 静态预渲染详情页的客户端框架视图切换器：
 * 通过 URL 查询参数 ?framework= 在构建期预渲染好的服务端节点槽位间即时切换，
 * 使 620 个组件详情页保持 100% SSG，无需在请求期动态运行 Shiki 高亮。
 */
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import type { FrameworkId } from "@/registry/framework-support";

interface FrameworkSwitcherProps {
  panels: Partial<Record<FrameworkId, ReactNode>>;
  fallback: ReactNode;
}

const FrameworkSwitcherInner = ({ panels, fallback }: FrameworkSwitcherProps) => {
  const params = useSearchParams();
  const requested = params.get("framework") as FrameworkId | null;
  if (requested && requested in panels && panels[requested]) {
    return <>{panels[requested]}</>;
  }
  return <>{fallback}</>;
};

export const FrameworkSwitcher = ({ panels, fallback }: FrameworkSwitcherProps) => (
  <Suspense fallback={fallback}>
    <FrameworkSwitcherInner panels={panels} fallback={fallback} />
  </Suspense>
);
