"use client";

import { HeroBentoBlock } from "@matt-ui/ui";
import { LANDING_CMS_RESPONSE, toHeroBento } from "./data";

export default function HeroBentoBlockAdapterDemo() {
  return (
    <HeroBentoBlock
      variant="minimal"
      announcement="Enterprise Design System · 2026"
      headline="为多团队打造的统一组件底座与私有 Registry"
      subheadline="内建双主题对比度门禁、按需拆包策略与完整 TypeScript 源码所有权，开箱融入任意现代前端工程。"
      socialProof="来自 CMS 的客户背书"
      data={LANDING_CMS_RESPONSE}
      adapter={toHeroBento}
    />
  );
}
