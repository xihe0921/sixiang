# 思享 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付一个可长期本地使用、可完整备份恢复并可静态部署到 Netlify 的个人知识库。

**Architecture:** React 页面只组合组件与 hooks；Dexie repository 负责访问，service 负责规则，Zod 负责边界校验，graph 模块负责确定性节点变换。所有正式数据均位于 IndexedDB。

**Tech Stack:** React 19、Vite、TypeScript strict、React Router、Dexie、Zod、XYFlow、Radix UI、Vitest、Playwright、pnpm。

## Global Constraints

- 无后端、无云数据库、无环境变量、无 Functions。
- localStorage 不得保存正式知识数据。
- 导入必须先校验后确认，并在单一事务中覆盖。
- 1024px 与 390px 不出现横向溢出。

---

### Task 1: 工程与模型基线

**Files:** `src/types/index.ts`, `src/schemas/entities.ts`, `src/db/database.ts`, `tests/unit/domain.test.ts`

- [ ] 先写模型与业务规则失败测试并运行，确认因接口缺失而失败。
- [ ] 定义资料、领域、知识、补充和关系的严格 Zod 模型。
- [ ] 建立 Dexie v1 schema 与 repository API。
- [ ] 运行测试至通过并提交 `feat: establish data foundation`。

### Task 2: 服务、统计、搜索和图谱

**Files:** `src/services/*`, `src/graph/*`, `tests/unit/services.test.ts`

- [ ] 先为重复名称、自关联、重复关系、统计、排序与确定性布局写失败测试。
- [ ] 实现领域/知识/关系服务、统计和搜索评分。
- [ ] 实现全局和领域图谱数据变换，同输入必须得到同位置。
- [ ] 运行测试至通过并提交 `feat: add knowledge services and graph`。

### Task 3: 备份与事务恢复

**Files:** `src/services/backupService.ts`, `tests/unit/backup.test.ts`

- [ ] 为序列化顺序、版本、引用完整性与失败不破坏原数据写失败测试。
- [ ] 实现 `ZhiyuBackup` 校验、稳定导出、预检和 Dexie transaction 恢复。
- [ ] 运行测试至通过并提交 `feat: add safe backup and restore`。

### Task 4: 产品界面

**Files:** `src/pages/*`, `src/components/*`, `src/App.tsx`, `src/index.css`

- [ ] 为引导、卡片、详情、视图切换、搜索空态和导入摘要写组件失败测试。
- [ ] 实现引导、应用框架、首页、领域、详情 Sheet、搜索与设置。
- [ ] 使用 XYFlow 实现空间克制、默认少连线的知识图谱。
- [ ] 运行组件测试至通过并提交 `feat: deliver knowledge workspace`。

### Task 5: 浏览器流程与交付

**Files:** `tests/e2e/*`, `docs/*`, `README.md`, `netlify.toml`

- [ ] 编写独立上下文 E2E：首次使用、CRUD、搜索、备份和无效恢复保护。
- [ ] 运行 1440、1280、1024、390 四尺寸两轮截图检查并记录修复。
- [ ] 运行 lint、typecheck、test、test:e2e、build，确认 `dist/index.html`。
- [ ] 更新交付文档并提交 `chore: verify production delivery`。
