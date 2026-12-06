/** Solid 消费方类型夹具：验证 Solid 2 JSX 能识别 matt-ui 自定义元素。 */
import { registerMattSolidElements } from "../src/solid.js";

void registerMattSolidElements();

const BasicControls = () => (
  <>
    <matt-button variant="secondary" loading={false} onClick={() => undefined}>
      保存
    </matt-button>
    <matt-input value="matt" placeholder="名称" onInput={() => undefined} />
    <matt-textarea value="多行" placeholder="说明" rows={4} />
    <matt-slider value={30} min={0} max={100} step={1} label="音量" />
    <matt-checkbox checked onChange={() => undefined} />
    <matt-switch checked={false} />
    <matt-toggle pressed>加粗</matt-toggle>
  </>
);

const CompositeControls = () => (
  <>
    <matt-collapsible open>
      <span slot="trigger">高级选项</span>
      <p>内容</p>
    </matt-collapsible>
    <matt-avatar name="Matt Chen" />
    <matt-meter value={65} max={100} label="存储用量" />
    <matt-radio-group value="pro" label="套餐">
      <matt-radio value="free">免费版</matt-radio>
      <matt-radio value="pro">专业版</matt-radio>
    </matt-radio-group>
    <matt-tabs value="general">
      <matt-tab-list>
        <matt-tab value="general">常规</matt-tab>
        <matt-tab value="security">安全</matt-tab>
      </matt-tab-list>
      <matt-tab-panel value="general">常规内容</matt-tab-panel>
      <matt-tab-panel value="security">安全内容</matt-tab-panel>
    </matt-tabs>
  </>
);

const OverlayControls = () => (
  <>
    <matt-dialog label="项目设置">
      <button slot="trigger">打开设置</button>
      <span slot="title">项目设置</span>
      <p>设置内容</p>
    </matt-dialog>
    <matt-popover label="更多操作">
      <button slot="trigger">更多</button>
      <button>复制链接</button>
    </matt-popover>
    <matt-select label="套餐" value="free" placeholder="选择套餐">
      <matt-option value="free">免费版</matt-option>
      <matt-option value="pro">专业版</matt-option>
    </matt-select>
    <matt-menu label="项目操作">
      <button slot="trigger">操作</button>
      <matt-menu-item value="rename">重命名</matt-menu-item>
      <matt-menu-item value="copy">复制链接</matt-menu-item>
    </matt-menu>
    <matt-combobox label="技术栈" placeholder="搜索技术">
      <matt-option value="next">Next.js</matt-option>
      <matt-option value="vite">Vite</matt-option>
    </matt-combobox>
    <matt-data-table searchable selectable page-size={2} label="成员表">
      <matt-data-column key="name" header="成员" sortable />
      <matt-data-column key="score" header="评分" sortable align="right" />
      <matt-data-row id="1">
        <matt-data-cell key="name">Bart</matt-data-cell>
        <matt-data-cell key="score">95</matt-data-cell>
      </matt-data-row>
    </matt-data-table>
  </>
);

export const SolidUsage = () => (
  <form>
    <BasicControls />
    <CompositeControls />
    <OverlayControls />
  </form>
);
