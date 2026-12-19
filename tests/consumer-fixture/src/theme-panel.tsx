/**
 * 一个主题下的全部基础与动效组件：所有变体、尺寸与状态。
 * 浅色与深色各渲染一份，测试与截图都以面板为单位。
 */
import {
  DragToConfirm,
  LiquidToggle,
  MagneticButton,
  MorphingButton,
  RerankList,
  StretchSwitch,
  type MorphingButtonStatus,
} from "@matt-ui/motion";
import { Badge, Button, Dialog, Tabs } from "@matt-ui/ui";
import { useState } from "react";
import { TEXT_SIZES, VARIANTS, type Theme } from "./constants";

/** 只含图标的按钮所用的示例图标 */
const SearchIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" strokeLinecap="round" />
  </svg>
);

const MotionRow = ({ onAction, onConfirm }: { onAction: () => void; onConfirm: () => void }) => {
  const [morphStatus, setMorphStatus] = useState<MorphingButtonStatus>("idle");
  const cycleMorph = () => {
    setMorphStatus("loading");
    setTimeout(() => setMorphStatus("success"), 150);
  };

  return (
    <div className="row">
      <MagneticButton onClick={onAction}>magnetic</MagneticButton>
      <MorphingButton status={morphStatus} onClick={cycleMorph} />
      <DragToConfirm
        label="slide to delete"
        confirmedLabel="deleted"
        autoResetDelay={0}
        onConfirm={onConfirm}
      />
      <LiquidToggle aria-label="notifications" />
      <StretchSwitch label="auto deploy" defaultChecked />
    </div>
  );
};

const researchQueries = [
  {
    id: "records",
    query: "数据存在哪里？",
    chunks: [
      { id: "view", title: "分析视图", similarity: 0.96, relevance: 0.43 },
      { id: "data", title: "原始记录", similarity: 0.77, relevance: 0.98 },
    ],
  },
];

const CompositeRow = ({ theme }: { theme: Theme }) => (
  <div className="row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
    <div className="row">
      <Badge variant="signal">Signal</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="destructive">Destructive</Badge>
    </div>
    <Tabs
      defaultValue="general"
      items={[
        { value: "general", label: "General", content: <p>{theme} general tab</p> },
        { value: "security", label: "Security", content: <p>{theme} security tab</p> },
      ]}
    />
    <Dialog
      title={`${theme} settings`}
      description="Consumer modal verification"
      trigger={<Button variant="outline">open {theme} dialog</Button>}
    >
      <p>{theme} modal body</p>
    </Dialog>
  </div>
);

export const ThemePanel = ({ theme }: { theme: Theme }) => {
  const [count, setCount] = useState(0);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const increment = () => setCount((previous) => previous + 1);

  return (
    <section data-testid={theme} data-theme={theme} className="panel" aria-label={`${theme} theme`}>
      <h2>{theme}</h2>
      <div className="row">
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} onClick={increment}>
            {variant}
          </Button>
        ))}
      </div>
      <div className="row">
        {TEXT_SIZES.map((size) => (
          <Button key={size} size={size} onClick={increment}>
            size {size}
          </Button>
        ))}
        <Button size="icon" variant="outline" aria-label="Search" onClick={increment}>
          <SearchIcon />
        </Button>
      </div>
      <div className="row">
        <Button disabled onClick={increment}>
          disabled
        </Button>
        <Button loading onClick={increment}>
          loading
        </Button>
        <Button variant="signal" loading onClick={increment}>
          loading signal
        </Button>
      </div>
      <MotionRow
        onAction={increment}
        onConfirm={() => setConfirmedCount((previous) => previous + 1)}
      />
      <CompositeRow theme={theme} />
      <RerankList autoPlay={false} queries={researchQueries} topK={1} />
      <output data-testid="count">{count}</output>
      <output data-testid="confirmed-count">{confirmedCount}</output>
    </section>
  );
};
