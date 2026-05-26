/*
 * music-figma 图标扫描脚本(分批版)
 *
 * 作用:扫描"图标"页(默认 page name 为「图标」),按分类 frame 收集所有图标
 *      [id, name],输出 cache/<fileKey>-icons.json。
 *
 * 触发场景:
 *   - 用户首次贴出新 fileKey,且需要用到图标 swap
 *   - 用户说"刷新图标"
 *
 * 注意:返回值过大会被 20KB 截断,所以分批运行。
 *      用法:每次传 startIdx + count,迭代到所有分类都拿完,合并写入 cache 文件。
 *
 * 单次 use_figma 调用方式:
 *   传入 fileKey + 下方代码,代码顶部把 START_IDX 和 BATCH_SIZE 替换为本次扫描的范围。
 */

// === 配置(每次调用前调整) ===
const START_IDX = 0;          // 从第几个分类 frame 开始(0 索引)
const BATCH_SIZE = 5;         // 本次扫几个分类
const ICON_PAGE_NAMES = ["图标", "Icons", "图标 & 插画"];
// =============================

figma.skipInvisibleInstanceChildren = true;
const iconPage = figma.root.children.find(p => ICON_PAGE_NAMES.some(n => p.name.includes(n)));
if (!iconPage) return { error: "未找到图标页,常见 name:图标 / Icons" };
await figma.setCurrentPageAsync(iconPage);

const allFrames = iconPage.children.filter(c => c.type === "FRAME" || c.type === "SECTION");
const batch = allFrames.slice(START_IDX, START_IDX + BATCH_SIZE);

const out = {};
for (const tf of batch) {
  const comps = tf.findAllWithCriteria({ types: ["COMPONENT"] })
    .filter(c => !c.parent || c.parent.type !== "COMPONENT_SET");
  if (comps.length > 0) out[tf.name] = comps.map(c => [c.id, c.name]);
}

return {
  iconPageId: iconPage.id,
  totalCategoryFrames: allFrames.length,
  scannedRange: `${START_IDX}..${START_IDX + batch.length - 1}`,
  categories: out,
  nextStartIdx: START_IDX + batch.length < allFrames.length ? START_IDX + batch.length : null,
};
