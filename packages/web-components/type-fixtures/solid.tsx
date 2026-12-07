/** Solid 消费方类型夹具：验证 Solid 2 JSX 能识别 matt-ui 自定义元素。 */
import { registerMattSolidElements } from "../src/solid.js";

void registerMattSolidElements();

import { OverlayControls } from "./solid-overlays.js";

const BasicControls = () => (
  <>
    <matt-button variant="secondary" loading={false} onClick={() => undefined}>
      保存
    </matt-button>
    <matt-input value="matt" placeholder="名称" onInput={() => undefined} />
    <matt-textarea value="多行" placeholder="说明" rows={4} />
    <matt-slider value={30} min={0} max={100} step={1} label="音量" />
    <matt-reasoning-effort variant="orbit" value="high" model-label="4.7" />
    <matt-checkbox checked onChange={() => undefined} />
    <matt-switch checked={false} />
    <matt-toggle pressed>加粗</matt-toggle>
  </>
);

const DisclosureControls = () => (
  <>
    <matt-accordion variant="card" indicator="chevron" onChange={() => undefined}>
      <matt-accordion-item value="one" open>
        <button
          type="button"
          data-trigger
          id="one-trigger"
          aria-expanded="true"
          aria-controls="one-panel"
          aria-label="第一项"
        >
          <span data-label>
            <span data-title>第一项</span>
            <span data-subtitle>副标题</span>
          </span>
        </button>
        <section data-panel id="one-panel" aria-labelledby="one-trigger">
          <div data-panel-body>第一项内容</div>
        </section>
      </matt-accordion-item>
    </matt-accordion>
    <matt-collapsible open>
      <button
        type="button"
        data-trigger
        id="advanced-trigger"
        aria-expanded="true"
        aria-controls="advanced-panel"
      >
        高级选项
      </button>
      <section data-panel id="advanced-panel" aria-labelledby="advanced-trigger">
        <div data-panel-body>内容</div>
      </section>
    </matt-collapsible>
  </>
);

const SelectionControls = () => (
  <>
    {" "}
    <matt-avatar name="Matt Chen" />
    <matt-meter value={65} max={100} label="存储用量" />
    <matt-radio-group value="pro" label="套餐">
      <matt-radio value="free">
        <label data-option>
          <input type="radio" name="plan" value="free" aria-label="免费版" />
          <span data-text>免费版</span>
        </label>
      </matt-radio>
      <matt-radio value="pro" checked>
        <label data-option>
          <input type="radio" name="plan" value="pro" checked aria-label="专业版" />
          <span data-text>专业版</span>
        </label>
      </matt-radio>
    </matt-radio-group>
  </>
);

const TabsControls = () => (
  <>
    {" "}
    <matt-tabs value="general">
      <matt-tab-list>
        <matt-tab value="general" selected>
          <button
            type="button"
            role="tab"
            id="general-tab"
            aria-selected="true"
            aria-controls="general-panel"
          >
            常规
          </button>
        </matt-tab>
        <matt-tab value="security">
          <button
            type="button"
            role="tab"
            id="security-tab"
            aria-selected="false"
            aria-controls="security-panel"
            tabindex="-1"
          >
            安全
          </button>
        </matt-tab>
      </matt-tab-list>
      <matt-tab-panel value="general" id="general-panel" aria-labelledby="general-tab">
        常规内容
      </matt-tab-panel>
      <matt-tab-panel value="security" id="security-panel" aria-labelledby="security-tab" hidden>
        安全内容
      </matt-tab-panel>
    </matt-tabs>
  </>
);

const CompositeControls = () => (
  <>
    <DisclosureControls />
    <SelectionControls />
    <TabsControls />
  </>
);

export const SolidUsage = () => (
  <form>
    <BasicControls />
    <CompositeControls />
    <OverlayControls />
  </form>
);
