# Design Review Remediation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement every P1 and P2 recommendation in `design-review/思享设计评审报告.md` without changing the local-first data model.

**Architecture:** Keep the existing React page/component boundaries and Radix primitives. Add behavior in the owning component, reuse existing service methods, and consolidate visual changes in `src/index.css`; use Playwright for user-flow/accessibility regressions and Vitest for pure search-result behavior.

**Tech Stack:** React 19, TypeScript 6, Radix UI, xyflow, Tailwind 4/CSS, Vitest, Playwright.

## Global Constraints

- Preserve the paper-white, ink-green editorial visual language.
- Do not change IndexedDB schemas or backup compatibility.
- Every destructive relationship or supplement action requires confirmation.
- Mobile navigation is modal, dismissible by scrim and Escape, and focus-contained.
- Small text must not depend on low-opacity gray and must meet the report’s contrast targets.
- All 7 P1 and 28 P2 findings are in scope.

---

### Task 1: Global navigation, search, and empty-account guidance

**Files:**
- Modify: `src/components/AppShell.tsx`
- Modify: `src/services/searchService.ts`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`
- Test: `tests/unit/services.test.ts`

**Interfaces:**
- Consumes: existing `useKnowledgeData`, `searchKnowledge`, Radix Dialog.
- Produces: modal mobile drawer, one mobile create menu, recent-search suggestions, keyboard-help footer, actionable first-domain sidebar entry.

- [ ] Write Playwright assertions for a single mobile create CTA, scrim dismissal, focus containment, empty-account explanation, recent suggestions, and keyboard help.
- [ ] Add a unit assertion that a title match uses understanding/explanation as its excerpt rather than repeating the title.
- [ ] Run the focused tests and confirm they fail for the missing behaviors.
- [ ] Implement the navigation and search behavior, then run the focused tests to green.

### Task 2: Home hierarchy and graph legibility

**Files:**
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/components/KnowledgeGraph.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

**Interfaces:**
- Consumes: existing graph nodes/edges and home statistics.
- Produces: semantic H1, content CTA, compact nonzero statistics, graph operation hint/legend, responsive graph height and mobile fit behavior, domain-color recent rows.

- [ ] Write assertions for the H1, CTA, hidden all-zero statistics, graph legend/hint, recent domain dot, and mobile graph containment.
- [ ] Run the focused tests and confirm failure.
- [ ] Implement semantic hierarchy, legend, responsive fit options, and recent-row color.
- [ ] Run the focused tests to green.

### Task 3: Domain page and forms

**Files:**
- Modify: `src/pages/DomainPage.tsx`
- Modify: `src/components/KnowledgeCard.tsx`
- Modify: `src/components/KnowledgeForm.tsx`
- Modify: `src/components/DomainForm.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

**Interfaces:**
- Produces: title-adjacent edit control, domain-context cards without duplicate labels, empty-domain toolbar suppression, required/optional field notation, and live domain chip preview.

- [ ] Write assertions for each visible behavior and confirm they fail.
- [ ] Add a `showDomain` card prop defaulting to true and pass false only on the domain page.
- [ ] Add field conventions and live preview without changing save payloads.
- [ ] Run focused tests to green.

### Task 4: Detail reading and destructive-action safety

**Files:**
- Modify: `src/components/KnowledgeDetail.tsx`
- Modify: `src/index.css`
- Test: `tests/e2e/core.spec.ts`

**Interfaces:**
- Consumes: existing `knowledgeService.deleteLink` and `deleteSupplement`.
- Produces: sticky title/close line, understanding-first reading order, collapsed empty sections, lightweight AlertDialog confirmations, separated archive/danger footer.

- [ ] Write failing tests proving deletion does not occur before confirmation and the close control remains visible after scrolling.
- [ ] Implement reusable confirmation actions and optional-section prompts.
- [ ] Run focused tests to green.

### Task 5: Onboarding and settings risk communication

**Files:**
- Modify: `src/pages/OnboardingPage.tsx`
- Modify: `src/pages/SettingsPage.tsx`
- Modify: `src/index.css`
- Test: `tests/components/onboarding.test.tsx`
- Test: `tests/e2e/core.spec.ts`

**Interfaces:**
- Produces: concrete local-first value copy, clearly recommended starter card, readable wordmark, backup-risk CTA, consistent settings headings, human storage language, inline feedback, and distinct danger zone.

- [ ] Write failing component/e2e assertions for copy, recommendation, backup risk, and section feedback.
- [ ] Implement visual/copy refinements with no backup-format changes.
- [ ] Run focused tests to green.

### Task 6: Whole-product verification

**Files:**
- Modify: `src/index.css`
- Verify: all changed source and tests.

- [ ] Remove Google font network dependency and use explicit Chinese system serif/sans fallbacks.
- [ ] Raise focus-ring visibility, muted tokens, secondary grays, and minimum small-text size.
- [ ] Run `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm test:e2e`, and `pnpm build`.
- [ ] Capture desktop and mobile screenshots and inspect the golden path against every P1/P2 row.
