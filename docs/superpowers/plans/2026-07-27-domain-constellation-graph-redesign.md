# 思享知识星群专项重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有横向、关系过载的知识图重构成确定性放射式知识星群，并完成测试、截图和视觉复核。

**Architecture:** 纯函数布局、构图和聚焦层负责节点坐标与可见关系；React 组件只渲染节点、边、Tooltip 和控制器。领域页保持原数据和 URL query，默认只显示归属线，聚焦时按需加入一阶关系与跨域节点。

**Tech Stack:** React 19、TypeScript strict、`@xyflow/react` 12、Vitest、Testing Library、Playwright、CSS

## Global Constraints

- 不修改 IndexedDB、Dexie 迁移、JSON 备份、路由、普通视图、搜索、CRUD 与 Netlify 架构。
- 不新增后端、云数据库、Three.js、WebGL、3D、粒子、力导向循环或大型动画依赖。
- 同一份数据必须生成相同坐标；不使用 `Math.random()`。
- 默认只显示领域归属线；聚焦只显示选中节点的一阶关系。
- 保留并兼容工作区现有未提交改动，不提交或覆盖无关变更。

---

### Task 1: 确定性领域星群布局

**Files:**
- Create: `src/graph/graphTypes.ts`
- Create: `src/graph/layout/stableHash.ts`
- Create: `src/graph/layout/handleDirection.ts`
- Create: `src/graph/layout/collisionResolver.ts`
- Create: `src/graph/layout/domainConstellationLayout.ts`
- Test: `tests/unit/graph-layout.test.ts`

**Interfaces:**
- Produces: `layoutDomainConstellation(input: DomainLayoutInput): DomainLayoutResult`
- Produces: `stableHash(value: string): number`
- Produces: `getHandlePair(source: GraphPoint, target: GraphPoint): { sourceHandle: HandleId; targetHandle: HandleId }`

- [ ] **Step 1: Write failing layout tests**

  Add literal fixtures for 0, 1, 2, 3, 4, 6, 9 and 21 nodes. Assert deterministic coordinates; non-collinearity for 2—4; one ring for 5—8; at least two radial bands for 9+; `radiusX / radiusY <= 1.45`; finite collision correction; external radius larger than every own-node radius.

- [ ] **Step 2: Run RED**

  Run: `pnpm vitest run tests/unit/graph-layout.test.ts`

  Expected: FAIL because the layout modules do not exist.

- [ ] **Step 3: Implement stable layout**

  Use explicit angle tables for 1—4 nodes, stable hash jitter capped at ±6°/±12px for 5+, degree and `updatedAt` ordering for inner rings, responsive radius profiles, real node dimensions, and at most 12 collision iterations.

- [ ] **Step 4: Run GREEN**

  Run: `pnpm vitest run tests/unit/graph-layout.test.ts`

  Expected: all layout tests pass.

### Task 2: 默认与聚焦构图

**Files:**
- Create: `src/graph/focus/getFirstDegreeRelations.ts`
- Create: `src/graph/focus/buildFocusState.ts`
- Create: `src/graph/builders/buildDomainGraph.ts`
- Create: `src/graph/builders/buildGlobalGraph.ts`
- Modify: `src/graph/graphData.ts`
- Test: `tests/unit/graph-builders.test.ts`

**Interfaces:**
- Consumes: `layoutDomainConstellation`
- Produces: existing `buildDomainGraph(...)` and `buildGlobalGraph(...)` exports
- Produces: `getFirstDegreeRelations(selectedId, links)` and `buildGraphFocusState(...)`

- [ ] **Step 1: Write failing builder tests**

  Assert default domain graph has only membership edges and no external nodes; focused graph has only direct deduplicated non-self relation edges plus their external nodes; clearing selection returns to membership-only; domain counts and external domain names come from real fixtures.

- [ ] **Step 2: Run RED**

  Run: `pnpm vitest run tests/unit/graph-builders.test.ts`

  Expected: existing builder incorrectly exposes all relation edges and external nodes.

- [ ] **Step 3: Implement focused graph assembly**

  Preserve own-node coordinates between default and focused states, derive supplement/relation counts with semantic fields, dedupe undirected duplicate relations, assign four-direction handles, and make relation edge classes/type metadata explicit.

- [ ] **Step 4: Run GREEN**

  Run: `pnpm vitest run tests/unit/graph-builders.test.ts tests/unit/core.test.ts`

  Expected: builder tests and existing core tests pass.

### Task 3: 三层节点与边视觉组件

**Files:**
- Create: `src/components/graph/GraphHandles.tsx`
- Create: `src/components/graph/DomainNode.tsx`
- Create: `src/components/graph/KnowledgeNode.tsx`
- Create: `src/components/graph/ExternalKnowledgeNode.tsx`
- Create: `src/components/graph/MembershipEdge.tsx`
- Create: `src/components/graph/RelationEdge.tsx`
- Create: `src/components/graph/GraphTooltip.tsx`
- Test: `tests/components/knowledge-graph-nodes.test.tsx`

**Interfaces:**
- Consumes: typed node data from `graphTypes.ts`
- Produces: memoized React Flow `nodeTypes` and `edgeTypes`

- [ ] **Step 1: Write failing component tests**

  Render each real node in `ReactFlowProvider`. Assert domain name and “2 个知识点” are separate; knowledge title has no naked relation number; external node says “社会学”; focus/hover content includes domain, “2 条关联”, “1 条补充” and updated date.

- [ ] **Step 2: Run RED**

  Run: `pnpm vitest run tests/components/knowledge-graph-nodes.test.tsx`

  Expected: current monolithic component exposes naked counts and lacks typed external/tooltip components.

