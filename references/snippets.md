# music-figma 常用代码片段

## 1. 解析 figma.com 链接拿 fileKey

```js
function parseFigmaUrl(url) {
  const m = url.match(/figma\.com\/(?:design|file)\/([A-Za-z0-9]+)/);
  if (!m) throw new Error("Not a valid figma file URL");
  const fileKey = m[1];
  const nodeIdMatch = url.match(/node-id=([0-9A-Za-z%-]+)/);
  const nodeId = nodeIdMatch ? decodeURIComponent(nodeIdMatch[1]).replace(/-/g, ":") : null;
  return { fileKey, nodeId };
}
```

## 2. 查 cache 解析当前 fileKey 的组件 / 图标

```js
const fileKey = "<已确认的 fileKey>";
const components = JSON.parse(Read(`~/.claude/skills/music-figma/cache/${fileKey}.json`));
const icons = JSON.parse(Read(`~/.claude/skills/music-figma/cache/${fileKey}-icons.json`));

// 按名字查组件
const songList = components.componentsByName["songList"];
// 拿默认变体 id 实例化
const setNode = await figma.getNodeByIdAsync(songList.id);
const inst = setNode.defaultVariant.createInstance();
inst.setProperties({ "Property 1": "cover" });

// 或直接拿指定变体 id 实例化(更稳)
const coverVariantId = songList.variantIds["Property 1=cover, Property 2=default"];
const variant = await figma.getNodeByIdAsync(coverVariantId);
const inst2 = variant.createInstance();
```

## 3. 字体加载(本环境强制 Noto Sans SC,正式产出回 OPPO Sans)

```js
async function loadFont(style = "Regular") {
  // 优先 OPPO Sans 4.0(图纸默认);本地加载不到时 fallback Noto Sans SC
  try {
    await figma.loadFontAsync({ family: "OPPO Sans 4.0", style });
    return { family: "OPPO Sans 4.0", style };
  } catch {
    const ns = ["Medium", "Bold", "Regular"].includes(style) ? style : "Regular";
    await figma.loadFontAsync({ family: "Noto Sans SC", style: ns });
    return { family: "Noto Sans SC", style: ns };
  }
}
```

## 4. Override instance 内部 TEXT(钻嵌套实例改 characters)

```js
async function overrideInstanceText(inst, replacements) {
  for (const t of inst.findAll(n => n.type === "TEXT")) {
    const origStyle = (t.fontName && t.fontName.style) || "Regular";
    const font = await loadFont(origStyle);
    t.fontName = font;
    const next = typeof replacements === "function"
      ? replacements(t.characters)
      : replacements[t.characters];
    if (next !== undefined) t.characters = next;
  }
}
// 用法
await overrideInstanceText(headerInst, { "Title": "设置" });
```

## 5. 钻嵌套子实例配 setProperties / instance-swap

```js
// 分组列表行:换图标
const row = await someListSet.defaultVariant.createInstance();
row.setProperties({ "位置 Position": "顶部 Top" });

// 启用图标位
row.findOne(n => n.type === "INSTANCE" && n.name === ".分组列表 Grouped list")
   .setProperties({ "图片类型 Image type": "图标 Icon 24" });

// swap 具体图标 glyph(图标 id 从 cache/<fileKey>-icons.json 找)
row.findOne(n => n.type === "INSTANCE" && n.name === ".图标 Icon 24")
   .setProperties({ "Instance#231753:12": "<icon node id>" });

// 关副标题
row.findOne(n => n.name === ".列表文字 List text")
   .setProperties({ "描述 Description#38:1": false });

// 改附加操作
row.findOne(n => n.name === ".附加操作 Trailing")
   .setProperties({ "附加 Trailing": "状态赋值 + 单箭头" });
```

## 6. 图标库语义检索

```js
const iconsByCat = JSON.parse(Read(`~/.claude/skills/music-figma/cache/${fileKey}-icons.json`)).categories;
const allIcons = Object.values(iconsByCat).flat();

function findIcon(re, { preferLine = true, scope = null } = {}) {
  const pool = scope ? iconsByCat[scope] : allIcons;
  if (!pool) return null;
  const hits = pool.filter(([id, name]) => re.test(name));
  if (preferLine) {
    const line = hits.find(([id, n]) => !/Fill/i.test(n));
    if (line) return line[0];
  }
  return hits[0] && hits[0][0];
}

// 用法
const personIcon = findIcon(/个人|账号|User|Account/i, { scope: "12设置" });
const vipIcon = findIcon(/VIP|会员/i, { scope: "21互联网" });
```

