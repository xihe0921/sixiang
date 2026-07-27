# 思享动效检查记录

## 第一轮：状态链路与回归

检查了新增知识、搜索进入详情、图谱聚焦、关联漫游、视图切换和 reduced motion。

- 发现领域内新建知识后立即打开详情 Sheet，遮住了新卡片的生长反馈。修复为保留在普通视图并只标记新卡片；用户可再主动打开详情。
- 发现并行 E2E 中一次编辑后刷新断言超时；单线程复测持久化路径连续通过，未修改数据层。
- 发现 Sheet 改为非模态后，点击主内容会触发 Radix 外部关闭并清空选中项。通过阻止 `onInteractOutside` 自动关闭修复；明确关闭按钮和 Escape 仍可退出。
- 聚焦、关联漫游和 reduced-motion 三条新增 E2E 通过。

## 第二轮：视觉、动效与性能

在 1440×1000 下实际检查首页、领域卡片、图谱聚焦和详情 Sheet，并保存逐帧截图。

- 首页入场保持克制，无节点持续漂浮、呼吸或流动连线。
- 图谱聚焦初版节点偏右，和 Sheet 距离过近；将 React Flow 聚焦中心额外偏移，使当前节点落在可见画布中央偏左。
- 新关系边初版使用过短 dash 长度，长边可能提前显现；调整为足够覆盖路径的单次绘制长度。
- Sheet 内容切换仅替换内部文章，不重挂整个 Sheet；补充记录置顶并显示“刚刚”。
- reduced motion 下取消节点缩放、扩散环和路径绘制，仅保留 80–120ms 淡入淡出。
- 图谱计算继续使用确定性布局、`memo` 和 `useMemo`；没有永久 `requestAnimationFrame`、blur 动画或鼠标跟随重渲染。

## 证据路径

- 静态截图：`docs/screenshots/motion-home.png`、`motion-graph-focused.png`、`motion-detail.png`
- 动效逐帧：`docs/motion/new-knowledge-item-01.png`、`new-knowledge-link-01.png`、`graph-focus-01.png`、`relation-navigation-01.png`、`view-switch-01-cards.png`、`view-switch-02-graph.png`、`supplement-added-01.png`、`search-focus-01-results.png`、`search-focus-02-located.png`
