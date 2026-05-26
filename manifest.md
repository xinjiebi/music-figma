# OS 17.0 UIKit-AI · 组件映射 Manifest

> fileKey: `ycv5kX0fZzvUMv8UvPngkQ`(基线 OS 17.0 UIKit-AI)
> 用途:让 AI 读这份映射,把"自然语言描述"→"组件 + 变体 + 槽位"→ 用 `use_figma` 按 node id 实例化。
> **核心原则:所有 UI 区域优先走组件实例化,不手搭。**
>
> ⚠️ **ID 约定**:本 manifest 中所有硬编码 node id 均为**基线 fileKey 默认值**。
> 当用户使用新 fileKey(拷贝到自己工作区)时,AI **必须先 Read `cache/<fileKey>.json`,按 `componentsByName[<组件名>]` 查 id**,不要直接用本文件中的硬编码 ID。

---

## 0. 全局约定

| 约定 | 说明 |
|------|------|
| **主键用 node id(但永远从 cache 查)** | 实例化用组件集/变体的 node id。本 manifest 中的 id 均为基线默认值;新 fileKey 时必须先 Read `cache/<fileKey>.json`,按 `componentsByName["组件名"]` 取 `id` 和 `variantIds` |
| **变体两种入口** | ①直接拿目标变体 node id `createInstance()`;②`set.defaultVariant.createInstance()` 后 `inst.setProperties({...})` |
| **嵌套槽位钻取** | 子实例:`inst.findOne(n=>n.name==="...")` 再 `setProperties` / swap / 改 characters |
| **字体替身** | OPPO Sans 本地加载不到 → 改文字前替换为 **Noto Sans SC**(Medium/Regular) |
| **颜色 0–1**、fills 克隆后重赋 | Figma Plugin API 规则 |
| **横向滚动 track 规约** | 横向 AL,paddingLeft/Right 16,itemSpacing 12;**HUG 横向**让它溢出 360,phone `clipsContent=true` 实现边缘 peek;列宽 304(peek ≈28) |
| **页面骨架规约** | phone 360 宽,竖向 AL,HUG 竖向;header→sections→bottomNav 顺序;`clipsContent=true` |

---

## 0a. 图标库(横切依赖)

- **页面**: `图标` `224034:198835` —— **2385 个独立 COMPONENT,23 分类,已索引为 JSON**
- **数据文件**: `~/.claude/skills/music-figma/icon-index.json`(93KB,结构 `{categories:{<分类名>:[[id,name],...]}}`,与本 manifest 同目录)
- **分类清单**: `01通用`(184)/ `02影像`(129)/ `03通信`(280)/ `04媒体`(97)/ `05工具`(351)/ `06天气`(86)/ `07设备`(56)/ `08文件`(36)/ `09编辑`(67)/ `10修图`(116)/ `11控制中心`(78)/ `12设置`(78)/ `13安全`(139)/ `14小布助手`(103)/ `15游戏`(81)/ `16商业`(58)/ `17自然、人`(16)/ `18 AI`(92)/ `19布局`(21)/ `20其他`(100)/ `21互联网`(193)/ `22 文件类型全量图标`(41)/ `Frame 2117134251`(6)
- **命名规约**: 中英混排(`用户与账号` / `Help 帮助`),后缀 `Fill` = 填色版,无后缀 = 线形
- **AI 检索流程**:
  ```js
  // 1. Read 索引 JSON(skill 同目录)
  const idx = JSON.parse(Read("~/.claude/skills/music-figma/icon-index.json")).categories;
  // 2. 把所有 [id,name] 展平
  const all = Object.values(idx).flat();
  // 3. 按语义正则匹配(中英都覆盖)
  const re = /个人|账号|User|Account/i;
  const hits = all.filter(([id, name]) => re.test(name));
  // 4. 选首条或带 Fill 后缀的(看场景:列表行通常用线形,选中态用 Fill)
  const iconId = hits.find(([id,n]) => !/Fill/i.test(n))[0];
  ```
