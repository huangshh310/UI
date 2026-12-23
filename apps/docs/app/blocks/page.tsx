import type { Metadata } from "next";
import { BlocksDirectory } from "@/gallery/blocks-directory";
import { BLOCK_ITEMS, toWorkbenchEntry } from "@/registry/registry";

export const metadata: Metadata = {
  title: "区块目录",
  description: "可直接复用的组合业务区块与交互场景模块，支持视口切换、源码查看与 CLI 一键安装。",
};

const BlocksPage = () => <BlocksDirectory entries={BLOCK_ITEMS.map(toWorkbenchEntry)} />;

export default BlocksPage;
