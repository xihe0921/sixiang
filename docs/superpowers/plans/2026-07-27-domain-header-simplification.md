# Domain Header Simplification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the global action bar on individual domain pages and give the interface a firmer Chinese sans-serif hierarchy.

**Architecture:** Keep the page-level toolbar inside `DomainPage` as the sole creation entry for a domain. `AppShell` decides whether to render its global desktop actions from the current route. CSS changes only adjust font stacks and weights; no data or interaction model changes.

**Tech Stack:** React 19, React Router, TypeScript, Vitest, CSS.

## Global Constraints

- Only `/domain/:domainId` loses the top search and creation controls.
- Domain-page knowledge creation remains available in `DomainPage`.
- Prefer locally installed/system Chinese fonts; retain readable fallbacks.

---

### Task 1: Route-aware global actions

**Files:**
- Modify: `src/components/AppShell.tsx`
- Test: `tests/components/app-shell.test.ts`

- [ ] Add a failing unit test asserting the domain-route predicate returns true only for `/domain/<id>` paths.
- [ ] Run the targeted test and confirm it fails because the predicate is not exported.
- [ ] Export a small route predicate and use it to omit the global action controls from the topbar on domain routes.
- [ ] Re-run the targeted test.

### Task 2: Stronger operational typography

**Files:**
- Modify: `src/index.css`

- [ ] Prefer Noto Sans SC / Source Han Sans SC over Microsoft YaHei for interface text.
- [ ] Increase the display and control weights without changing body copy sizing or content serif styling.
- [ ] Run lint, tests, typecheck, and production build.
