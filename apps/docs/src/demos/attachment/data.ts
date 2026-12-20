export interface AttachmentSample {
  id: string;
  name: string;
  meta?: string;
  image?: string;
  alt?: string;
  ext?: string;
}

export const BASIC_ATTACHMENTS: AttachmentSample[] = [
  {
    id: "fig",
    name: "品牌空间系统.fig",
    meta: "14.8 MB · Figma 画布",
    ext: "fig",
  },
  {
    id: "photo",
    name: "陶瓷釉面样张.jpg",
    meta: "3.2 MB · 2400×1800",
    image: "/demos/ai-image-reveal/ceramic.jpg",
    alt: "陶瓷釉面样张",
  },
];

export const POLAROID_ATTACHMENTS: AttachmentSample[] = [
  {
    id: "coast",
    name: "海岸线光影.jpg",
    meta: "2.8 MB · 照片参考",
    image: "/demos/ai-image-reveal/coast.jpg",
    alt: "海岸线光影",
  },
  {
    id: "courtyard",
    name: "中庭材质板.jpg",
    meta: "4.1 MB · 空间样张",
    image: "/demos/ai-image-reveal/courtyard.jpg",
    alt: "中庭材质板",
  },
  {
    id: "spec",
    name: "视觉提案_v4.pdf",
    meta: "6.4 MB · 28 页",
    ext: "pdf",
  },
];

export const COMPOSER_INITIAL_CHIPS: AttachmentSample[] = [
  { id: "1", name: "coast-ref.jpg", image: "/demos/ai-image-reveal/coast.jpg" },
  { id: "2", name: "tokens.css", ext: "css" },
  { id: "3", name: "brand-brief.pdf", ext: "pdf" },
];

export const COMPOSER_EXTRA_CHIPS: AttachmentSample[] = [
  { id: "4", name: "courtyard.jpg", image: "/demos/ai-image-reveal/courtyard.jpg" },
  { id: "5", name: "motion-curve.json", ext: "json" },
];

export interface PickedFileSample {
  id: string;
  name: string;
  sizeLabel: string;
  ext: string;
}

export const INITIAL_PICKED_FILES: PickedFileSample[] = [
  { id: "sample-1", name: "studio-palette.json", sizeLabel: "12 KB", ext: "json" },
];