- **使用方式**: 嵌套图标实例 `setProperties({"Instance#231753:12": iconId})`(具体属性 key 见各组件 2.X 槽位配方)
- **场景缩索引**: 涉及"设置项 / 我的页"→ 优先搜 `12设置` 分类;"音乐 App"→ 多用 `21互联网`("音乐/听书/VIP");"通讯 / 消息"→ `03通信`;"播放控制"→ `04媒体`;"安全 / 权限"→ `13安全`。先在分类内搜命中率更高、噪音更小。

---

## 0b. 组件条目模板(AI 写新条目按这个填)

```
### N.M <中文名> / <英文名>(来源页)
- **id**: `<id>`(类型: SET / COMPONENT)
- **尺寸**: <w × h>(默认或常用变体)
- **场景**: <一句话:什么场景/页面/位置用>
- **触发词**: <逗号分隔的自然语言短语,中英混>
- **不要选我**: <仅在和别的组件易混时写,指明区分点>
- **变体轴**: <Property = options>
- **常用变体**: <变体名 → node id>
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
- **配方**: ```js ... ```(关键代码片段)
- **相关**: <相关辅助组件 id>
```

---

## 1. 组件目录(全库 page 索引)

| 分类 | page id | 状态 |
|------|---------|------|
| App bar 标题栏 | `398928:112174` | ✅ 部分(Primary/Secondary)|
| Tab bar 标签栏 | `398928:112177` | ⏳ 待解析 |
| Search bar 搜索栏 | `398928:112176` | ⏳ 待解析 |
| Bottom navigation bar 底部导航栏 | `398928:112178` | ✅ 已解析 |
| Side navigation 侧边导航 | `398928:112179` | ⏳ 待解析 |
| 页签栏 | `398928:112180` | ⏳ 待解析 |
| Lists 列表 | `398928:112181` | ✅ 部分(分组列表)|
| Dialogs 弹窗 | `398928:112183` | ⏳ 待解析 |
| Panels 面板 | `398928:112184` | ⏳ 待解析 |
| Buttons 按钮 | `398928:112185` | ⏳ 待解析 |
| FAB 浮动按钮 | `399238:5546` | ⏳ 待解析 |
| Segmented buttons 分段按钮 | `398928:112186` | ⏳ 待解析 |
| Menus 菜单 | `398928:112187` | ⏳ 待解析 |
| Toolbars 工具栏 | `398928:112189` | ⏳ 待解析 |
| Floating tool bar 文本选择菜单 | `398928:112188` | ⏳ 待解析 |
| Radio button 单选 | `398928:112190` | ⏳ 待解析 |
| Checkbox 复选框 | `398928:112191` | ⏳ 待解析 |
| Switch 开关 | `398928:112192` | ⏳ 待解析 |
| Icon control 图标操作 | `398928:112193` | ⏳ 待解析 |
| Chips 纸片 | `398928:112194` | ⏳ 待解析 |
| Stepper 步进器 | `398928:112196` | ⏳ 待解析 |
| Sliders 滑动条 | `398928:112198` | ⏳ 待解析 |
| Pickers 选择器 | `398928:112197` | ⏳ 待解析 |
| Text fields 输入框 | `398928:112195` | ⏳ 待解析 |
| Badges 红点提示 | `398928:112200` | ⏳ 待解析 |
| Tags 标签 | `398928:112201` | ⏳ 待解析 |
| Bubble tips 气泡提示 | `398928:112202` | ⏳ 待解析 |
| 嵌入式提示 | `398928:112203` | ⏳ 待解析 |
| Snackbar 底部提示 | `398928:112204` | ⏳ 待解析 |
| Ads push 运营提示 | `398928:112205` | ⏳ 待解析 |
| Scroll bar 滚动条 | `398928:112209` | ⏳ 待解析 |
| Index 索引 | `398928:112208` | ⏳ 待解析 |
| Page indicator 分页符 | `398928:112207` | ⏳ 待解析 |
| Loading & progress 加载和进度 | `398928:112206` | ⏳ 待解析 |
| 锁屏密码 | `398928:112199` | ⏳ 待解析 |
| 场景组件 Scenarios | `89094:43260` | ⏳ 待解析 |
| 业务组件 & 规范 | `270003:85011` | ⏳ 待解析 |
| **音乐业务组件** | `403101:23623` | ✅ 已解析(11 个) |
| **图标 & 插画** | `224034:198835` | ✅ 已索引(JSON) |

