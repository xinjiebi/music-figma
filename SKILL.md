---
name: music-figma
description: |
  在 OPPO ColorOS 17 音乐业务 Figma UIKit 文件中,按一句中文描述直接搭建音乐 App 的真组件实例页面
  (首页 / 设置 / 播放器 / 歌单 / 榜单 / 搜索 / 我的 等)。支持任意 fileKey 副本——别人把组件库拷贝到自己工作区也能用,
  AI 会自动按 fileKey 校准组件 ID 映射,缓存到 cache/<fileKey>.json。
  核心原则:**所有 UI 区域优先走真组件实例化,不手搭**。

  必须触发的场景:
  - 用户提到「音乐 App」「音乐首页」「OPPO 音乐」「ColorOS 音乐」「灵犀音乐」「mini 播放器」「热歌列表」「专辑推荐」「带搜索的音乐头部」「歌单详情页」「榜单页」「音乐播放器界面」「音乐 UIKit」「music-figma」
  - 用户描述「音乐组件库」「音乐业务组件」并要求设计
  - 用户提供 figma.com/design/... 链接 + 上下文是音乐场景
  - 用户描述里同时出现「音乐」+「Figma / 设计 / 搭页面 / 验证 / 出图」
  - 用户明确说「使用 music-figma」「走 music-figma」
  - 用户说「换 Figma 文件」「刷新组件库」「重新扫描组件」(音乐场景下)

  与其他 skill 的区分:
  - 通用 ColorOS UIKit(非音乐)→ 走 `coloros-uikit-designer`(独立 fileKey)
  - 纯 Figma 写入操作(无音乐 UIKit 上下文)→ 走 `figma-use`
  - 音乐 UIKit 场景 → **本 skill 强制优先**
compatibility: |
  必备 MCP 工具:
  - mcp__figma__use_figma(所有创建/写入操作,必备)
  - mcp__figma__get_metadata、mcp__figma__get_screenshot、mcp__figma__get_design_context(读取与调试)
  自带前置 skill:调 use_figma 前必须先按 `figma-use` skill 约定加载
---

# music-figma — 一句话搭音乐 App 真组件页面

让 AI 在 OPPO ColorOS 17 音乐业务 UIKit 文件里,**按一句中文描述自动拼出**音乐 App 的整页/单模块。所有组件映射、变体 ID、图标库都已离线索引,通过 fileKey 校准机制支持多副本。

---

## 🚨 硬性规则(违反即停止重做)

### R1. Step -1 和 Step 0.5 不可跳过
- **Step -1**:不知道 fileKey 就不能开工。先解析用户消息里的 figma 链接;没贴 → 反问;贴了 → 解析 fileKey,然后看 `cache/<fileKey>.json` 是否存在。
- **Step 0.5**:拆解需求后**必须向用户展示模块清单并确认**。用户说"直接搭"/"不用问"才可跳过。模糊描述(如"搭一个音乐页面")必须确认。

### R2. 优先组件,禁止手搭
所有可映射到 UIKit 的元素(标题栏、列表、Tab、底部导航、卡片、行、按钮、开关、对话框、输入框…)**必须**实例化。手搭只允许于 section 标题文字、纯装饰文本。

### R3. 字体替身(改组件文字时必须)
组件默认字体 `OPPO Sans 4.0` 本地加载不到 → 改 characters 前先 `t.fontName = { family:"Noto Sans SC", style:"Regular"|"Medium" }` 然后再赋 characters。或用 [snippets.md §3](references/snippets.md) 的 `loadFont()` 兜底。

### R4. 钻嵌套子实例改属性,不要假设顶层暴露
列表行的图标 / 标题 / 附加操作、底部导航的 Tab、所有"看起来像槽位的"东西基本都是嵌套实例。用 `inst.findOne(n => n.name === "<子实例名>").setProperties({...})`。

### R5. node id 是主键(且**永远从 cache 查**)
**不要凭记忆写 ID**——cache 里的 ID 才是当前 fileKey 的事实。不同 fileKey 副本 ID 完全不一样。读 `cache/<fileKey>.json` 后按组件名查。

### R6. 页面骨架统一 + Status bar 规则 + 横滑 peek 规约 + 页面归属

**页面归属**:所有搭建产物必须放在已有的 **`Create Page`** 页面中，禁止 `figma.createPage()` 新建 page。先 `find(p => p.name === "Create Page")` 切过去再创建。

**页面骨架**（从上到下）: `Status bar` → `header` → `sections` → `bottom`。详见 [layout-rules.md](references/layout-rules.md)。

**Status bar 强制规则**:所有 app bar 组件（Primary/Secondary/MusicSearchAppBar）**都不自带 Status bar**。搭建页面时 phone 最顶部**必须额外插入 Status bar 实例**（`场景=默认 Default`，360×40），index 0。如头部组件自带 Status bar（目前库中无），则不再重复添加。

