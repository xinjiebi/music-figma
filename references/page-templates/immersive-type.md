# 沉浸式页面骨架（播放页 / 全屏视图 / 启动页）

> ⚠️ 本模板从旧 oppo-music-figma 合并，ID 引用已过时。所有硬编码 ID 请通过 `cache/<fileKey>.json` 按组件名查询替换。

## ⚠️ 重要：播放页**不要用 instance 重做**

播放页是设计师定制的全自绘页面（封面背景模糊 + 自定义控件），跟组件库几乎无关。**AI 直接 clone 现有节点引用**：

```js
// 从 cache 或当前 page 按 name 查找已有播放页 frame，然后 clone
const playerSrc = await figma.getNodeByIdAsync('<播放页 frame id>');
const player = playerSrc.clone();
createPage.appendChild(player);
player.x = <空位>; player.y = 0;
```

## 沉浸式页面的特征（如果非要从头画）

```
y=0      statusBar (instance，含状态栏)
y=40     顶部 tab 行（自绘：3 个文字 tab + 右上分享 icon）
y=104    中央大封面 (300×300 rect，圆角 12)
y=428    标题 + 副 + 右侧播放量 (自绘文字)
y=510    歌词预览（2 行透明白色）
y=592    4 状态 icon (闹钟 / 音质 / 计时 / 列表)
y=652    进度条 (280 宽槽 + 时间标签)
y=696    播放控件 (5 slot，中央大圆 56×56 白底)
y=784    gesturesBar (instance)
```

## 沉浸式 ≠ 列表型

| 项 | 列表型 / 个人中心型 | 沉浸式 |
|---|---|---|
| navTopBar | ✓ | ❌ 不用，自定义 tab |
| navBottomBar | ✓ | ❌ 不用，自定义控件 |
| navTopBar↔首模块 8 规则 | ✓ | ❌ 不适用 |
| 背景 | `#F5F5F5` 浅灰 | 沉浸式渐变 / 模糊封面 |
| 内容边距 | 16 | 30+（自定义） |
| 组件库使用率 | 80%+ | < 10% |

## 已有样板

- 播放页：原 fileKey 样例 `256:5566`（原版）/ `282:4613`（Examples）
