# 悦尚 ERP 统一组件库（yueshang-erp-ui）

> **一句话：悦尚智能 ERP 里所有按钮、下拉、日期、表格、弹窗、提示、图标，都在这里，只有这一份。**
> 以后 ERP 要做任何新页面、新模块，**直接从这儿拿现成的**，不要再自己写一套按钮、再复制一份日历。

- 版本：**v1.3.3**（2026-12-15）
- 在线演示（无需装任何东西直接看）：**https://lanelee20.github.io/yueshang-erp-ui-demo/**　｜　演示站仓库（公开）：`LaneLee20/yueshang-erp-ui-demo`
- 适用：悦尚智能 ERP（`amazon-cockpit`，正式版 8300 / 各分支工作树 8310~8315）
- 技术：纯 HTML + CSS + 原生 JavaScript，**零依赖**（不引 React/Vue/Tailwind，不加密码）
- 线上主页：https://github.com/LaneLee20/yueshang-erp-ui

---

## 一、为什么要有这个库

以前每个页面各写各的：

以下数字是 2026-12-14 用本仓库的 `ui-audit.py` 扫 114 个模板跑出来的实测值（不是估算）：

| 老问题 | 实测 |
| --- | --- |
| 同一个日历写了 **5 遍** | `price_all` / `production` / `sample_loan` / `ship_week` / `sku_report` 各有一整套 `renderDp / openDp / closeDp` + `.dp-grid` 样式 |
| 表格样式私有家族 **8 套 / 30 处** | `fin-tbl`（财务）、`fs-tbl`、`fr-tbl`、`rr-table`、`rq-tbl`、`fi-tbl`、`pd-*-tbl`、`pm-table` 各写各的分隔线、行高、悬停色 |
| 第二套弹窗 **29 处 / 2 个模板** | `perm.html` 自造 `pm-modal-*`、`um-modal-*`，宽高、头身脚、遮罩深浅都与 `.batch-modal` 不一致 |
| 行悬停色写死 **18 处 / 13 个模板** | `#fff8e1` 被直接写进 style，深浅不一；库里统一为 `var(--row-hl)` |
| 层级裸写 **4 处** | `kanban` / `kanban_sales` / `profit_calc` / `profit_total` 里 `z-index:9999`，和吸顶栏、灯箱互相打架 |
| 原生控件漏接管 **20 处 / 11 个模板** | 仍有裸 `<select>`（Windows 上又长又丑、盖不住浮层）与 `<input type="date">` |
| 按钮尺寸各页不一样 | 有的 30px、有的 32px、有的没圆角；编辑态该红的不红 |

组件库把这些一次性收口：**颜色、尺寸、层级、交互全部只有一个来源**，改一处全站同步。

---

## 二、30 秒接入

文件已经在 ERP 里了（`amazon-cockpit/app/static/ui/`）。**`base.html` 已经全局接入下面两行，老页面不用改任何东西就吃到组件库样式**；只有独立页面（不继承 base.html）才需要自己写：

```html
<link rel="stylesheet" href="/static/ui/yueshang-ui.css?v={{ app_version }}">
<link rel="stylesheet" href="/static/ui/yueshang-theme.css?v={{ app_version }}">
```

需要交互（下拉 / 日期 / 弹窗 / 提示）的**新页面**再加一行；老页面已有自己的脚本，**不要重复引 JS**，避免双绑定：

```html
<script src="/static/ui/yueshang-ui.js?v={{ app_version }}"></script>
```

### 自定义主题 & 一键替换 ERP（v1.3.0）

1. 在电脑上双击组件库文件夹里的 **`一键替换ERP.bat`**（ERP 文件夹 `amazon-cockpit\一键替换ERP.bat` 也放了一份）——它会启动本地服务 `http://127.0.0.1:8399` 并打开主题定制台 `customizer.html`。
2. 在定制台右侧改主色、背景、文字、状态色、圆角、按钮高度、字体，左侧 4 张预览卡**实时跟着变**（有 6 套预设可一键换肤）。
3. 满意后点右上角 **「一键替换 ERP」**：工具会先把当前 `app/static/ui/` 和 `base.html` 备份到 `amazon-cockpit/_版本备份/ui_sync_<时间>/`，再写入新主题与组件库，并核验 8300 已生效；**ERP 页面刷新即可看到新样子，无需重启服务**。
4. 想退回：`python tools/apply-to-erp.py --rollback <备份目录>`。
5. 不想启动服务也可以点「导出 theme.json」/「复制主题 CSS」手工放入 `app/static/ui/`。

