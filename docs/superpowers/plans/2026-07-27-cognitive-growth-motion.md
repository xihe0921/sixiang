# Cognitive Growth Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为思享实现统一、可访问、性能可控的认知生长动效系统。

**Architecture:** 以 URL `item` 参数维持选中上下文，以纯函数计算图谱层级，以一次性 ID 标记触发新增动画，以 React Flow 视口 API 完成聚焦和恢复。所有时间和缓动来自统一 Motion Tokens，CSS 和少量 Web Animations API 负责表现。

**Tech Stack:** React 19、TypeScript、React Router、React Flow、Radix Dialog、Vitest、Testing Library、Playwright、CSS。

## Global Constraints

- 不修改 Dexie/IndexedDB 数据层、正式知识模型和 JSON 备份格式。
- 不增加后端、云服务、Three.js、WebGL 或动画依赖。
- 支持 `prefers-reduced-motion`；100 节点内保持流畅。
- 禁止持续漂浮、呼吸、流动连线、弹跳、烟花、3D 倾斜和永久动画循环。

---

### Task 1: Motion foundation

**Files:** Create `src/design/motion.ts`, `src/motion/motionState.ts`; Test `tests/unit/motion.test.ts`.

- [ ] 写入对 token、reduced motion、聚焦层级、会话入场的失败测试。
- [ ] 运行 `pnpm test tests/unit/motion.test.ts`，确认因模块缺失失败。
- [ ] 实现纯函数与 CSS 变量导出。
- [ ] 重跑测试并确认通过。

### Task 2: Selection, view and focus continuity

**Files:** Modify `src/pages/DomainPage.tsx`, `src/components/KnowledgeGraph.tsx`, `src/components/KnowledgeDetail.tsx`; Test `tests/components/motion-flow.test.tsx`.

- [ ] 写入视图切换保持选中、关联漫游不关闭 Sheet、Escape 返回焦点的失败测试。
- [ ] 运行组件测试，确认对应行为缺失。
- [ ] 使用 URL history push、稳定 Sheet 容器和 React Flow 视口 API 实现。
- [ ] 重跑组件测试并修复回归。

### Task 3: One-shot creation and relation motion

**Files:** Modify `src/components/KnowledgeForm.tsx`, `src/components/KnowledgeDetail.tsx`, `src/pages/DomainPage.tsx`, `src/components/KnowledgeGraph.tsx`, `src/components/KnowledgeCard.tsx`.

- [ ] 写入新增知识、新关联成功/失败、新补充置顶的失败测试。
- [ ] 运行测试，确认状态标记和排序行为缺失。
- [ ] 让保存回调返回新实体 ID，设置一次性 motion 标记并在结束后清除。
- [ ] 实现自定义一次性绘制边、起终点强化和补充沉淀反馈。

### Task 4: Shared CSS motion language and search/home feedback

**Files:** Modify `src/index.css`, `src/components/AppShell.tsx`, `src/pages/HomePage.tsx`.

- [ ] 写入搜索键盘选择、会话入场只播放一次和 reduced-motion 行为测试。
- [ ] 添加统一 CSS 变量、Sheet/视图/领域/卡片/节点/补充/搜索入场规则。
- [ ] 在 reduced motion 下取消缩放、路径和错峰，仅保留短淡入淡出。
- [ ] 运行 unit/component 测试。

### Task 5: E2E, visual review and artifacts

**Files:** Modify `tests/e2e/core.spec.ts`; Create `docs/motion-review.md`, `docs/motion/*`, `docs/screenshots/motion-*.png`.

- [ ] 覆盖图谱聚焦、关系漫游、视图切换和 reduced motion 四条流程。
- [ ] 运行 Playwright 并检查实际动效、焦点、URL 和历史。
- [ ] 完成第一轮视觉检查并修复无意义/闪烁/重排问题。
- [ ] 完成第二轮视觉与性能检查并记录结果。
- [ ] 保存动效录制和三张静态截图。
- [ ] 依次运行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm test:e2e`、`pnpm build`。