**场景缩索引建议**:
- 设置 / 我的页 → `12设置`
- 音乐 App → `21互联网`(音乐/听书/VIP 都在这里)
- 通讯 / 消息 → `03通信`
- 播放控制 → `04媒体`
- 安全 / 权限 → `13安全`
- 通用功能(搜索/分享/喜欢/下载/编辑) → `01通用`

## 7. 在 Create Page 中创建手机骨架

```js
// ✅ 所有产物放在 Create Page 中，禁止新建 page
const createPage = figma.root.children.find(p => p.name === "Create Page");
await figma.setCurrentPageAsync(createPage);

const phone = figma.createAutoLayout("VERTICAL", { itemSpacing: 0, name: "<场景名>" });
phone.x = 100; phone.y = 100; phone.resize(360, 100);
phone.primaryAxisSizingMode = "AUTO";
phone.counterAxisSizingMode = "FIXED";
phone.fills = [{ type: "SOLID", color: { r: 0.96, g: 0.96, b: 0.97 } }];
phone.clipsContent = true;  // 横滑 peek 必须
createPage.appendChild(phone);
```

## 8. 横滑 section 通用骨架(track + section title)

```js
function section(parent, title, NM, NR) {
  const s = figma.createAutoLayout("VERTICAL", { itemSpacing: 10, name: title });
  s.paddingTop = 6; s.paddingBottom = 14; s.fills = [];
  parent.appendChild(s);
  s.layoutSizingHorizontal = "FILL"; s.layoutSizingVertical = "HUG";

  const row = figma.createAutoLayout("HORIZONTAL", { itemSpacing: 0, name: "titleRow" });
  row.paddingLeft = 16; row.paddingRight = 16;
  row.counterAxisAlignItems = "CENTER"; row.fills = [];
  s.appendChild(row);
  row.layoutSizingHorizontal = "FILL"; row.layoutSizingVertical = "HUG";

  const t = figma.createText(); t.fontName = NM; t.fontSize = 17; t.characters = title;
  t.fills = [{ type: "SOLID", color: { r: 0, g: 0, b: 0 }, opacity: 0.9 }];
  row.appendChild(t); t.layoutSizingHorizontal = "FILL";

  const m = figma.createText(); m.fontName = NR; m.fontSize = 12; m.characters = "更多  ›";
  m.fills = [{ type: "SOLID", color: { r: 0, g: 0, b: 0 }, opacity: 0.45 }];
  row.appendChild(m);
  return s;
}

function track(parent, gap = 12) {
  const tr = figma.createAutoLayout("HORIZONTAL", { itemSpacing: gap, name: "track" });
  tr.paddingLeft = 16; tr.paddingRight = 16; tr.fills = [];
  parent.appendChild(tr);
  tr.layoutSizingHorizontal = "HUG"; tr.layoutSizingVertical = "HUG";  // HUG 让它溢出 360
  return tr;
}
```

## 9. 3 列 × 3 行 songList 列表(peek 第二列)

```js
function songGrid3x3(parent, songsByCol, variantId) {
  const tr = track(parent, 12);
  const variant = await figma.getNodeByIdAsync(variantId); // e.g. cover/number/base variant id from cache
  for (const colSongs of songsByCol) {
    const col = figma.createAutoLayout("VERTICAL", { itemSpacing: 0, name: "列" });
    col.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
    col.cornerRadius = 12; col.clipsContent = true;
    col.resize(304, 10);  // 列宽 304,peek 28
    tr.appendChild(col);
    col.layoutSizingHorizontal = "FIXED"; col.layoutSizingVertical = "HUG";
    for (const song of colSongs) {
      const inst = variant.createInstance();
      col.appendChild(inst);
      inst.layoutSizingHorizontal = "FILL";
      // 改 song.title / song.artist 等
    }
  }
}
```

## 10. 隐藏 instance 内某节点(按 name)

```js
const target = inst.findOne(n => n.name === "跳转");
if (target) target.visible = false;
```

## 11. 变量绑定(禁止手写颜色)

```js
// 获取变量
const bgVar = figma.variables.getLocalVariables().find(v => v.id === "VariableID:227687:8361");
const gray200Var = figma.variables.getLocalVariables().find(v => v.id === "VariableID:230433:37022");

// 绑定到 fills
const paint = {
  type: "SOLID", visible: true, opacity: 1, blendMode: "NORMAL",
  color: { r: 0.94, g: 0.944, b: 0.95 },  // 变量在亮色下的值
  boundVariables: { color: { type: "VARIABLE_ALIAS", id: bgVar.id } }
};
node.fills = [paint];
```