---

## 2. 已解析组件条目

### 2.1 一级标题栏 Primary app bar(通用 / App bar 页)

- **id**: `300682:90781`(SET) — **基线默认值**,新 fileKey 查 `cache/<fileKey>.json` 中 `"Primary app bar"`
- **尺寸**: 360 × 110(上滑=Off 时)/ 360 × 52(上滑=On 时)
- **场景**: 一级页面(首页/设置/我的)顶部
- **触发词**: 一级标题栏 / 一级页头部 / 大标题 / 顶部标题 / primary app bar / 设置页头部
- **不要选我**: 二级/子页面 → 用 2.2 次级标题栏;音乐首页头部 → 用 2.5 MusicSearchAppBar
- **变体轴**: `上滑状态`(Off/On) × `编辑状态`(Off/On) × `操作图标`(On/Off) × `分段按钮`(On/Off)
- **常用变体**(id 均为基线默认值):
  - 纯大标题(设置/我的):`300682:90782` → 查 `"Primary app bar"` variantIds
  - 大标题 + 操作图标(搜索/铃铛/更多):`300682:90774`
  - 大标题 + 分段按钮:`300682:91115`
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 标题文字 | TEXT(默认"Title")| 页面名(设置/我的/...)|
  | 操作图标(可选) | 嵌套实例 | 图标库 swap(待补具体属性名)|

---

### 2.2 次级标题栏 Secondary app bar(通用 / App bar 页)

- **id**: `300759:105200`(SET) — **基线默认值**,新 fileKey 查 `cache/<fileKey>.json` 中 `"Secondary app bar"`
- **尺寸**: 360 × 52
- **场景**: 二级/子页面顶部(详情/搜索结果/账号管理…)
- **触发词**: 次级标题栏 / 子页头部 / 详情页 header / 带返回的标题栏 / secondary app bar / 二级页头部
- **不要选我**: 一级页 → 用 2.1
- **变体轴**: `导航区 Leading`(On/Off) × `工具区 Center`(On/Off) × `通用区 Trailing`(On/Off)
- **变体 → node id**(id 均为基线默认值,新 fileKey 查 `"Secondary app bar"` variantIds):

  | 导航 | 工具 | 通用 | node id |
  |:--:|:--:|:--:|---------|
  | On | Off | Off | `300759:105416` |
  | On | Off | On  | `300759:105193` |
  | On | On  | On  | `300759:105370` |
  | On | On  | Off | `300759:105201` |
  | Off| Off | Off | `300759:105268` |
  | Off| Off | On  | `300759:108124` |
  | Off| On  | On  | `300759:105236` |
  | Off| On  | Off | `300759:105442` |

- **变体决定规则**:
  - 提到"返回""带返回""能回退" → 导航=On
  - 提到"分段""切换 tab""选项切换" → 工具=On
  - 提到"搜索""通知""更多""右侧图标" → 通用=On
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 标题文字 | TEXT | 页面名 |
  | 通用区图标 | 嵌套实例 ×1–3 | 默认 搜索/通知/更多;按需 swap |

---

### 2.3 分组列表 Grouped list(通用 / Lists 页)

