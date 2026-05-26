# 列表型页面骨架（首页 / 发现 / 歌单详情 / 搜索 等）

> ⚠️ 本模板从旧 oppo-music-figma 合并，ID 引用已过时。所有硬编码 ID 请通过 `cache/<fileKey>.json` 按组件名查询替换。
> 主要靠组件库，少量自绘 banner / 业务卡。**自上而下** 8 个常用模块，按需选用。

## 整体骨架

```
y=0     navTopBar (searchTabBar 132h / search 92h / base 92h)
y=132+8 [可选模块 1]
y=...   [可选模块 N]
y=底部  navBottomBar (barAndMiniplayer 124h)
```

模块间距 24，navTopBar↔首模块 8。

## 常用模块清单（让用户选）

| 模块 | 组件 | 高度估算 |
|---|---|---|
| **banner** (顶部横向滚动大图) | 自绘 frame (336×156) + 圆点指示器 | ~180 |
| **快捷入口** (homeQuickEntry 横向 / 多个) | `homeQuickEntry` × N（混 line/2line）| 132（2 行）/ 62（1 行）|
| **推荐歌单** | groupSubtitle + `musicCard type=songlist` × N | 36 + 8 + 128 = 172（单行标题） |
| **排行榜** | groupSubtitle + `musicCard type=ranking` × N | 36 + 8 + 264 = 308 |
| **流行 / 视频 / 电台** | groupSubtitle + `musicCard type=popular/video/radio` × N | 视卡高 |
| **热门单曲** (纵向列表) | groupSubtitle + `songList type=cover` × N | 36 + 8 + 68×N |
| **热搜榜 / 排行榜横向卡** | `searchRank` × N | 470（搜索榜单 14 行） |
| **歌曲推荐双列**（多列歌曲推荐）| groupSubtitle + 多列 frame × M（每列 N 行 `songList` resize 到 ~312 宽）| 36 + 8 + 68×N |

## 歌单详情页（沉浸式头部 + 全部播放 + 歌曲列表）

```
y=0     沉浸式头图 (frame, 360×340, Status bar + App bar + 标题叠加)
y=340   playlistHeader allPlayBtn (64h)
y=404   songList cover × N (72h each)
```

- 头图区用**普通 frame** 叠加 Status bar + App bar + 标题文字，见 [layout-rules.md §沉浸式头部](references/layout-rules.md)
- 背景/封面/标签全部绑变量色
- 歌曲列表用 `songList cover`，全部有序号+封面

## 榜单页（沉浸式头部 + 有序封面列表）

```
y=0     沉浸式头图 (frame, 360×340, 大图+白色标题叠加)
y=340   playlistHeader allPlayBtn (64h)
y=404   songList cover × 10 (72h each, 歌名加序号前缀 "1 七里香")
```

- **无** `musicCard ranking` Top3 模块，全部统一为有序封面列表
- `songList cover` 歌名前加序号: `rank + " " + title` → `"1 七里香"`
- 见 [snippets.md §13](references/snippets.md)

## 横向滚动模块（musicCard / homeQuickEntry / searchRank）

```js
// 通用模式
const module = figma.createFrame();
module.set({ x: 0, y: <顶位>, width: 360, height: <h> });
module.fills = [{ type: 'SOLID', color: { r:1, g:1, b:1 }, opacity: 0 }];

// 加 subtitle（可选）
const sub = subSet.defaultVariant.createInstance();
sub.setProperties({ isOperation: 'on' }); // 或 'off'
module.appendChild(sub);
sub.x = 0; sub.y = 0; sub.resize(360, 36);

// 加横向卡片
for (let i = 0; i < N; i++) {
  const card = comp.defaultVariant.createInstance();
  card.setProperties({...});
  module.appendChild(card);
  card.x = 16 + i * (CARD_W + 8);
  card.y = 44;
}
```

## 纵向列表（songList）

```js
const module = figma.createFrame();
module.set({ x: 0, y: <顶位>, width: 360, height: 36+8+68*N });

// subtitle 同上...

// 5 行 songList 拉通全宽（自带 16 内 padding）
for (let i = 0; i < N; i++) {
  const row = songSet.defaultVariant.createInstance();
  row.setProperties({ type: 'cover', state: 'default' });
  module.appendChild(row);
  row.x = 0;
  row.y = 44 + i * 68;
  row.resize(360, 68);
}
```

## 多列歌曲推荐（自定义模块）

横向滑动，每列含 N 行歌曲，第二列露出一小段提示可滑：

```js
// 模块外框 360 拉通
const mod = figma.createFrame();
mod.set({ name: '歌曲推荐（双列）', x: 0, y: <顶>, width: 360, height: 36 + 8 + 68*N });

// subtitle...

// 每列：x=col*(W+8)，width=W（推荐 W=312，让第二列露 40px；W=300 露 52px）
const COL_W = 312, GAP = 8, ROWS = 3;
for (let col = 0; col < COLS; col++) {
  const colFrame = figma.createFrame();
  mod.appendChild(colFrame);
  colFrame.set({ x: col * (COL_W + GAP), y: 44, width: COL_W, height: 68 * ROWS });
  // 列 1 x=0 不留外部 padding，靠 songList 自带 16 内 padding 让内容到 16
  for (let row = 0; row < ROWS; row++) {
    const r = songSet.defaultVariant.createInstance();
    r.setProperties({ type: 'cover', state: 'default' });
    colFrame.appendChild(r);
    r.x = 0; r.y = row * 68;
    r.resize(COL_W, 68);
  }
}
```

## 已有样板

- 首页（含 8 个 homeQuickEntry 2 行 + 5 张 musicCard songlist + 2 张 musicCard ranking + 5 行 songList）：原 fileKey 样例 `246:2376`
- 搜索页（chips + searchRank 横向）：原 fileKey 样例 `293:3349`
- 发现页（banner + 推荐歌单 + **歌曲推荐双列** + 热门单曲）：原 fileKey 样例 `302:2381`
