import type { UploadAdapter } from "@matt-ui/motion";

export interface GalleryItem {
  id: string;
  name: string;
  meta: string;
  src: string;
}

export const SAMPLE_COVERS = [
  { label: "青瓷", src: "/demos/ai-image-reveal/ceramic.jpg" },
  { label: "海岸", src: "/demos/ai-image-reveal/coast.jpg" },
  { label: "庭院", src: "/demos/ai-image-reveal/courtyard.jpg" },
] as const;

export const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    name: "ceramic-glaze.jpg",
    meta: "3.2 MB · 2400×1800",
    src: "/demos/ai-image-reveal/ceramic.jpg",
  },
  {
    id: "g2",
    name: "courtyard-light.jpg",
    meta: "2.8 MB · 2400×1600",
    src: "/demos/ai-image-reveal/courtyard.jpg",
  },
];

export const EXTRA_GALLERY_ITEM: GalleryItem = {
  id: "g3",
  name: "coast-mist.jpg",
  meta: "2.4 MB · 2400×1600",
  src: "/demos/ai-image-reveal/coast.jpg",
};

export const demoUploadAdapter: UploadAdapter = (_file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    let pct = 0;
    const timer = setInterval(() => {
      if (signal.aborted) {
        clearInterval(timer);
        reject(new Error("已取消"));
        return;
      }
      pct = Math.min(100, pct + 25);
      onProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        resolve();
      }
    }, 120);
  });