- **id**: `205941:188594`(SET) — **基线默认值**,新 fileKey 查 `"分组列表 Grouped list"`
- **尺寸**: 360 × 64(单行)
- **场景**: 设置类卡片列表(设置/账号/隐私/关于…)
- **触发词**: 设置项 / 分组列表 / 卡片化列表 / 圆角列表 / 设置入口 / setting list / grouped list / ColorOS 设置项
- **不要选我**: 全屏无圆角的纯列表 → 用 平铺列表 `230533:116446`
- **变体轴**: `位置 Position`(顶部/中间/底部/独立 — 决定圆角) × `状态 State`(可用/悬停/聚焦/按压/不可用)
- **分组拼法**: `itemSpacing:0` 的竖向 AL 容器,内放 顶部 + N×中间 + 底部 行(行自带圆角/背景);组与组之间留 16 间距
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 标题 | TEXT "标题 Title" | 行名(个人信息/播放与音质…)|
  | 描述 | TEXT "描述 Description" | 可选副标题;不需要时 `描述 Description#38:1=false` |
  | 图标 | `.图标 Icon 24` 内嵌实例 swap | 图标库 id |
  | 附加操作 | `.附加操作 Trailing` 内 setProperties | 箭头/开关/状态赋值+单箭头/... |
  | 右侧赋值文字 | trailing 内 TEXT | 状态赋值类型时显示 |

- **配方**(✅ 9 行全跑通):

  ```js
  const inst = set.defaultVariant.createInstance();
  inst.setProperties({ "位置 Position": "顶部 Top" });

  // 图标位 + swap
  inst.findOne(n=>n.name===".分组列表 Grouped list")
      .setProperties({ "图片类型 Image type": "图标 Icon 24" });
  inst.findOne(n=>n.name===".图标 Icon 24")
      .setProperties({ "Instance#231753:12": "<icon node id>" });

  // 描述显隐
  inst.findOne(n=>n.name===".列表文字 List text")
      .setProperties({ "描述 Description#38:1": false });

  // 标题(必须先换字体)
  const t = inst.findOne(n=>n.type==="TEXT" && n.name==="标题 Title");
  t.fontName = { family:"Noto Sans SC", style:"Regular" };
  t.characters = "播放与音质";

  // 附加操作
  const tr = inst.findOne(n=>n.name===".附加操作 Trailing");
  tr.setProperties({ "附加 Trailing": "状态赋值 + 单箭头" });
  // 状态赋值类型 → 改 trailing 内 TEXT
  const vt = tr.findAll(n=>n.type==="TEXT")[0];
  vt.fontName={family:"Noto Sans SC",style:"Regular"};
  vt.characters = "高品质";
  ```

- **相关**: 分组标题 Group title `146597:147178` / 分割线 `185303:205161` / 平铺列表 `230533:116446`

---

### 2.4 底部导航栏 Bottom navigation bar(通用 / Bottom nav 页)

- **id**: `146597:148345`(SET) — **基线默认值**,新 fileKey 查 `"底部导航栏 Bottom navigation bar"`
- **尺寸**: 360 × 104
- **场景**: 非音乐场景的 App 底部 tab
- **触发词**: 底部导航 / tab bar / bottom nav / 底部 tab / 底部选项卡
- **不要选我**: 音乐 App 底部(尤其带 mini 播放器)→ 用 2.9 BottomNavigationBar(音乐)
- **变体轴**: `FAB`(Off/On) × `选项数量`(2/3/4/5)
- **常用**: `FAB=Off, 选项数量=4`
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 每个 `.Option` | 嵌套实例 `225941:32761`,配置=图标/图片,选中 On/Off | swap 图标 + 改文字 + 选中态 |

---

### 2.5 MusicSearchAppBar 音乐头部(音乐业务页)

