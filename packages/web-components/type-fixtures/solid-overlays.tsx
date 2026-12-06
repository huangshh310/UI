/** Overlay 与数据表格控件的 JSX 消费方类型夹具。 */
const DialogPopoverControls = () => (
  <>
    <matt-dialog label="项目设置">
      <button
        type="button"
        data-trigger
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="settings-dialog"
      >
        打开设置
      </button>
      <dialog data-dialog id="settings-dialog" aria-label="项目设置">
        <div data-dialog-header>
          <h2 data-dialog-title>项目设置</h2>
          <button type="button" data-close aria-label="关闭对话框">
            ×
          </button>
        </div>
        <div data-dialog-body>
          <p>设置内容</p>
        </div>
      </dialog>
    </matt-dialog>
    <matt-popover label="更多操作">
      <button
        type="button"
        data-trigger
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="more-popup"
      >
        更多
      </button>
      {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- Popover 是非模态浮层，不能使用带模态语义的原生 dialog。 */}
      <div data-popup role="dialog" id="more-popup" aria-label="更多操作" hidden>
        <p data-popup-title>更多操作</p>
        <button type="button">复制链接</button>
      </div>
    </matt-popover>
  </>
);

const SelectControl = () => (
  <matt-select label="套餐" value="free" placeholder="选择套餐">
    <button
      type="button"
      data-trigger
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-controls="plan-listbox"
      aria-label="套餐"
    >
      <span data-value>免费版</span>
      <span data-icon aria-hidden="true">
        ⌄
      </span>
    </button>
    {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- 自定义弹层 listbox 不是原生 select，必须显式声明复合控件语义。 */}
    <div data-popup role="listbox" id="plan-listbox" aria-label="套餐" hidden>
      {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- matt-option 是自定义 option 元素，不能替换为原生 option。 */}
      <matt-option value="free" role="option" aria-selected="true" tabindex="-1">
        免费版
      </matt-option>
      {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- matt-option 是自定义 option 元素，不能替换为原生 option。 */}
      <matt-option value="pro" role="option" aria-selected="false" tabindex="-1">
        专业版
      </matt-option>
    </div>
  </matt-select>
);

const MenuControl = () => (
  <matt-menu label="项目操作">
    <button
      type="button"
      data-trigger
      aria-haspopup="menu"
      aria-expanded="false"
      aria-controls="project-menu"
    >
      操作
    </button>
    <div data-popup role="menu" id="project-menu" aria-label="项目操作" hidden>
      <matt-menu-item value="rename" role="menuitem" tabindex="-1">
        重命名
      </matt-menu-item>
      <matt-menu-item value="copy" role="menuitem" tabindex="-1">
        复制链接
      </matt-menu-item>
    </div>
  </matt-menu>
);

const ComboboxControl = () => (
  <matt-combobox label="技术栈" placeholder="搜索技术">
    <input
      data-input
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="false"
      aria-controls="tech-listbox"
      aria-label="技术栈"
      placeholder="搜索技术"
    />
    {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- 自定义弹层 listbox 不是原生 select，必须显式声明复合控件语义。 */}
    <div data-popup role="listbox" id="tech-listbox" aria-label="技术栈" hidden>
      {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- matt-option 是自定义 option 元素，不能替换为原生 option。 */}
      <matt-option id="tech-next" value="next" role="option" aria-selected="false">
        Next.js
      </matt-option>
      {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- matt-option 是自定义 option 元素，不能替换为原生 option。 */}
      <matt-option id="tech-vite" value="vite" role="option" aria-selected="false">
        Vite
      </matt-option>
      <div data-empty hidden>
        没有匹配项
      </div>
    </div>
  </matt-combobox>
);

const DataTableHeader = () => (
  <thead>
    <tr>
      <th data-select-header>
        <input type="checkbox" data-select-all aria-label="选择当前页全部行" />
      </th>
      <th data-column="name" data-align="left" aria-sort="none">
        <button type="button" data-sort="name">
          成员
        </button>
      </th>
      <th data-column="score" data-align="right" aria-sort="none">
        <button type="button" data-sort="score">
          评分
        </button>
      </th>
    </tr>
  </thead>
);

const DataTableBody = () => (
  <tbody>
    <tr data-row-id="1" aria-selected="false">
      <td data-select-cell>
        <input type="checkbox" data-select-row="1" aria-label="选择 Bart" />
      </td>
      <td data-key="name">Bart</td>
      <td data-key="score" data-align="right">
        95
      </td>
    </tr>
  </tbody>
);

const DataTablePagination = () => (
  <div data-pagination>
    <button type="button" data-prev disabled>
      上一页
    </button>
    <span data-page-status>1 / 1</span>
    <button type="button" data-next disabled>
      下一页
    </button>
  </div>
);

const DataTableControl = () => (
  <matt-data-table searchable selectable page-size={2} label="成员表">
    <div data-toolbar>
      <input data-search type="search" placeholder="搜索…" aria-label="搜索表格" />
    </div>
    <div data-table-container>
      <table data-table aria-label="成员表">
        <DataTableHeader />
        <DataTableBody />
      </table>
    </div>
    <DataTablePagination />
  </matt-data-table>
);

export const OverlayControls = () => (
  <>
    <DialogPopoverControls />
    <SelectControl />
    <MenuControl />
    <ComboboxControl />
    <DataTableControl />
  </>
);