**横滑区**:列宽 304 peek 28、`HUG` 横向 + phone `clipsContent=true`。

### R7. 单次 use_figma 返回 ≤ 20KB
超过会被截断。复杂操作分批:每次 ≤ 10 ops,扫描组件按 page 拆,图标必须分批(见 `scripts/refresh-icons.js`)。

---

## 标准流程

### Step -1:获取 / 确认 Figma 链接(**第一步,不可跳过**)

1. **检查用户消息**有无 `figma.com/design/<fileKey>/` 链接:
   - 有 → 用 [snippets.md §1 parseFigmaUrl](references/snippets.md) 解析出 fileKey
   - 没有 → 反问用户:"请把你的 Figma 文件链接贴过来(音乐 UIKit 文件或衍生副本)"

2. **拿到 fileKey 后**,检查 `~/.claude/skills/music-figma/cache/<fileKey>.json`:
   - **存在** → Read 它,本会话所有"按名字查组件 / 拿 id"都用这份 cache。进 Step 0。
   - **不存在** → 告诉用户"这是新 fileKey,我先扫描组件库(一次性 ~30 秒)",按 [scripts/refresh-components.js](scripts/refresh-components.js) 跑一遍 use_figma:
     - 返回值过大可能被截断 → 按 page 分批扫描,合并写入 cache 文件
     - 同时如果用户要用到图标 → 跑 [scripts/refresh-icons.js](scripts/refresh-icons.js) 分批扫,写入 `cache/<fileKey>-icons.json`
   - **同会话记忆**:fileKey 取到后,后续操作都用它,不再问。

3. **基线 fileKey**:`ycv5kX0fZzvUMv8UvPngkQ`(OS 17.0 UIKit-AI)已预置完整 cache,包括组件 + 图标,**直接可用**,无需扫描。

### Step 0:拆解用户需求的 6 类信号

把用户描述切成:
- **① 场景 / 域**:音乐首页 / 设置 / 歌单 / 播放器 / 搜索 / 我的
- **② 模块顺序**:头部 → 各 section → 底部
- **③ 组件指纹**:"带搜索的""带返回的""带 mini 播放器的""3 列 3 行""带开关的"
- **④ 数量 / 布局**:"2 行 4 列""3 列每列 3 行""5 个 tab"
- **⑤ 内容意图**:"热歌""榜单""猜你喜欢""个人信息" → section 标题 + 图标语义
- **⑥ 隐式约定**:走 [layout-rules.md](references/layout-rules.md) 规约

不清楚时用 AskUserQuestion 列 2-4 个选项,**不要瞎猜**。

### Step 0.5:模块确认(不可跳过)

Step 0 拆解完成后,**必须向用户展示识别出的模块清单**,用 `AskUserQuestion` 让用户确认:

**提问格式**:
> 我理解的页面结构如下,请确认或调整:
> - 头部: `Secondary app bar`(返回+标题)
> - Section 1: `playlistHeader`(头图+全部播放)
> - Section 2: `songList cover` × 8首(歌曲列表)
> - 底部: 无(歌单详情页通常无底部导航)
>
> 对吗? 需要增删模块吗?

**AskUserQuestion 选项设计**:
- 选项 1: "✅ 确认,按这个搭"
- 选项 2~N: 常见增减项(如"+ 底部导航栏"、"+ 评论区入口"、"歌曲减为 5 首")
- 选项 Last: "📝 自定义"(让用户自由输入调整)

**规则**:
- **用户没确认前不能进 Step 1**
- 用户说"直接搭" / "不用问" → 可跳过确认,直接执行
- 用户给出模糊描述(如"搭一个音乐页面")→ 必须列清单确认

### Step 1:识别页面类型(可选)

