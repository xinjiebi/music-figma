# music-figma

一个 Claude Code skill：在 **OPPO ColorOS 17 音乐业务 Figma UIKit** 文件中，用一句中文描述自动搭建音乐 App 的真组件实例页面（首页 / 设置 / 播放器 / 歌单 / 榜单 / 搜索 / 我的 等）。

> 核心原则：**所有 UI 区域优先走真组件实例化，不手搭**。

## 这个 skill 能做什么

- **一句话搭页**：「搭一个带搜索的音乐首页，含热歌榜单和底部导航」→ 自动生成真组件实例页面
- **多副本支持**：每个用户拷贝 UIKit 到自己工作区会得到不同 fileKey，skill 通过 `cache/<fileKey>.json` 自动校准组件 ID 映射
- **图标语义搜索**：2385 个图标按 23 个分类离线索引，支持语义匹配（"搜索图标" → 命中 `01通用` 分类）
- **页面骨架统一**：Status bar → header → sections → bottom，遵循 `layout-rules.md` 规约
- **基线开箱即用**：仓库自带 OS 17.0 UIKit-AI（`fileKey: ycv5kX0fZzvUMv8UvPngkQ`）的完整组件 + 图标缓存

## 安装

把这个仓库 clone 到 Claude Code 的 skills 目录：

```bash
git clone git@github.com:xinjiebi/music-figma.git ~/.claude/skills/music-figma
```

或者用 HTTPS：

```bash
git clone https://github.com/xinjiebi/music-figma.git ~/.claude/skills/music-figma
```

> ⚠️ 必须 clone 到 `~/.claude/skills/music-figma/` 这个固定路径，Claude Code 才能识别。

## 使用

在 Claude Code 中：

```
/music-figma 搭一个带搜索的音乐首页
```

或者直接描述需求：

```
用 music-figma 帮我在 [Figma 链接] 里搭一个歌单详情页
```

**触发场景**：用户提到「音乐 App」「OPPO 音乐」「ColorOS 音乐」「灵犀音乐」「mini 播放器」「歌单详情页」「音乐 UIKit」等，会自动调用此 skill。

## 前置依赖

- Claude Code（Anthropic 官方 CLI）
- Figma MCP（用于读写 Figma 文件）

## 仓库结构

```
music-figma/
├── SKILL.md                                # 主入口，定义触发逻辑和标准流程
├── manifest.md                             # 组件深度条目（场景/触发词/槽位语义）
├── cache/
│   ├── ycv5kX0fZzvUMv8UvPngkQ.json         # 基线 OS 17.0 UIKit-AI 组件
│   └── ycv5kX0fZzvUMv8UvPngkQ-icons.json   # 基线图标（2385 个，23 分类）
├── scripts/
│   ├── refresh-components.js               # 扫组件（跳图标页）
│   └── refresh-icons.js                    # 扫图标（分批）
└── references/
    ├── snippets.md                         # 常用代码片段
    ├── layout-rules.md                     # 布局规约
    └── page-templates/
        ├── list-type.md                    # 列表型页面骨架
        ├── profile-type.md                 # 个人中心型骨架
        └── immersive-type.md               # 沉浸式骨架
```

其他 fileKey 副本的 cache（用户自己拷贝 UIKit 后生成的）通过 `.gitignore` 排除，不进仓库。

## 标准流程

详见 [SKILL.md](./SKILL.md)。简要：

1. **Step -1**：获取 / 确认 Figma 链接，检查 `cache/<fileKey>.json` 是否存在；不存在则自动扫描
2. **Step 0**：拆解用户需求（场景/模块顺序/组件指纹/数量/内容意图/隐式约定）
3. **Step 0.5**：模块清单确认（用户没说"直接搭"就必须确认）
4. **Step 1~5**：识别页面类型 → 查 cache 锁组件 → 变体决策 → 图标 swap → 复述布局
5. **Step 6**：分段 `use_figma` 拼页面（每次 ≤ 10 ops，单次返回 ≤ 20KB）
6. **Step 7**：截图验证

## 硬性规则

- **R1**：Step -1 和 Step 0.5 不可跳过
- **R2**：优先组件，禁止手搭
- **R3**：改组件文字前必须加载字体替身（`Noto Sans SC`）
- **R4**：钻嵌套子实例改属性，不要假设顶层暴露
- **R5**：node id 是主键，永远从 cache 查
- **R6**：页面骨架统一 + Status bar 强制规则
- **R7**：单次 `use_figma` 返回 ≤ 20KB

## 多人 / 多副本支持

每个用户拷贝 UIKit 到自己工作区会得到不同 fileKey。skill 自动支持：

1. 用户贴新链接 → AI 解析 fileKey
2. 检查 `cache/<新 fileKey>.json` —— 没有 → 自动扫描（分批）→ 写入新 cache
3. 后续操作走新 fileKey

原版基线 cache 保留，**多个 fileKey 共存互不影响**。

## License

MIT
