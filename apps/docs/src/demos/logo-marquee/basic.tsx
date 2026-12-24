"use client";

import { LogoMarquee } from "@matt-ui/motion";
import { LOGO_MARQUEE_SAMPLE_LOGOS } from "./data";

export default function LogoMarqueeBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[900px] py-12">
      <LogoMarquee
        caption="以下研发与产品团队正在使用"
        logos={LOGO_MARQUEE_SAMPLE_LOGOS}
        rows={2}
        speed={36}
        gap={56}
        labels="beside"
      />
    </div>
  );
}