- **id**: `403142:79549`(COMPONENT) — **基线默认值**,新 fileKey 查 `"MusicSearchAppBar"`
- **尺寸**: 360 × 132
- **场景**: 音乐 App **首页**或**主搜索页**顶部
- **触发词**: 带搜索的音乐头部 / 音乐首页顶部 / 音乐搜索头 / music search header / 顶部 + 搜索框 + 分类条
- **不要选我**: 子页面 → 用 2.10 音乐导航栏(`403142:41875`);纯通用搜索 → 用 Search bar 页
- **结构**: 状态栏 + 搜索输入框 + 扫码/下载图标 + **下方 5 项分类 tab 条**
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 搜索框 placeholder | TEXT | 默认"搜索...";按需改 |
  | 分类 tab × 5 | 嵌套实例 | 默认"Option × 5";改文字 + 选中态 |
- **配方**: 直接 `createInstance()`,默认状态即可可用;改 tab 文字时进 `.Option` 嵌套改 characters

---

### 2.6 homeQuickEntry 首页快捷入口(音乐业务页)

- **id**: `403125:84295`(SET) — **基线默认值**,新 fileKey 查 `"homeQuickEntry"`
- **尺寸**: 146 × 62(支持 FILL 缩到 ~78,4 列/360 稳定)
- **场景**: 音乐首页顶部下方的快捷功能入口区
- **触发词**: 快捷入口 / 首页入口 / 网格入口 / quick entry / 2行4列 / 顶部入口块 / 入口图标块
- **变体轴**: `type` = `2line` / `line`(单/双行文字)
- **布局规约**: 装进竖向 AL(2 行),每行横向 AL,4 个 item `layoutSizingHorizontal=FILL`
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 入口图标 | 内嵌图片(默认 FM Music)| 图标库 swap |
  | 入口文字 | TEXT | 入口名(每日推荐/排行榜/电台…)|

---

### 2.7 songList 歌曲行(音乐业务页)

- **id**: `403122:36068`(SET) — **基线默认值**,新 fileKey 查 `"songList"`
- **尺寸**: 360 × 66(`base`/`number`)或 360 × 72(`cover`)
- **场景**: 任何展示歌曲的列表(热歌/搜索结果/歌单内/猜你喜欢)
- **触发词**: 歌曲行 / 歌曲列表 / 单曲列表 / 热歌列表 / song list / 单曲推荐 / 猜你喜欢 / 推荐单曲
- **变体轴**: `Property 1` = `base` / `baseButton` / `cover` / `coverButton` / `number` / `numberButton`;`Property 2` = `default` / `hover` / `playing`
- **变体决定规则**:
  - 榜单/Top 类 → `number`(带序号)
  - 普通歌曲列表 → `cover` 或 `base`
  - 带"播放""下载"等按钮 → `*Button` 系列
- **常用变体**:
  - 榜单序号歌曲行(default):`403122:36144`
  - 封面歌曲行(default):`403122:36105`
  - 播放中状态:`*, Property2=playing`
- **3 列×3 行布局**(经典):
  - 横向 track HUG 横向,内放 3 列(每列 FIXED 宽 304,竖向 AL,3 个 songList 实例 FILL 横向)
  - phone `clipsContent=true` → 第二列 peek ~28px
- **有序封面列表**(组件库无 cover+number 组合变体时的实现):
  - 选 `cover` 变体实例化
  - 覆盖歌名 TEXT 时前缀加序号: `song.rank + " " + song.title` → `"1 七里香"`
  - 见 [snippets.md §13](references/snippets.md)
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 曲名 | TEXT | 歌名(默认 "Song Name")|
  | 艺人·专辑 | TEXT | "歌手 - 专辑" |
  | 序号 | TEXT(number 变体)| 1/2/3... |
  | 封面 | 图片(cover 变体)| swap |
  | VIP 角标 | listTag 嵌套 | type=primary/secondary |

---

### 2.8 musicCard 音乐卡片(音乐业务页)