命令行（不开界面）：

```bash
python tools/apply-to-erp.py            # 把组件库同步进 ERP（自动备份）
python tools/apply-to-erp.py --check    # 只检查
python tools/apply-to-erp.py --serve    # 起本地主题定制服务
```

**纯静态演示站**：`site/` 目录（落地页 + 组件演示 + 定制台 + 全部资源，无后端依赖），可整目录托管到 GitHub Pages 或任意静态空间；重建用 `python tools/build-site.py`。

然后照抄类名即可：

```html
<!-- 弹窗里的主按钮 -->
<button class="m-btn primary">保存</button>

<!-- 原生 select 加一个 data-pop，自动变成 iPad 风下拉（值还是原生 select 的值） -->
<select data-pop data-placeholder="请选择颜色">
  <option value=""></option>
  <option value="black">黑色</option>
</select>

<!-- 表格里的日期格 -->
<button class="cell-date" data-value="2026-12-14">
  <span class="cd-txt">2026-12-14</span>
  <svg class="cal-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
    <rect x="3.2" y="5" width="17.6" height="15.4" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>
  </svg>
</button>

<!-- 整张表 -->
<div class="ys-table-wrap">
  <table class="ys-table cell-selectable"> … </table>
</div>
```

局部刷新（Pjax / innerHTML 换块）之后补一句 `YS.init(新的根节点)` 就行，**重复调用不会重复绑定**。

---

## 三、组件清单

### 按钮（全站只有四档，禁止造第五种）

| 类名 | 用在哪 | 硬指标 |
| --- | --- | --- |
| `.m-btn.primary / .ghost / .plain / .danger` | 弹窗、表单、确认框 | 高 32px、圆角 9px、字号 13px |
| `.vm-cfg-btn` | 所有工具栏 | 高 30px、白底描边、`.editing` 自动转红＝保存 |
| `.ys-btn-primary` | 工具栏里最重要的那一个（同步/新增） | 苹果蓝实心 |
| `.row-edit / .row-save / .row-cancel / .row-del` | 表格操作列 | 高 24px，删除二次确认加 `.arm2` |
| `.filter-btn` + `.filter-menu` | 筛选按钮与菜单 | 白底描边，选中转蓝 |
| `.batch-btn` | 无底色图标按钮 | 必须显式 `hover` 背景，否则会被全局 `button:hover` 涂蓝块 |
| `.colcfg-btn` / `.ys-dl-btn` | 工具栏右上角齿轮 / 下载 | 30×30，`right:0` / `right:38px`，`top:0` |
| `.dv-seg` | 连体双按钮（生产单 / 退货记录） | 分段选中 `.cur` |

### 表单

| 组件 | 类名 / API | 说明 |
| --- | --- | --- |
| 输入框 | `.ys-input` / `.ys-textarea` | 圆角 13px，聚焦蓝色光圈 |
| 搜索组 | `.search-group` > `.search-sel` + `.search-input` + `.search-btn` | 三段拼成一体，中间不许留白缝 |
| 筛选器 | `.st-filters > .st-item > .st-lbl` + `.filter-btn` | 字段名在框外左侧 |
| 复选 | `.ys-ck`（15px）/ `.ys-ck-round`（iOS 圆形，列配置用） | — |

### 下拉 / 日期 / 时间（全站禁用原生控件）

