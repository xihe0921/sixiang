# Editorial Knowledge Garden Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把现有思享 MVP 深化为带可折叠导航、双图谱布局、认知聚焦和档案式阅读体验的编辑式知识花园。

**Architecture:** 保留 React Router、Dexie、服务层和备份数据结构，只在展示层增加确定性图布局和本地 UI 偏好。图谱数据由纯函数派生，页面用 URL `item` 作为跨普通视图、图谱和详情的共享选择状态。

**Tech Stack:** React 19、TypeScript、XYFlow、Radix UI、Dexie、Vitest、Testing Library、Playwright、CSS。

## Global Constraints

- 不修改 IndexedDB schema、仓储接口或备份 schemaVersion。
- 不增加后端依赖、WebGL、Three.js 或大型动画库。
- 仅实现“星群 / 关系”两种图谱模式。
- 支持 `prefers-reduced-motion`、`prefers-contrast: more` 和键盘选择。
- 移动端优先普通视图。

---

### Task 1: 图谱派生与布局

**Files:**
- Modify: `src/graph/graphData.ts`
- Modify: `src/types/index.ts`
- Test: `tests/unit/core.test.ts`

**Interfaces:**
- Produces: `buildGlobalGraph(domains, items, links, options?)`
- Produces: `buildDomainGraph(domain, items, links, options?)`
- Produces: `GraphLayoutMode = 'constellation' | 'relations'`

- [ ] 添加失败测试：全局图包含领域和知识节点，领域图包含中心及跨领域外围节点。
- [ ] 运行 `pnpm test tests/unit/core.test.ts`，确认因缺少新节点而失败。
- [ ] 实现确定性星群布局、关系同心布局、节点层级数据和边类型数据。
- [ ] 再次运行单元测试并确认通过。

### Task 2: 图谱组件与认知聚焦

**Files:**
- Modify: `src/components/KnowledgeGraph.tsx`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/pages/DomainPage.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

**Interfaces:**
- Consumes: Task 1 图谱节点中的 `kind`、`external`、`relationCount`、`dimmed`
- Produces: `KnowledgeGraph` 的 `selectedId`、`layoutMode`、`onCanvasClick`

- [ ] 添加失败 E2E：图谱视图显示“星群 / 关系”，点击知识节点打开详情并保持焦点。
- [ ] 运行目标 E2E，确认控件和焦点行为尚不存在。
- [ ] 实现三层节点、关系线型、模式切换、画布退出聚焦、ARIA 与键盘操作。
- [ ] 运行目标 E2E，确认通过。

### Task 3: 可折叠侧栏

**Files:**
- Modify: `src/components/AppShell.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

**Interfaces:**
- Produces: localStorage 键 `sixiang-sidebar-collapsed`

- [ ] 添加失败 E2E：桌面侧栏可折叠、主内容扩展、刷新后保持状态。
- [ ] 运行目标 E2E，确认找不到“折叠导航”按钮。
- [ ] 实现桌面折叠按钮、图标模式、标题提示和持久化；保持移动抽屉行为。
- [ ] 运行目标 E2E，确认通过。

### Task 4: 首页和最近生长

**Files:**
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

- [ ] 更新失败断言：页面具有“我的知识世界”和“最近生长”。
- [ ] 运行目标 E2E，确认旧文案导致失败。
- [ ] 收敛个人签名、统计、图谱和最近变化结构，领域索引降级。
- [ ] 运行目标 E2E，确认通过。

### Task 5: 普通视图密度与联动

**Files:**
- Modify: `src/pages/DomainPage.tsx`
- Modify: `src/components/KnowledgeCard.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

- [ ] 添加失败 E2E：支持“舒展 / 紧凑”并持久化，详情选择切换视图后保留。
- [ ] 运行目标 E2E，确认密度控制不存在。
- [ ] 实现密度偏好、卡片元信息、选中态与滚动定位。
- [ ] 运行目标 E2E，确认通过。

### Task 6: 档案详情与渐进式表单

**Files:**
- Modify: `src/components/KnowledgeDetail.tsx`
- Modify: `src/components/KnowledgeForm.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

- [ ] 添加失败 E2E：新建表单默认显示核心字段和“继续补充”，详情显示档案元信息。
- [ ] 运行目标 E2E，确认新结构不存在。
- [ ] 实现渐进披露、档案重点、补充时间线和底部来源/更新时间。
- [ ] 运行目标 E2E，确认通过。

### Task 7: 视觉、响应式、性能与最终验证

**Files:**
- Modify: `src/index.css`
- Modify: `docs/visual-enhancement-review.md`
- Create: `docs/screenshots/enhanced-*.png`

- [ ] 完成 Token、纸张纹理、点阵、聚类晕染、短过渡和高对比媒体查询。
- [ ] 运行 `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build`。
- [ ] 在四种视口检查溢出和主要流程，保存六张指定截图。
- [ ] 进行第一轮复核，修复结构、裁切、重叠和密度问题。
- [ ] 进行第二轮复核，修复细节、响应式、焦点和动效问题。
- [ ] 再次运行完整验证并记录真实结果。