- **id**: `403128:73933`(SET) — **基线默认值**,新 fileKey 查 `"musicCard"`
- **场景**: 音乐首页/分类页的横滑卡片区(歌单/榜单/电台/专辑/视频…)
- **触发词**: 音乐卡 / 歌单卡 / 榜单卡 / 专辑卡 / 电台卡 / 视频卡 / 横滑卡 / music card / 推荐卡
- **变体轴**: `Property 1` = `songlist` / `radio` / `video` / `ablum` / `ranking` / `popular`
- **变体决定规则**:

  | 用户说 | 选变体 | id | 尺寸 |
  |--------|--------|----|------|
  | 热门歌单 / 推荐歌单 / playlist | `songlist` | `403125:84170` | 104×152 |
  | 榜单 / 排行榜 / ranking | `ranking` | `403125:84239` | 239×264(大,内嵌 Top3)|
  | 专辑推荐 / album | `ablum` | `403125:84224` | 326×130(横宽)|
  | 视频推荐 / MV | `video` | `403125:84205` | 160×137 |
  | 电台 / radio | `radio` | `403125:84186` | 104×152 |
  | 热门活动 / popular | `popular` | `403125:84288` | 160×104 |

- **布局**: 横向 track(见 0 节规约),itemSpacing 12
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | 封面图 | IMG | swap;暂用默认 |
  | 主标题 | TEXT | 歌单名/榜单名/专辑名 |
  | 副标题 | TEXT | 播放量/简介/标签 |

---

### 2.9 BottomNavigationBar 音乐底部导航(音乐业务页)

- **id**: `403142:41961`(SET) — **基线默认值**,新 fileKey 查 `"BottomNavigationBar"`
- **场景**: 音乐 App 底部
- **触发词**: 音乐底部导航 / 底部导航带 mini 播放器 / mini player + tab / 底部 + 播放器 / bottom with mini player
- **不要选我**: 非音乐 App → 2.4(通用底部导航)
- **变体轴**: `Property 1` = `default`(纯 tab,360×104) / `miniPlayer`(只有播放器,360×96) / `barAndMiniPlayer`(播放器+tab,360×160)
- **变体决定规则**:
  - 提到"mini 播放器"+"底部 tab" → `barAndMiniPlayer` `403142:41959`
  - 只 mini 播放器悬浮 → `miniPlayer` `403142:41958`
  - 不要播放器 → `default` `403142:41960`
- **槽位语义**:
  | 槽位 | 类型 | 内容来源 |
  |------|------|---------|
  | mini 播放器 封面/标题/控件 | 嵌套 miniPlayer | 当前播放歌曲 |
  | 5 个 tab(音乐/听书/中心 play/本地/我的)| 嵌套 .Option | 文字 + 图标 swap + 选中态 |

---

### 2.10 其余音乐业务组件(简表)

| 组件 | 基线默认值 id | 类型 | 场景 / 触发词 | 新 fileKey 查 cache 中的名 |
|------|-------------|----|-------------|------------------------|
| miniPlayer(独立) | `403142:41575` | COMPONENT | 单独悬浮 mini 播放器 / "悬浮迷你播放器" | `"miniPlayer"` |
| listTag | `403122:36055` | SET(type=primary/secondary/tertiary/quaternary) | 列表角标(VIP / Hi-Res / 独家)/ "VIP 标签""音质标签" | `"listTag"` |
| playlistHeader | `403125:84306` | SET(allDownload/allIssue/allPlay/allPlayBtn/allSongs/allSongsBtn)| 歌单详情页头部 / "全部播放""全部下载" | `"playlistHeader"` |
| personEnter | `403132:26342` | SET(book/collect/coupon/dynamic/locol/purchased/ringtone)| 「我的」页入口块 / "我的电台""我的收藏" | `"personEnter"` |
| person/userCard | `403125:84414` | COMPONENT | 「我的」页用户卡 / "我的资料卡""用户信息卡" | `"person/userCard"` |
| 音乐导航栏 | `403142:41875` | COMPONENT | 音乐**二级页**头部 / "音乐二级页标题栏""返回+音乐标题" | `"音乐导航栏"` |
| searchRank | `403125:83981` | COMPONENT | 搜索页热搜榜 / "热搜""搜索榜单" | `"searchRank"` |
