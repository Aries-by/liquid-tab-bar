# Liquid Tab Bar

零依赖的**液态玻璃底部导航栏**，一个文件即插即用。支持点击切换、**按住底栏左右滑动选择**、SVG 折射与色散、弹簧镜片拉伸回弹，带键盘方向键与完整的无障碍属性。

> A zero-dependency liquid-glass bottom tab bar Web Component with SVG refraction, chromatic dispersion, spring physics and press-and-drag scrubbing.

演示页：[`index.html`](./index.html)（直接浏览器打开，或部署到任意静态页）

---

## 特性

- **液态玻璃质感**：`backdrop-filter` + SVG 滤镜实现底栏磨砂、镜片折射与 RGB 色散
- **按住即滑**：触碰底栏立即进入选择状态，无需长按；镜片按手指位移 1:1 跟手
- **滑过即预览，松手才切换**：滑过栏目实时高亮；滑回原栏目松手不切换、不重置滚动
- **弹簧物理**：移动带惯性回弹，速度越快镜片横向拉伸越明显
- **点击 / 触摸 / 鼠标 / 键盘**全部支持，方向键 `←` `→` `Home` `End` 可切换栏目
- **零依赖**：原生 JS + Shadow DOM，单文件 `liquid-tab-bar.js`，样式完全隔离
- **可主题化**：`accent` 属性 + CSS 变量，支持任意数量栏目（推荐 3–5 个）
- **自动降级**：不支持 `backdrop-filter: url()` 的浏览器自动退回半透明磨砂玻璃

---

## 快速开始

```html
<div class="phone"> <!-- 需要一个定位容器 -->
  <main>页面内容</main>

  <liquid-tab-bar id="nav" active="home"></liquid-tab-bar>
</div>

<script src="./liquid-tab-bar.js"></script>
<script>
  const nav = document.getElementById('nav');

  nav.items = [
    { id: 'home',    label: '首页', icon: LiquidTabBar.icons.home },
    { id: 'explore', label: '探索', icon: LiquidTabBar.icons.compass },
    { id: 'trips',   label: '行程', icon: LiquidTabBar.icons.route },
    { id: 'profile', label: '我的', icon: LiquidTabBar.icons.user }
  ];
  nav.active = 'home';

  nav.addEventListener('change', (e) => {
    const { id, index, item } = e.detail;
    console.log('切换到', id, index, item.label);
  });
</script>
```

CDN 引入：

```html
<script src="https://cdn.jsdelivr.net/gh/Aries-by/liquid-tab-bar@main/liquid-tab-bar.js"></script>
```

### 定位

组件默认相对最近的定位祖先绝对定位：

```css
left: var(--ltb-side);   /* 默认 16px，≤520px 屏宽时 10px */
right: var(--ltb-side);
bottom: var(--ltb-bottom); /* 默认 22px，≤520px 时 12px + safe-area */
height: var(--ltb-height); /* 默认 68px */
```

如果用于整页固定底栏，可以在页面里覆盖：

```css
liquid-tab-bar {
  position: fixed;
  --ltb-bottom: calc(14px + env(safe-area-inset-bottom, 0px));
}
```

> 组件所在的父容器需要有 `position: relative`（绝对定位时）并给内容底部留出约 `110–130px` 的内边距，避免内容被底栏遮挡。

---

## API

### 属性 / 属性值

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `Array`（JS 属性） | `[]` | 栏目数组：`{ id, label, icon, ariaLabel? }` |
| `active` | `string`（属性 + 属性值） | 第一项 | 当前选中的栏目 `id`；通过 JS 设置不会触发 `change` |
| `accent` | `string`（属性 + 属性值） | `#0b80f1` | 选中项主题色，任意合法 CSS 颜色 |

设置 `nav.items` 后会自动渲染栏目并默认选中第一项（或保留已有的有效 `active`）。

### 事件

| 事件 | 触发时机 | `event.detail` |
| --- | --- | --- |
| `change` | 用户点击、滑动松手或键盘切换栏目 | `{ id, index, item, previousId }` |

事件设置为 `bubbles: true, composed: true`，可以直接在外部监听。

### 方法

| 方法 | 说明 |
| --- | --- |
| `nav.select(id, options?)` | 代码切换栏目。`options.emit`（默认 `true`）是否触发 `change`；`options.instant`（默认 `false`）是否跳过弹簧动画 |

### 内置图标

`LiquidTabBar.icons` 提供了 9 个线性 SVG 图标字符串：

`home`、`car`、`status`、`route`、`user`、`compass`、`message`、`bell`、`dot`

自定义图标只需传入任意 SVG 字符串，组件会按 `22px` 渲染并跟随主题色：

```js
nav.items = [
  { id: 'home', label: '首页', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-5h-4v5H5a1 1 0 0 1-1-1v-8Z"/></svg>' }
];
```

