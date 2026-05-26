/*
 * music-figma 组件扫描脚本
 *
 * 作用:扫描任意一份"OS 17.0 UIKit-AI"派生文件,把所有组件按 name 索引成
 *      cache/<fileKey>.json,后续按"组件名 → id"查询,fileKey 变了也能正常工作。
 *
 * 触发场景:
 *   - 用户首次贴出新 fileKey(cache 里没有该文件索引)
 *   - 用户说"刷新组件库"、"重新扫描组件"
 *   - AI 按名字查不到某个组件(组件库可能改名/新加)
 *
 * 用法(在 Claude Code 里):
 *   1. 加载 figma-use skill
 *   2. mcp__figma__use_figma 传入用户的 fileKey + 下方代码
 *   3. 把返回的 JSON 写到 cache/<fileKey>.json
 *
 * 注意:本脚本只扫"组件",不扫图标。图标用 refresh-icons.js 单独扫
 *      (因为图标有 2385 个,返回会被 20KB 截断,需要分批)。
 */

figma.skipInvisibleInstanceChildren = true;

const componentsByName = {};
const pagesByName = {};
const errors = [];

// 跳过图标专属页(图标数量大,单独走 refresh-icons.js)
const SKIP_PAGES = ["图标", "Icons", "图标 & 插画", "Icons & Illustrations"];

// 1. 遍历每一页扫组件(包括 COMPONENT 和 COMPONENT_SET)
for (const page of figma.root.children) {
  pagesByName[page.name] = page.id;
  if (SKIP_PAGES.some(k => page.name.includes(k))) continue;
  await figma.setCurrentPageAsync(page);

  const nodes = page.findAllWithCriteria({ types: ["COMPONENT", "COMPONENT_SET"] });
  for (const n of nodes) {
    // 跳过 COMPONENT_SET 内的子 COMPONENT(它们是 variant)
    if (n.parent && n.parent.type === "COMPONENT_SET") continue;

    const entry = {
      id: n.id,
      type: n.type,
      page: page.name,
      size: `${Math.round(n.width)}x${Math.round(n.height)}`,
    };

    if (n.type === "COMPONENT_SET") {
      try {
        const defs = n.componentPropertyDefinitions || {};
        entry.variants = {};
        for (const [k, v] of Object.entries(defs)) {
          if (v.type === "VARIANT") entry.variants[k] = v.variantOptions;
          else entry.variants[k] = `(${v.type})`;
        }
        entry.default = n.defaultVariant ? n.defaultVariant.name : null;
        // 记录每个变体的 node id(关键:实例化时可直接用 variant id)
        entry.variantIds = {};
        for (const v of n.children) entry.variantIds[v.name] = v.id;
      } catch (e) {
        entry.error = e.message;
        entry.variantNames = (n.children || []).slice(0, 30).map(v => v.name);
        errors.push({ id: n.id, name: n.name, err: e.message });
      }
    }

    componentsByName[n.name] = entry;
  }
}

// 2. 找已知样板页(按 name 关键词,便于 clone 复用)
const sampleKeywords = ["首页", "我的", "播放页", "搜索", "发现", "歌单", "榜单",
                        "Home", "Discover", "Me", "Player", "Search", "Playlist", "Ranking"];
const samplePages = {};
for (const p of figma.root.children) {
  if (!p.children) continue;
  for (const c of p.children) {
    if (c.type !== "FRAME") continue;
    if (sampleKeywords.some(k => c.name.includes(k))) {
      samplePages[c.name] = { id: c.id, page: p.name, size: `${Math.round(c.width)}x${Math.round(c.height)}` };
    }
  }
}

return {
  fileKey: figma.fileKey || "<由调用方写入>",
  scannedAt: new Date().toISOString().slice(0, 10),
  pagesByName,
  totalComponents: Object.keys(componentsByName).length,
  componentsByName,
  samplePages,
  knownErrors: errors,
};
