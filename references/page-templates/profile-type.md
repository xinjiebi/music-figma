# 个人中心型页面骨架（我的 / 用户主页 / 设置 等）

> ⚠️ 本模板从旧 oppo-music-figma 合并，ID 引用已过时。所有硬编码 ID 请通过 `cache/<fileKey>.json` 按组件名查询替换。

## 整体骨架

```
y=0     navTopBar (type=base 92h，仅右上 🔍 🔔 ⋮)
y=92    person (type=userCard, 360x66) —— 紧贴 navTop，间距 0
y=158+24 memberCard (328x56, x=16) —— 会员中心黄卡
y=238+16 person (type=enter, 568x108) —— 横向 5 圆形入口
y=...   [更多业务模块按需，列表用 分组列表 / songList / 自绘业务卡]
y=底部   navBottomBar (type=barAndMiniplayer, 124h)
```

## 头部三件套（固定样式，不要改）

```js
// ID 请通过 cache 按名查询：
//   personSet = componentsByName["person/userCard"] 或 componentsByName["personEnter"]
//   memberCardComp = componentsByName[...] (需扫描确认)
const personSet = await figma.getNodeByIdAsync('<从 cache 查 person/userCard id>');

// 1. userCard（头像 + 名字 + chips + CTA 按钮）
const userCard = personSet.defaultVariant.createInstance();
userCard.setProperties({ type: 'userCard' });
page.appendChild(userCard);
userCard.x = 0; userCard.y = 92;       // 紧贴 navTop，间距 0

// 2. memberCard（黄底会员卡）
const memberCard = (await figma.getNodeByIdAsync('<从 cache 查 memberCard id>')).createInstance();
page.appendChild(memberCard);
memberCard.x = 16; memberCard.y = 158 + 24;  // userCard 下方 24 间距，左 16 padding

// 3. person/enter（横向 5 圆形入口，568 宽）
const enter = personSet.defaultVariant.createInstance();
enter.setProperties({ type: 'enter' });
page.appendChild(enter);
enter.x = 0; enter.y = 238 + 16;  // memberCard 下方 16 间距（注意只 16，不是 24）
```

## 后续业务模块

头部三件套之后可以堆其他模块（订单 / 优惠券 / 设置入口 / 帮助 等），用 `分组列表 Grouped list` 或自绘卡。

模块间距按通用规则 24 px。

## 已有样板

- 我的页 instance 版：原 fileKey 样例 `286:4294`
- 我的页原版：原 fileKey 样例 `279:3592`
