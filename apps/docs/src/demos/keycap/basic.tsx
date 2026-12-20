/**
 * 示例：Keycap 静态展示。
 * 符号键、字母键与词键混排；三个尺寸阶梯的帽面保持正方形、词键按内容加宽。
 */
import { Keycap } from "@matt-ui/ui";

const KeycapBasic = () => (
  <div className="flex flex-col items-center gap-6">
    <div className="flex flex-wrap items-end justify-center gap-3">
      <Keycap>⌘</Keycap>
      <Keycap>⇧</Keycap>
      <Keycap>K</Keycap>
      <Keycap>Space</Keycap>
      <Keycap>Ctrl</Keycap>
    </div>
    <div className="flex flex-wrap items-end justify-center gap-3">
      <Keycap size="sm">Esc</Keycap>
      <Keycap size="md">Tab</Keycap>
      <Keycap size="lg">⏎</Keycap>
    </div>
    <span className="text-xs text-muted-foreground">sm / md / lg 尺寸阶梯</span>
  </div>
);

export default KeycapBasic;