| 组件 | 用法 | 说明 |
| --- | --- | --- |
| 下拉 `SelPop` | `<select data-pop>` | `data-placeholder` 占位、`data-search="1"` 带搜索框、`data-clearable` 可清空；**值仍是原生 select，后端零改动** |
| 枚举按钮 | `<button class="cell-select-btn" data-options="文字|图片|格式">` | 简单三选一，不用建 select |
| 日期 `DatePick` | `<button class="cell-date" data-value="YYYY-MM-DD">` 或 `YS.date(锚点,{value,onPick})` | 自绘 iOS 日历，周一开头，带「清除 / 今天」 |
| 时间 `TimePick` | `YS.time(锚点,{value:'09:30',onPick})` | 时 / 分两列滚动 |
| 时间段 | `.sd-range-wrap > .sd-range-btn` + `.sd-range-pop` | 双月历 + 左侧快捷（近 7 天 / 本月…） |

### 表格（一个类搞定全部铁律）

```html
<div class="ys-table-wrap">
  <table class="ys-table cell-selectable"><thead>…</thead><tbody>…</tbody></table>
</div>
```

已内置：

- 行悬停 / 点击常亮 **`#fff8e1`**（`.row-picked`），选中格 **`#f2f6fd`**，选中格悬停再深半档
- 可编辑格 `.ed` 只在编辑态浅蓝，不编辑保持白底
- 表头浅底 `--bg-2` + 文字 `#2f3644` + 深一档分隔线 `#d6dbe6`，吸顶
- 勾选列固定 38px，不随窗口拉伸
- **长内容绝不截断**（MSKU 这类必须完整显示）
- `disabled` 控件 `pointer-events:none`，保证点这一格仍能整行常亮 / 框选
- 框选整表禁划词，输入框与表头放开
- 冻结列 `.col-fixed`（含表头 z-index 处理）、列宽拖拽 `.th-resizer`、排序 `th.sortable`

### 工具栏 / 分页 / 批量条

| 组件 | 类名 | 铁律 |
| --- | --- | --- |
| 工具栏 | `.tbl-toolbar` | 宽度不够**整组换行**，按钮恒定尺寸绝不压扁；右侧留 78px 给齿轮+下载 |
| 分页 | `.pager` + `.pg-count / .pg-ps / .pg-btn / .pg-mid` | 条数在**右下角**，表格页工具栏不放「共 N 条」 |
| 跳页 | 自动 | `PagerJump` 给每个 `.pager` 补「跳第 N 页」 |
| 批量条 | `.batch-bar.on` + `.batch-sel-all / .batch-count / .batch-actions` | 选中 ≥1 条才出现 |

### 弹窗 / 提示 / 卡片 / 灯箱

| 组件 | 类名 / API |
| --- | --- |
| 标准弹窗 | `.batch-modal-bg.show > .batch-modal`（头 / 身 / 脚三段） |
| 确认框 | `YS.confirm(msg, onOk, {okText})` |
| 轻提示 | `YS.alert(msg)` |
| 列配置抽屉 | `.colcfg-bg.show > .colcfg-modal`（550px，显隐 / 排序 / 图钉冻结 / 模板） |
| 浮动提示 | `YS.toast('已保存')`，兼容老代码 `showToast()` |
| 卡片 / 宫格 | `.card` / `.card-table` / `.grid > .mod` |
| 徽章 / 状态点 | `.badge.red|green|amber|gray|soon`、`.dot` |
| 看图灯箱 | `YS.imgViewer.open(src, editFn, delFn)` |
| 口径气泡 | `th.col-th-tip` + `.col-tipbox`（表头悬停看这个数怎么算的） |

### 小部件（v1.2.0 新增：标签 / 头像 / 空状态 / 错误行 / 操作列）

这一组原来在 ERP 页面里各写一份（`.tag` 13 处、`.fm-err` 15 处、`.op-td` 14 处、`.mute` 4 处、`.chip` 4 处、空状态 2 处），数值一样却维护十几份。**其中 `.tag` / `.fm-err` / `.op-td` / `.mute` 与老页面同名同值，把页面里那段 CSS 删掉、不改成照样对。**

