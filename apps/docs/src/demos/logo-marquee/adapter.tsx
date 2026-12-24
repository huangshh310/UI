"use client";

import { LogoMarquee } from "@matt-ui/motion";

interface PartnerApiResponse {
  sectionTitle: string;
  items: readonly {
    slug: string;
    brand: string;
    accent: string;
    website: string;
  }[];
}

const EXTERNAL_PARTNERS: PartnerApiResponse = {
  sectionTitle: "云原生与基础设施生态集成",
  items: [
    { slug: "atlas", brand: "AtlasDB", accent: "#2563eb", website: "https://atlas.example.com" },
    { slug: "pulse", brand: "PulseMQ", accent: "#059669", website: "https://pulse.example.com" },
    { slug: "forge", brand: "ForgeCI", accent: "#ea580c", website: "https://forge.example.com" },
    { slug: "prism", brand: "PrismCDN", accent: "#7c3aed", website: "https://prism.example.com" },
    { slug: "orbit", brand: "OrbitKV", accent: "#0891b2", website: "https://orbit.example.com" },
    { slug: "quasar", brand: "QuasarAI", accent: "#db2777", website: "https://quasar.example.com" },
  ],
};

export default function LogoMarqueeAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[900px] py-8">
      <LogoMarquee
        data={EXTERNAL_PARTNERS}
        adapter={(source) => ({
          caption: source.sectionTitle,
          logos: source.items.map((item) => ({
            id: item.slug,
            name: item.brand,
            color: item.accent,
            href: item.website,
          })),
        })}
        rows={1}
        direction="right"
        speed={42}
        labels="below"
      />
    </div>
  );
}