| 用户说 | 页面类型 | 见模板 |
|---|---|---|
| "发现 / 首页 / 歌单详情 / 搜索 / 列表" | 列表型 | [list-type 见 oppo skills 参考](#) |
| "我的 / 用户主页 / 设置 / 会员中心" | 个人中心型 | userCard + memberCard + personEnter |
| "播放页 / 全屏 / 启动页" | 沉浸式 | clone 现有播放页 frame |

### Step 2:查 cache 锁组件

Read `cache/<fileKey>.json`。对每个模块,按 ③ 触发词找命中的组件:
- 命中 → 拿 `componentsByName[<name>].id` 和 `variantIds`
- 没命中(组件未在 cache 中) → 进 Step 2a

### Step 2a(增量扫描)

1. Read [manifest.md](manifest.md) 的 1 节,找对应分类 page 的 id(如 `Switch 开关` = `398928:112192`)
2. 用 scripts/refresh-components.js 的逻辑,只扫这一页,把结果 merge 进 `cache/<fileKey>.json` 的 `componentsByName`
3. 继续 Step 3

### Step 3:变体决策

每个 cache 条目里:
- `variants`:轴及取值
- `variantIds`:每个 ID 字符串 → node id(直接拿 id `createInstance()` 最稳)
- 没 `variantIds` 的:用 `set.defaultVariant.createInstance() + setProperties({...})`

### Step 4:图标 swap

Read `cache/<fileKey>-icons.json`,按 ⑤ 语义正则匹配,见 [snippets.md §6 findIcon](references/snippets.md)。
场景缩索引:
- 设置 / 我的页 → 先搜 `12设置`
- 音乐 App → 多用 `21互联网`(音乐/听书/VIP)
- 通讯 / 消息 → `03通信`;播放控制 → `04媒体`;安全 / 权限 → `13安全`;通用功能(搜索/分享/下载/编辑) → `01通用`

### Step 5:复述布局(可选,复杂页才需要)

简短文字描述每个模块的 组件 + 变体 + 高度 + 位置,问用户"按这个搭对吗?"。简单页跳过。

### Step 6:拼页面(分段 use_figma)

每次 ≤ 10 ops。先切到 `Create Page` → 骨架 → header → sections → bottomNav。配方见 [snippets.md §7–§10](references/snippets.md)。

### Step 7:截图验证

`await phone.screenshot({ scale: 1.5 })`。不对的地方进 `findOne` + setProperties 微调,**不要重建**。

---

## 其他常见请求

| 用户说 | 怎么做 |
|---|---|
| "换 Figma 文件" / 贴新链接 | 解析新 fileKey → 检查 cache → 不存在则扫描 → 后续用新 fileKey;旧 cache 保留 |
| "刷新组件库" / "重新扫描" | 跑 scripts/refresh-components.js,覆盖当前 fileKey 的 cache |
| "加 XX 模块到 [已有页面]" | 找到目标 frame → 追加模块,**注意 module 间距规则**(见 layout-rules) |
| "播放页" | **不要 instance 重做**,clone 现有播放页 frame(按 name 查找) |
| "刷新图标" | 跑 scripts/refresh-icons.js 分批扫,覆盖 `<fileKey>-icons.json` |

---

## 关键路径速查

| 想做的事 | 看哪 |
|---|---|
| 解析 figma 链接 / 字体加载 / instance 文字 override / 找图标 | [references/snippets.md](references/snippets.md) |
| 通用布局规则(边距/间距/陷阱) | [references/layout-rules.md](references/layout-rules.md) |
| 组件全表(场景/触发词/槽位语义/配方) | [manifest.md](manifest.md) |
| 查组件 id / variants | `cache/<fileKey>.json` |
| 查图标 id | `cache/<fileKey>-icons.json` |
| 刷新组件 | [scripts/refresh-components.js](scripts/refresh-components.js) |
| 刷新图标 | [scripts/refresh-icons.js](scripts/refresh-icons.js) |

## Token 节约

- SKILL.md 触发时已加载;**其他 references 按需 Read**
- 简单页一般只需:Read SKILL.md + cache/<fileKey>.json + snippets.md 部分章节
- 不要把整个 cache 复述进 prompt — 按 name 查到再用
- 图标 JSON 大(~90KB),只 Read 一次,从内存检索

## 文件结构

```
~/.claude/skills/music-figma/
├── SKILL.md                                # 主入口(本文件)
├── manifest.md                             # 组件深度条目(场景/触发词/槽位语义)
├── cache/
│   ├── ycv5kX0fZzvUMv8UvPngkQ.json         # 基线 OS 17.0 UIKit-AI 组件
│   ├── ycv5kX0fZzvUMv8UvPngkQ-icons.json   # 基线图标(2385 个,23 分类)
│   └── <fileKey>.json / <fileKey>-icons.json   # 其他副本(按需自动生成)
├── scripts/
│   ├── refresh-components.js               # 扫组件(跳图标页)
│   └── refresh-icons.js                    # 扫图标(分批)
└── references/
    ├── snippets.md                         # 常用代码片段
    ├── layout-rules.md                     # 布局规约
    └── page-templates/
        ├── list-type.md                    # 列表型页面骨架(首页/发现/搜索)
        ├── profile-type.md                 # 个人中心型骨架(我的/会员/设置)
        └── immersive-type.md             # 沉浸式骨架(播放页)
```

## 多人 / 多副本支持

每个用户拷贝 UIKit 到自己工作区会得到不同 fileKey。skill 自动支持:

1. 用户贴新链接 → AI 解析 fileKey
2. 检查 `cache/<新 fileKey>.json` —— 没有 → 自动扫描(分批) → 写入新 cache
3. 后续操作走新 fileKey

原版基线 cache 保留,**多个 fileKey 共存互不影响**。
