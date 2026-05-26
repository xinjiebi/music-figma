# music-figma 布局规则

> 跟产品/设计师对齐过,**不要质疑、不要重新推导**。所有页面遵守。

## 屏幕基线

- 设备宽度:**360 dp**(Android mdpi)
- 页面背景:浅灰 `#F4F4F6`(rgb ≈ 0.96)
- 字体:OPPO Sans 4.0 → fallback **Noto Sans SC**(本地无 OPPO Sans 时改文字必用替身,见 snippets §3)
- 主题色:ColorOS 蓝(品牌色)/ 音乐红(`#E60012`,音乐 App 用)

## 页面骨架

```
phone = 竖向 AutoLayout, 360 宽 FIXED, 高 HUG, clipsContent=true
├── Status bar(360×40, 默认变体, 如 header 不带则必须加)
├── header(标题栏或 MusicSearchAppBar)
├── section × N(每个含 title row + content/track)
└── bottom(BottomNavigationBar 或 底部导航栏)
```

### Status bar 规则 ⚠️

**所有 app bar 组件（Primary app bar / Secondary app bar / MusicSearchAppBar）都不包含 Status bar**。因此每个页面的 phone 骨架**最顶部必须额外插入一个 Status bar 实例**。

| 头部组件 | 自带 Status bar? | 需要额外加? |
|----------|-----------------|-----------|
| Primary app bar | ❌ 无 | ✅ 必须加 |
| Secondary app bar | ❌ 无 | ✅ 必须加 |
| MusicSearchAppBar | ❌ 无 | ✅ 必须加 |
| 沉浸式页面自定义头部 | ❌ 无 | ✅ 必须加 |
| 未来自带 Status bar 的头部 | ✅ 有 | ❌ 不用加 |

- Status bar 位置：**phone 的 index 0**（最顶部）
- 变体选择：`场景=默认 Default`（360×40）
- 来源页：`业务组件 & 规范` → 查 cache `"Status bar"`

---

## 沉浸式头部(frame 叠加模式)

榜单页/歌单详情页等需要**大图背景 + Status bar/App bar/标题文字叠加**的效果时:

```
phone (竖向 AL)
├── 沉浸式头图 (普通 frame, 360×340, clipsContent) ← 不是 AutoLayout
│   ├── 大图背景 (rect, 铺满 frame)
│   ├── Status bar (INSTANCE, x=0, y=0, 白色图标)
│   ├── App bar (INSTANCE, x=0, y=40, 白色文字)
│   └── 标题文字 (text, x=16, y=240, 白色)
├── playlistHeader / section 标题
└── songList / musicCard ...
```

**规则**:
- 头图容器必须是**普通 frame**(`figma.createFrame()`)，**不能是 AutoLayout**
- 子节点用 `x/y` 绝对定位叠加，不要 AL 布局
- Status bar + App bar 改白色，确保在暗色/大图背景上可见
- 大图用变量占位色(`Gray 200`)或实际图片 fill
- 实例化 App bar 后，标题 TEXT 改白色: `t.fills = [{type:"SOLID",color:{r:1,g:1,b:1}}]`
- 来源: [snippets.md §12](references/snippets.md)

---

- 模块间距:**section 与 section 24 px**(在 section 自身的 paddingTop/Bottom 中体现,各 12 ≈ 间距 24)
- header ↔ 首 section:**8 px**(特例,沉浸式页面不适用)
- section 内 title row ↔ track:8 px

## 内容左右边距(统一 16)

| 组件类型 | 起步 x | width | 自带内 padding | 视觉边距 |
|---|---|---|---|---|
| section title row(自绘) | 0 | 360 | 16 | **16** |
| 分组列表 Grouped list | 0 | 360 | 内部带 | **16** |
| songList | 0 | 240 ~ 360 resize | 16 | **16** |
| musicCard 横滑卡 | 16 | 组件原宽 | 0 | **16** |
| homeQuickEntry 横滑 | 16 | 146(可 FILL 缩) | 0 | **16** |
| searchRank 横滑 | 16 | 244 | 0 | **16** |

**关键**:自带 16 内 padding 的组件(songList / Grouped list 等)x=0 拉通;不带的(musicCard / homeQuickEntry / searchRank)x=16。

## 横滑 track 规约

- 横向 AutoLayout,paddingLeft=16, paddingRight=16, itemSpacing=12
- **`layoutSizingHorizontal = "HUG"`**(让 track 溢出 360)
- 父 phone 设 `clipsContent = true` → 边缘自动 peek
- `songList` 3 列 × 3 行布局:列宽 **304**(peek ≈ 28px)
- musicCard 横滑:卡之间 12,首张 x=16,末张延伸到 360 之外