| 控件 | 类名 / 用法 |
| --- | --- |
| 状态标签 | `.tag`（默认灰）+ `.tag.blue` / `.tag.green` / `.tag.red` / `.tag.amber`，外层 `div.tagrow` |
| 可点小标签 | `.chip`、`.chip.is-on`（筛选、权限、快捷项） |
| 次要文字 | `.mute`（金额单位、括号说明、空值说明） |
| 表单错误行 | `.fm-err`（`min-height:16px`，报错不跳版）、`.fm-hint` 旁注 |
| 表格操作列 | `.op-td`（不换行 + 居中）、`.op-th`（表头留宽 186px） |
| 头像 | `.avatar`（34px 渐变圆，可点，hover 放大 1.06） |
| 批量文本域 | `.batch-textarea`（200px 高，focus 蓝框，用于批量粘 SKU） |
| 空状态 | `.ys-empty` + `.ys-empty-ic` / `.ys-empty-t` / `.ys-empty-s`；紧凑版 `.ys-empty-sm` |
| 空状态（JS） | `YS.empty('#box', '暂无数据', '换个筛选再试', 'i-bell')` |

### 侧边栏 / 标签栏（页面外壳）

- **侧边栏 `.ys-side`**：232px 宽、毛玻璃底、右侧一根细分隔线；里面依次是 `.ys-brand`（34px 渐变 logo + 双行标题）、`.ys-nav-cap`（分组小标题「经营」「财务」）、`.ys-nav-item`（图标 + 文字，`.is-active` 蓝底蓝字、`.is-open` 右侧箭头翻转、`.ys-nav-badge` 红色未读数）、`.ys-nav-sub`（二级项）、`.ys-nav-sep`（分隔线）、`.ys-nav-foot`（版本号）。`.is-collapsed` 一键收成 64px 只留图标，`.ys-side-edge` 是右侧拖动改宽的热区（配套 `is-fixed` 固定态）。
- **标签栏 `.ys-tabs`**：40px 高、吸顶、半透明白 + 模糊；`.ys-tab` 是 33px 圆角页签，`.is-active` 蓝字，`.ys-tab-x` 是关闭叉，`.ys-tabs-more` 放右侧「•••」，`.ys-tabs-sp` 是弹簧占位。
- **水滴滑块 `.ys-tabs-drop`**：浅蓝渐变滑块自动跟到当前页签下面，0.42s 回弹曲线。接一行 `YS.tabs(box)` 即可；点页签抛 `ys-tab` 事件、点 × 抛 `ys-tab-close`，业务只监听事件，不许自己去算滑块位置。

```html
<aside class="ys-side">
  <div class="ys-brand"><div class="ys-logo"><svg class="ys-ic"><use href="#i-home"></use></svg>
    <div><b>悦尚 ERP</b><span class="ys-logo-sub">YUESHANG</span></div></div></div>
  <nav class="ys-nav">
    <div class="ys-nav-cap">经营</div>
    <a class="ys-nav-item is-active"><svg class="ys-ic"><use href="#i-home"></use></svg><span>工作台</span></a>
    <a class="ys-nav-item"><svg class="ys-ic"><use href="#i-sku"></use></svg><span>产品</span></a>
  </nav>
  <div class="ys-nav-foot">v1.1.0</div>
</aside>
<div class="ys-tabs">
  <a class="ys-tab is-active"><span class="ys-tab-txt">工作台</span></a>
  <a class="ys-tab"><span class="ys-tab-txt">财务流水</span><i class="ys-tab-x">✕</i></a>
</div>
<script>YS.tabs(document.querySelector('.ys-tabs'));
document.addEventListener('ys-tab', function (e) { console.log('切到', e.detail.tab.textContent); });</script>
```

### 图标

`icons.svg` 里 **37 个**彩色渐变圆角方块图标（与 ERP 现有 `icons.html` 完全一致）：

```html
<svg class="ys-ic"><use href="#i-sku"></use></svg>
```

- 雪碧图容器必须有 `position:absolute;width:0;height:0;overflow:hidden`（`.ys-ic-sprite`）
- **绝对不能 `display:none`**，否则渐变失效、图标变白片
- 图标不要用 `color` 去染，颜色来自自带渐变

