import { BlockedOnYou, type BlockedSpan } from "@matt-ui/ui";

const agents = [
  { id: "reviewer", name: "审校助手" },
  { id: "publisher", name: "发布助手", color: "var(--ui-success)" },
];
const at = (minute: number) => new Date(2026, 11, 11, 14, minute);
const spans: BlockedSpan[] = [
  {
    id: "check",
    agent: "reviewer",
    kind: "work",
    title: "校对更新日志",
    start: at(0),
    end: at(14),
  },
  {
    id: "approve",
    agent: "reviewer",
    kind: "wait",
    title: "确认版本号",
    ask: "本次更新是否按次版本发布？",
    start: at(14),
    end: at(39),
  },
  {
    id: "final",
    agent: "reviewer",
    kind: "work",
    title: "整理发布说明",
    start: at(39),
    end: at(52),
  },
  {
    id: "preview",
    agent: "publisher",
    kind: "work",
    title: "生成预览站",
    start: at(4),
    end: at(25),
  },
  {
    id: "release",
    agent: "publisher",
    kind: "wait",
    title: "确认上线",
    ask: "文档预览已生成，是否发布？",
    start: at(25),
    end: at(52),
  },
  { id: "live", agent: "publisher", kind: "work", title: "发布", start: at(52), end: at(58) },
];
const data = { agents, spans };

export default function BlockedOnYouHistory() {
  return (
    <BlockedOnYou
      className="mx-auto max-w-[760px]"
      title="发布复盘"
      data={data}
      from={at(0)}
      to={at(60)}
      now={at(90)}
    />
  );
}
