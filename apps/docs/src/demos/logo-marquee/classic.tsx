"use client";

import { LogoMarquee } from "@matt-ui/motion";
import { LOGO_MARQUEE_SAMPLE_LOGOS } from "./data";

export default function LogoMarqueeClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[900px] py-10">
      <LogoMarquee
        variant="classic"
        caption="超过 120 家工程与设计团队在生产环境部署"
        logos={LOGO_MARQUEE_SAMPLE_LOGOS}
        rows={2}
        speed={34}
        gap={52}
        grayscale={false}
        labels="beside"
      />
    </div>
  );
}