### CSS 变量

可以在外部覆盖 `liquid-tab-bar` 的变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--ltb-accent` | `#0b80f1` | 选中项文字与图标颜色 |
| `--ltb-text` | `#3d5068` | 未选中项颜色 |
| `--ltb-height` | `68px` | 底栏高度 |
| `--ltb-lens-h` | `54px` | 选中镜片高度（建议保持 `height - 14px`） |
| `--ltb-radius` | `30px` | 底栏圆角 |
| `--ltb-side` | `16px` | 左右外边距 |
| `--ltb-bottom` | `22px` | 底部间距 |

---

## 交互细节

- **触碰即滑**：`pointerdown` 直接进入拖动，没有长按等待；按下就会吸附到最近栏目并立即预览
- **跟手位移**：镜片按 `baseCenter + (clientX - startX)` 1:1 移动，并限制在底栏范围内
- **预览高亮**：滑到哪个栏目，哪个栏目高亮，此时页面还不切换
- **松手确认**：松手时选中的栏目与当前不同才切换并触发 `change`；相同则弹回原位，不重置滚动
- **整条底栏可拖**：按在边缘或栏目间隙也会吸附到最近栏目
- **不带动页面**：`touch-action: none`，拖动底栏不会滚动页面，也不会选中文字或弹出长按菜单
- **原生 click 去重**：用捕获阶段拦截松手后浏览器补发的 click，键盘 Enter / 空格仍然正常可用

---

## 实现原理

1. **三层兄弟结构**：`.bg`（底栏玻璃，`z-index: 0`）+ `.lens`（移动镜片，`z-index: 1`）+ `.tab`（按钮，`z-index: 2`）。宿主与 `.bar` 不设置 `backdrop-filter`，避免形成 backdrop root 导致镜片采样不到页面。
2. **SVG 滤镜折射**：
   - 底栏：`feTurbulence → feDisplacementMap → feGaussianBlur → saturate`
   - 镜片：在上述基础上拆分 R/G/B 通道，R 向右偏移 `0.75px`、B 向左偏移 `-0.75px` 后 `screen` 混合，形成边缘色散
   - 模糊与饱和度全部烘焙在 SVG 滤镜内部，CSS 只写 `backdrop-filter: url(#id)`（Chromium 会忽略 `url()` 后面的其他滤镜函数）
3. **底栏挖洞**：JS 每帧用 `path(evenodd, 外框圆角矩形 + 镜片胶囊洞)` 设置 `.bg` 的 `clip-path`，让 `.lens` 直接采样页面原始像素。
4. **弹簧物理**：rAF 积分 `a = -K(x - target) - C·v`，点击/松手 `K=180, C=17`，拖动 `K=760, C=48`；镜片拉伸 `stretch = min(0.1, |v|·0.00022)`，按住时额外 `lift=0.036` 放大。
5. **指针状态机**：监听 `pointerdown`（底栏内）与 `window` 的 `pointermove / pointerup / pointercancel`，拖动中预览、松手提交或取消。

每个组件实例都会生成独立的 SVG 滤镜 ID，同一页面可以放多个实例。

---

## 浏览器兼容

- **Chrome / Edge / Android WebView**：完整效果（折射 + 色散 + 弹簧拖动）
- **Safari / Firefox**：支持 Shadow DOM 与基础玻璃效果；若 `backdrop-filter: url()` 不受支持，会自动使用前面声明的 `blur() saturate()` 磨砂回退
- 需要支持 `backdrop-filter` 与 `ResizeObserver` 的现代浏览器

> 页面背景越丰富（图片、渐变卡片、滚动内容），液态玻璃的折射效果越明显。

---

## 移植到 Android Compose

思路与 Web 版一致：

- 模糊：Android 12+ 使用 `RenderEffect` / `GraphicsLayer` 的 `RenderEffect.createBlurEffect`
- 折射与色散：Android 13+ 可用 `RuntimeShader`（AGSL）对底层内容做 displacement + RGB 通道偏移
- 挖洞：`drawWithCache` + `Path` 的 `PathOperation.Difference` 裁剪底栏玻璃
- 镜片弹簧：`Animatable` + `spring(dampingRatio, stiffness)`，拖动时直接用指针位移更新 `target`
- 手势：`pointerInput` + `awaitEachGesture`，按下即开始拖动，不要使用长按等待；拖动中更新预览状态，松手提交选中

---

## 目录结构

```
liquid-tab-bar/
├── liquid-tab-bar.js   # Web Component 本体（零依赖，约 28 KB）
├── index.html          # 演示页（四个页面 + 主题色切换）
├── README.md
└── LICENSE
```

## License

[MIT](./LICENSE) © 2026 Sunbreak