---

## 四、几条不许破的铁律

1. **禁止再造轮子**：新页面要按钮 / 下拉 / 日期 / 表格，先到这里找；这里没有再补进库里，不许页面内自己写一份。
2. **禁止改库里的裸标签规则**：本库刻意**不写** `button{} / input{}` 这种全局规则，就是为了接进老页面零副作用。谁的页面需要全局按钮糖，自己在页面里写，不许加进库。
3. **层级只能从刻度里挑**：`--z-sticky-bar:60`、`--z-sticky-open:90`、`--z-float:140`、`--z-modal:300`、`--z-modal-float:340`、`--z-drawer:520`、`--z-lightbox:1200`、`--z-sidebar:1300`、`--z-toast:1400`、`--z-tip:9999`。**禁止裸写 999 / 99999**。
4. **编辑态保存按钮一律红色**：`.vm-cfg-btn.editing / .iv-btn.editing / .row-save / .dvp-edit.on / .le-save` 已在库里统一。
5. **表格行悬停色只准 `var(--row-hl)`**，不许再写 `#fafafa`、`#fdf6e3` 这类近似值。
6. **手机端适配不碰桌面**：窄屏只换行、不缩放；手机专用节点必须默认 `display:none` 且不响应事件。

---

## 五、版本与发布

- 版本号写在本文件顶部、`yueshang-ui.css` / `yueshang-ui.js` 头部注释、`CHANGELOG.md`，三处必须一致。
- 每次发版：改版本号 → 补 `CHANGELOG.md` → `git commit` → `git tag vX.Y.Z` → 推送。
- **组件库唯一源在 ERP 仓库内**（`amazon-cockpit/app/static/ui/`），本仓库是发布镜像。改代码先改 ERP 那份，再同步过来，**不许反过来只改这里**。

## 六、目录

```
yueshang-ui.css     全站样式唯一来源（设计令牌 + 19 章组件）
yueshang-theme.css  主题覆盖（定制台 / 一键替换生成，改颜色就改它）
theme.json          主题数据（定制台读写）
yueshang-ui.js      交互唯一实现（SelPop / DatePick / TimePick / Toast / Modal / RowPick / PagerJump / ImgViewer / TabDrop / Empty）
icons.svg           37 个彩色渐变图标雪碧图
customizer.html     主题定制台（实时预览 + 导出 + 一键替换 ERP）
demo/index.html     全组件演示 + 说明书（也是验收页）
site/               纯静态演示站（落地页 + 演示 + 定制台，可托管 GitHub Pages）
site-landing.html   静态站落地页源文件
tools/apply-to-erp.py   一键替换 ERP / 本地主题服务（8399）/ 回滚
tools/build-site.py     重建 site/
一键替换ERP.bat     双击启动定制服务并打开定制台
MIGRATE.md          老页面收口清单（5 处日历 / 8 套私有表格 / 29 处二套弹窗，带行号与验收口径）
ui-audit.py         防「重复造轮子」自检器（扫模板，命中即报，可当出包卡口）
README.md           本文件
CHANGELOG.md        版本记录
AGENTS.md           本仓库的开发规矩
LICENSE             内部使用许可
```

## 七、许可

Copyright © 2026 LaneLee20 · 保留所有权利。

本仓库为版权人专有资产，**不是开源项目**。仅允许为查看公开演示页面而在线浏览；未经版权人事先书面许可，禁止复制、下载、修改、使用本组件库的源代码、样式、脚本与图标，禁止反向工程、反编译、反汇编、拆包或二次分发。版权人及其书面授权的悦尚智能 ERP 内部项目、内部人员可在授权范围内使用。详见 [`LICENSE`](LICENSE)。

## 本仓库同时充当「无令牌兜底镜像」

ERP 本地组件库丢失时，可直接从本仓库 raw 拉回五个文件（css / js / icons.svg / theme.css / theme.json），无需任何凭据：

`https://raw.githubusercontent.com/LaneLee20/yueshang-erp-ui-demo/main/<文件名>`