## 卡片高度陷阱 ⚠️

`musicCard type=songlist` 高度由标题文字决定:
- 默认占位(双行长文字):144h
- 单行短标题渲染后:128h
- 模块 height 必须按实际渲染算:`module.height = title(36) + gap(8) + actual_card_height`

例:5 张单行歌单卡 → module.height = 172(不是 188)

## 卡片内容陷阱 ⚠️

- `songList type=number` 默认序号是 "999",不是 1/2/3 —— 必须 instance override
- `chip type=selected` 默认就是品牌主题色,不用手 override fill
- `Primary app bar` 大标题默认字体 `OPPO Sans 4.0 SemiBold`,本地加载不到 —— 改文字前必换 Noto Sans SC

## 组件 resize 兼容性

| 组件 | 可 resize 范围 | 用途 |
|---|---|---|
| `songList` | 宽 240 ~ 360(高固定 66~72)| 多列歌曲推荐 / 不同卡宽 |
| `homeQuickEntry` | 宽可 FILL 缩到 ~78(默认 146)| 4 列/360 网格用 FILL |
| `musicCard` | **不要 resize** | 会破坏内部封面比例 |
| `searchRank` | **不要 resize** | 固定 244×470 |
| `分组列表 Grouped list` | 宽 FILL 自适应 | 包在 itemSpacing:0 列里 |

## 沉浸式页面(播放页等)

`音乐播放页 / 全屏视图 / 启动页`这类:
- **不用 navTopBar / BottomNavigationBar**,自定义 tab + 控件
- header↔首模块 8 规则**不适用**
- 背景沉浸式渐变 / 模糊封面 → 自绘 rect + image fill
- 组件库使用率 < 10%
- 优先 clone 文件里已有的播放页 frame(按 name 查找),不要重做

## 字体替身(本环境)

OPPO Sans 4.0 在 use_figma 环境本地加载不到 → 改文字前用:

```js
text.fontName = { family: "Noto Sans SC", style: "Medium" };  // 或 Regular
await figma.loadFontAsync({ family: "Noto Sans SC", style: "Medium" });
text.characters = "...";
```

正式产出/截图查看时,Figma 服务端仍渲染为 OPPO Sans。

## 颜色变量速查

手搭区域（头图区 frame、标签 chips、封面占位 rect）**不要写死颜色**，统一绑变量：

| 用途 | 变量名 | 变量 ID | 亮色值 |
|------|--------|---------|--------|
| 页面背景 | `couiColorBackgroundWithCard` | `VariableID:227687:8361` | `#F0F1F2` |
| 卡片/内容区背景 | `couiColorBackground` | `VariableID:227687:8360` | `#FFFFFF` |
| 图片占位色 | `中性色 Neutral/Solid/Gray 200` | `VariableID:230433:37022` | `#CCCCD4` |
| 浅色分割线/边框 | `中性色 Neutral/Solid/Gray 100` | `VariableID:230433:37023` | `#E6E6EC` |
| 主文字 | `中性色 Neutral/Solid/Black` | `VariableID:230433:36983` | `#000000` |
| 次要文字 | `中性色 Neutral/OpacityGray 500` | `VariableID:230433:36995` | `50% 黑` |

**绑定方式**：
```js
const paint = {
  type: "SOLID", visible: true, opacity: 1, blendMode: "NORMAL",
  color: { r: 0.94, g: 0.944, b: 0.95 },  // 对应变量在亮色下的值
  boundVariables: { color: { type: "VARIABLE_ALIAS", id: "VariableID:227687:8361" } }
};
node.fills = [paint];
```

## 页面归属规则 ⚠️

**所有搭建的页面必须放在已有的 `Create Page` 页面中**，不要 `figma.createPage()` 新建 page。

```js
// ✅ 正确: 找到已有的 Create Page，在里面放 phone frame
const createPage = figma.root.children.find(p => p.name === "Create Page");
await figma.setCurrentPageAsync(createPage);
// ... 创建 phone frame，append 到 createPage

// ❌ 错误: 不要新建 page
const np = figma.createPage();  // 禁止
```

**原因**: 用户已专门创建 `Create Page` 作为工作区，所有 AI 产出集中在此，便于管理和对比。

## 页面命名约定

- phone frame 命名:`<场景名>`(如 "歌单详情页"、"音乐首页")
- 不新建 page，所有产物都在 `Create Page` 中
