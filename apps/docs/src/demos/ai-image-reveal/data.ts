export const REVEAL_ARTWORKS = [
  {
    id: "ceramic",
    label: "午后陶艺",
    badge: "1024×1024 · Portra 400",
    prompt: "洞石台面上的手作白陶花瓶与午后斜射窗影，暖沙胶片感",
    src: "/demos/ai-image-reveal/ceramic.jpg",
  },
  {
    id: "courtyard",
    label: "暖砂庭院",
    badge: "1024×1024 · Medium Format",
    prompt: "地中海暖石灰岩拱门与斜射午后阳光，克制建筑摄影美学",
    src: "/demos/ai-image-reveal/courtyard.jpg",
  },
  {
    id: "coast",
    label: "北欧晨雾海",
    badge: "1024×1024 · Classic Chrome",
    prompt: "清晨淡雾笼罩的北欧灰蓝峡湾与平静水面微光，胶片色调",
    src: "/demos/ai-image-reveal/coast.jpg",
  },
] as const;

export const REVEAL_ASPECT_PRESETS = [
  { id: "square", label: "1:1 正方", ratio: 1, badge: "1024 × 1024", width: "max-w-[280px]" },
  { id: "portrait", label: "3:4 竖版", ratio: 3 / 4, badge: "896 × 1152", width: "max-w-[230px]" },
  {
    id: "landscape",
    label: "4:3 横版",
    ratio: 4 / 3,
    badge: "1344 × 1008",
    width: "max-w-[360px]",
  },
] as const;

export const REVEAL_GALLERY_ITEMS = [
  {
    id: "dunes",
    src: "/demos/ai-image-reveal/dunes.jpg",
    alt: "日落暖砂沙丘",
    variant: "framed" as const,
    badge: "4:3 · Framed",
    prompt: "日落暖砂与绵延沙脊光影，美术馆实体装裱卡",
  },
  {
    id: "coast",
    src: "/demos/ai-image-reveal/coast.jpg",
    alt: "北欧静湖雾山",
    variant: "glass" as const,
    badge: "4:3 · Glass",
    prompt: "清晨薄雾山影与镜面海湾，通透毛玻璃浮框",
  },
] as const;