- [ ] **Step 3: Implement nodes and edges**

  Use 112—132px soft-square domain node, 40—46px own capsules, slightly smaller 65%—75% external capsules, four invisible Handles, boundary-based custom edges, relationship-specific dash/arrow metadata, and no persistent edge labels.

- [ ] **Step 4: Run GREEN**

  Run: `pnpm vitest run tests/components/knowledge-graph-nodes.test.tsx`

  Expected: all node/edge component behaviors pass.

### Task 4: 画布、控制器和聚焦交互

**Files:**
- Create: `src/components/graph/GraphControls.tsx`
- Create: `src/components/graph/GraphCanvas.tsx`
- Modify: `src/components/KnowledgeGraph.tsx`
- Modify: `src/pages/DomainPage.tsx`
- Modify: `src/pages/HomePage.tsx`
- Test: `tests/components/knowledge-graph.test.tsx`

**Interfaces:**
- Preserves: current `KnowledgeGraph` public props
- Adds: optional supplement metadata and graph kind without changing storage

- [ ] **Step 1: Write failing interaction tests**

  Assert knowledge click enters focus, pane click clears it, Escape clears focus, controller buttons have Chinese labels and call zoom/fit/center, focused node state dims unrelated nodes, and closing the detail restores membership-only output.

- [ ] **Step 2: Run RED**

  Run: `pnpm vitest run tests/components/knowledge-graph.test.tsx`

  Expected: current default controls and edge mapping fail the new behavior.

- [ ] **Step 3: Implement canvas behavior**

  Keep layout in `useMemo`, callbacks in `useCallback`, focus selected node to the left of the Sheet without global `fitView`, restore saved viewport on exit, hide minimap below 50 nodes, and support Escape.

- [ ] **Step 4: Run GREEN**

  Run: `pnpm vitest run tests/components/knowledge-graph.test.tsx`

  Expected: interaction tests pass.

### Task 5: Graph tokens, static hierarchy and responsive CSS

**Files:**
- Create: `src/design/graphTokens.ts`
- Modify: `src/design/motion.ts`
- Modify: `src/index.css`
- Test: `tests/unit/motion.test.ts`

**Interfaces:**
- Produces: graph spacing, opacity, size and duration tokens

- [ ] **Step 1: Extend failing motion/token tests**

  Assert focus duration is 240—280ms, relation duration 240—320ms, and reduced-motion policy disables scaling/path drawing/long viewport animation.

- [ ] **Step 2: Run RED**

  Run: `pnpm vitest run tests/unit/motion.test.ts`

  Expected: current relation duration and policy do not satisfy the graph specification.

- [ ] **Step 3: Implement static visual system**

  Remove dual radial glows, naked count scaling and default React Flow controls. Add warm neutral canvas, subtle stable dot field, three node tiers, low-opacity membership lines, focus dimming, responsive 1440/1280/1024/mobile rules and no horizontal overflow.

- [ ] **Step 4: Run GREEN**

  Run: `pnpm vitest run tests/unit/motion.test.ts`

  Expected: motion and token tests pass.

### Task 6: E2E graph acceptance

**Files:**
- Modify: `tests/e2e/core.spec.ts`

- [ ] **Step 1: Write failing E2E assertions**

  Add explicit checks for multi-direction node centers, membership-only default edges, direct-only focused relation edges, external node true domain label, no naked count, Escape/close restoration, controls, and `document.documentElement.scrollWidth <= innerWidth` at 1440, 1280, 1024 and 390.

- [ ] **Step 2: Run RED**

  Run: `pnpm playwright test tests/e2e/core.spec.ts --grep "知识星群"`

  Expected: old graph fails alignment, visibility and control assertions.

- [ ] **Step 3: Fix integration gaps**

  Adjust only graph builder, canvas or CSS behaviors revealed by the E2E failures; do not weaken assertions or alter data storage.

- [ ] **Step 4: Run GREEN**

  Run: `pnpm playwright test tests/e2e/core.spec.ts --grep "知识星群"`

  Expected: graph flows pass.

### Task 7: 两轮视觉复核与截图

**Files:**
- Create: `docs/graph-redesign-review.md`
- Create/update: `docs/screenshots/graph-before.png`
- Create: `docs/screenshots/graph-static-after.png`
- Create: `docs/screenshots/graph-focused-after.png`
- Create: `docs/screenshots/graph-cross-domain-after.png`
- Create: `docs/screenshots/graph-1440.png`
- Create: `docs/screenshots/graph-1280.png`
- Create: `docs/screenshots/graph-1024.png`
- Create: `docs/screenshots/graph-mobile.png`

- [ ] **Step 1: Capture round-one static/focus images**

  Inspect node hierarchy, labels, edge density, background, whitespace, Sheet occlusion and cross-domain prominence.

- [ ] **Step 2: Record and fix concrete defects**

  Write observed defects and exact fixes to `docs/graph-redesign-review.md`, then rerun the relevant automated test.

- [ ] **Step 3: Capture round-two responsive images**

  Capture 1440×1000, 1280×800, 1024×768 and 390×844; verify no horizontal overflow and no regression to a horizontal line.

- [ ] **Step 4: High-density review**

  Use a controlled 20-own/6-external/15-link fixture to verify label spacing, static performance and focused relation clarity.

### Task 8: Full verification

**Files:**
- Verify all changed files and generated artifacts

- [ ] **Step 1: Run required commands**

  Run in order:

  ```powershell
  pnpm lint
  pnpm typecheck
  pnpm test
  pnpm test:e2e
  pnpm build
  ```

- [ ] **Step 2: Inspect outputs**

  Require exit code 0 for every command, no skipped graph tests, and confirm `dist/index.html` plus hashed assets exist.

- [ ] **Step 3: Recheck acceptance red lines**

  Compare the implementation, screenshots and review log against every red line in the approved design before reporting completion.
