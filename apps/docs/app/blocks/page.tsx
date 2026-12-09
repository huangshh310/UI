/**
 * 区块目录页：集中呈现核心组合区块与 480 个交互区块，采用工作台式全宽卡片预览。
 */
import type { Metadata } from "next";
import { BlocksDirectory } from "@/gallery/blocks-directory";
import { recentComponentSlugs } from "@/registry/registry";

export const metadata: Metadata = {
  title: "区块目录",
  description: "可直接复用的组合业务区块与交互场景模块，支持视口切换、源码查看与 CLI 一键安装。",
};

const BlocksPage = () => {
  const recentSlugs = recentComponentSlugs();

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 md:px-9 md:pt-14">
      <header className="mb-7">
        <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] md:text-[42px]">
          区块目录
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          聚合核心组合区块与扩展交互模块，支持桌面 / 平板 / 移动视口切换、实时源码查看与 CLI
          源码分发。
        </p>
      </header>
      <BlocksDirectory recentSlugs={recentSlugs} />
    </div>
  );
};

export default BlocksPage;