## 12. 沉浸式头部(frame 叠加模式)

Status bar + App bar + 标题文字全部叠加在一张大图背景上(如榜单页/歌单详情页头图):

```js
// 1. 创建普通 frame(不是 AutoLayout)，子节点用绝对定位叠加
const headerFrame = figma.createFrame();
headerFrame.name = "沉浸式头图";
headerFrame.resize(360, 340);
headerFrame.clipsContent = true;
phone.insertChild(0, headerFrame);  // 放在 phone 最前面

// 2. 大图背景(rect 铺满)
const cover = figma.createRectangle();
cover.resize(360, 340);
cover.x = 0; cover.y = 0;
const coverPaint = {
  type: "SOLID", visible: true, opacity: 1, blendMode: "NORMAL",
  color: { r: 0.8, g: 0.8, b: 0.8314 },
  boundVariables: { color: { type: "VARIABLE_ALIAS", id: gray200Var.id } }
};
cover.fills = [coverPaint];
headerFrame.appendChild(cover);

// 3. Status bar(叠加，白色图标)
const statusBar = (await figma.getNodeByIdAsync("<Status bar 默认变体 id>")).createInstance();
statusBar.x = 0; statusBar.y = 0;
headerFrame.appendChild(statusBar);

// 4. App bar(叠加，白色文字/图标)
const bar = (await figma.getNodeByIdAsync("<Secondary app bar Leading+Trailing id>")).createInstance();
bar.x = 0; bar.y = 40;
headerFrame.appendChild(bar);
// 改标题为白色
const barTitle = bar.findOne(n => n.type === "TEXT" && n.name.includes("Title"));
if (barTitle) {
  barTitle.fontName = { family: "Noto Sans SC", style: "Medium" };
  barTitle.characters = "热歌榜";
  barTitle.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
}

// 5. 底部大标题(叠加在图底部)
const title = figma.createText();
title.fontName = { family: "Noto Sans SC", style: "Medium" };
title.fontSize = 28; title.characters = "热歌榜";
title.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
title.x = 16; title.y = 240;
headerFrame.appendChild(title);
```

**关键点**:
- headerFrame 必须是**普通 frame**(`figma.createFrame()`)，不能用 `createAutoLayout()`
- 子节点用 `x/y` 绝对定位叠加，不要用 AL 布局
- 所有叠加文字/图标改白色，确保在大图背景上可见

## 13. songList cover + 序号前缀(有序封面列表)

组件库没有"cover+number"组合变体，用 `songList cover` + 歌名前加序号实现:

```js
const coverVariant = await figma.getNodeByIdAsync("<cover 变体 id>");
const songs = [
  { rank: "1", title: "七里香", artist: "周杰伦" },
  { rank: "2", title: "十年", artist: "陈奕迅" }
];

for (const song of songs) {
  const inst = coverVariant.createInstance();
  phone.appendChild(inst);
  inst.layoutSizingHorizontal = "FILL";

  const texts = inst.findAll(n => n.type === "TEXT");
  for (const t of texts) {
    t.fontName = { family: "Noto Sans SC", style: "Regular" };
    const orig = t.characters;
    if (orig.includes("Song") || orig.includes("Name")) {
      t.characters = song.rank + " " + song.title;  // "1 七里香"
    } else if (orig.includes("Artist") || orig.includes("歌手")) {
      t.characters = song.artist;
    }
  }
}
```

## 14. 常见坑速查

- ❌ `frame.height = 100` → ✅ `frame.resize(w, 100)`
- ❌ `figma.notify(...)` → 用 `return`
- ❌ `figma.currentPage = page` → ✅ `await figma.setCurrentPageAsync(page)`
- ❌ append 前设 `layoutSizingHorizontal = 'FILL'` → ✅ 先 appendChild 后设
- ❌ 改 characters 没 load font → 用上面 `loadFont()` 或 `overrideInstanceText()`
- ❌ 顶层 instance 直接 setProperties 改嵌套属性 → 几乎都没用,要钻进子实例 findOne 后 setProperties
- ❌ 单次 use_figma 返回 >20KB → 拆批,见 scripts/refresh-icons.js
- ❌ 假设变体属性名 → 一律从 cache 里抄 exact 字符串
