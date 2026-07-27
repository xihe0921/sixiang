# Knowledge Capture, Relations, and Data Safety Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make missing-content editing functional, scale relation creation, support unclassified knowledge, and add layered local backup protection without breaking existing data.

**Architecture:** Upgrade the current domain model and backup parser first, then build UI behavior on stable nullable-domain and versioned-backup interfaces. Add recovery snapshots and external-folder backup as independent services triggered after successful mutations, so protection failures never roll back primary writes.

**Tech Stack:** React 19, TypeScript 6, Dexie 4, Zod 4, Radix UI, Vitest, Testing Library, Playwright.

## Global Constraints

- IndexedDB remains the only primary database.
- No account, server, cloud sync, tags, favorites, or version tree.
- schemaVersion 1 backups and current IndexedDB data remain readable.
- Backup failures never block or roll back a successful primary mutation.
- Unclassified knowledge is not counted as a formal domain and is excluded from domain graphs.
- Use test-driven development: every production behavior must be preceded by a failing test.
- Do not modify or remove unrelated dirty worktree files.

---

### Task 1: Versioned backup model and nullable domain ownership

**Files:**
- Modify: `src/types/index.ts`
- Modify: `src/schemas/entities.ts`
- Modify: `src/db/database.ts`
- Modify: `src/db/repositories.ts`
- Modify: `src/services/backupService.ts`
- Test: `tests/unit/services.test.ts`

**Interfaces:**
- Produces: `KnowledgeItem.domainId: string | null`
- Produces: `SIXIANG_SCHEMA_VERSION = 2`
- Produces: `computeBackupChecksum(content): Promise<string>`
- Produces: `parseBackup(raw): Promise<SixiangBackup>`
- Produces: Dexie `settings` and `recoverySnapshots` tables

- [ ] **Step 1: Write failing tests for schemaVersion 1 migration, nullable-domain version 2 backup, and checksum rejection**

```ts
it('migrates schemaVersion 1 backups and accepts their zhiyu app id', async () => {
  const parsed = await parseBackup(JSON.stringify(legacyBackup))
  expect(parsed.app).toBe('sixiang')
  expect(parsed.schemaVersion).toBe(2)
})

it('round-trips unclassified knowledge through a checksummed backup', async () => {
  const backup = await createBackup(database)
  expect(backup.knowledgeItems[0]?.domainId).toBeNull()
  expect(await parseBackup(JSON.stringify(backup))).toEqual(backup)
})

it('rejects a damaged version 2 backup', async () => {
  const backup = await createBackup(database)
  backup.knowledgeItems[0]!.title = '被篡改'
  await expect(parseBackup(JSON.stringify(backup))).rejects.toThrow('校验')
})
```

- [ ] **Step 2: Run the focused unit tests and confirm failure because version 2 and checksum support do not exist**

Run: `pnpm.cmd test -- tests/unit/services.test.ts`

- [ ] **Step 3: Add nullable domain types, versioned Zod schemas, database version 2 tables, async checksum generation, legacy normalization, and referential checks that allow `domainId: null`**

```ts
export interface SixiangBackup {
  app: 'sixiang'
  schemaVersion: 2
  checksum: string
  // existing full payload
}
```

- [ ] **Step 4: Run the focused unit tests and make them pass**

Run: `pnpm.cmd test -- tests/unit/services.test.ts`

- [ ] **Step 5: Commit only Task 1 files**

```powershell
git add src/types/index.ts src/schemas/entities.ts src/db/database.ts src/db/repositories.ts src/services/backupService.ts tests/unit/services.test.ts
git commit -m "feat: version backups and support unclassified knowledge"
```

### Task 2: Unclassified knowledge capture and navigation

**Files:**
- Modify: `src/services/knowledgeService.ts`
- Modify: `src/components/KnowledgeForm.tsx`
- Modify: `src/components/AppShell.tsx`
- Modify: `src/App.tsx`
- Create: `src/pages/InboxPage.tsx`
- Modify: `src/services/searchService.ts`
- Modify: `src/services/statisticsService.ts`
- Modify: `src/graph/builders/buildGlobalGraph.ts`
- Modify: `src/graph/builders/buildDomainGraph.ts`
- Modify: `src/index.css`
- Test: `tests/unit/services.test.ts`
- Create: `tests/components/knowledge-form.test.tsx`
- Modify: `tests/components/app-shell.test.ts`

**Interfaces:**
- Produces: `Repository.items.unclassified(): Promise<KnowledgeItem[]>`
- Produces: route `/inbox`
- Consumes: nullable `KnowledgeItem.domainId`

- [ ] **Step 1: Write failing service and component tests for creating without a domain, defaulting global creation to unclassified, and showing an inbox navigation count**

```ts
const item = await service.saveItem({
  domainId: null,
  title: '还没想好放哪里',
  explanation: '',
  understanding: '',
  example: '',
  source: '',
})
expect(item.domainId).toBeNull()
```

- [ ] **Step 2: Run focused tests and confirm the null-domain and inbox expectations fail**

Run: `pnpm.cmd test -- tests/unit/services.test.ts tests/components/knowledge-form.test.tsx tests/components/app-shell.test.ts`

- [ ] **Step 3: Implement nullable save ordering, the “待归类” form option, inbox route/page, safe navigation helpers, search labels, and graph/statistics filtering**

```ts
export const knowledgeItemPath = (item: KnowledgeItem) =>
  item.domainId ? `/domain/${item.domainId}?item=${item.id}` : `/inbox?item=${item.id}`
```

- [ ] **Step 4: Run focused tests and make them pass**

Run: `pnpm.cmd test -- tests/unit/services.test.ts tests/components/knowledge-form.test.tsx tests/components/app-shell.test.ts`

- [ ] **Step 5: Commit only Task 2 files**

```powershell
git add src tests
git commit -m "feat: add unclassified knowledge inbox"
```

### Task 3: Functional missing-content actions and scalable relations

**Files:**
- Modify: `src/components/KnowledgeForm.tsx`
- Modify: `src/components/KnowledgeDetail.tsx`
- Create: `src/services/relationCandidates.ts`
- Modify: `src/index.css`
- Create: `tests/components/knowledge-detail.test.tsx`
- Create: `tests/unit/relation-candidates.test.ts`

**Interfaces:**
- Produces: `KnowledgeFocusField`
- Produces: `getRelationCandidates(query, current, items, domains, links)`
- Consumes: `knowledgeService.addLink(sourceId, targetId, type, note)`

- [ ] **Step 1: Write failing tests proving the example action opens editing and focuses the example field, relation candidates search and filter correctly, and a note is saved and rendered**

```ts
await user.click(screen.getByRole('button', { name: '＋ 补一个例子' }))
expect(screen.getByLabelText('个人例子')).toHaveFocus()
```

- [ ] **Step 2: Run focused tests and confirm failure because the button is inert and the searchable relation UI does not exist**

Run: `pnpm.cmd test -- tests/components/knowledge-detail.test.tsx tests/unit/relation-candidates.test.ts`

- [ ] **Step 3: Implement field-targeted editing, searchable combobox behavior, keyboard selection, direction copy, optional note input, and note display**

- [ ] **Step 4: Run focused tests and make them pass**

Run: `pnpm.cmd test -- tests/components/knowledge-detail.test.tsx tests/unit/relation-candidates.test.ts`

- [ ] **Step 5: Commit only Task 3 files**

```powershell
git add src/components/KnowledgeForm.tsx src/components/KnowledgeDetail.tsx src/services/relationCandidates.ts src/index.css tests/components/knowledge-detail.test.tsx tests/unit/relation-candidates.test.ts
git commit -m "feat: improve knowledge editing and relations"
```

### Task 4: Browser recovery snapshots

**Files:**
- Create: `src/services/recoveryService.ts`
- Modify: `src/services/knowledgeService.ts`
- Modify: `src/services/backupService.ts`
- Modify: `src/pages/SettingsPage.tsx`
- Test: `tests/unit/recovery-service.test.ts`
- Test: `tests/components/settings.test.tsx`

**Interfaces:**
- Produces: `createRecoverySnapshot(reason, database?)`
- Produces: `scheduleRecoverySnapshot(database?)`
- Produces: `listRecoverySnapshots(database?)`
- Produces: `restoreRecoverySnapshot(snapshot, database?)`

- [ ] **Step 1: Write failing tests for debounced mutation snapshots, immediate pre-destructive snapshots, retention of the newest 10, and transactional restore**

- [ ] **Step 2: Run focused tests and confirm failure because no recovery service exists**

Run: `pnpm.cmd test -- tests/unit/recovery-service.test.ts tests/components/settings.test.tsx`

- [ ] **Step 3: Implement snapshot creation after successful mutations, retention in one transaction, pre-restore/pre-reset creation, and settings-page recovery confirmation**

- [ ] **Step 4: Run focused tests and make them pass**

Run: `pnpm.cmd test -- tests/unit/recovery-service.test.ts tests/components/settings.test.tsx`

- [ ] **Step 5: Commit only Task 4 files**

```powershell
git add src/services/recoveryService.ts src/services/knowledgeService.ts src/services/backupService.ts src/pages/SettingsPage.tsx tests/unit/recovery-service.test.ts tests/components/settings.test.tsx
git commit -m "feat: add browser recovery snapshots"
```

### Task 5: External folder automatic backup

**Files:**
- Create: `src/services/autoBackupService.ts`
- Modify: `src/services/knowledgeService.ts`
- Modify: `src/pages/SettingsPage.tsx`
- Modify: `src/types/index.ts`
- Modify: `src/index.css`
- Test: `tests/unit/auto-backup-service.test.ts`
- Test: `tests/components/settings.test.tsx`

**Interfaces:**
- Produces: `connectBackupDirectory(database?)`
- Produces: `runAutoBackup(database?)`
- Produces: `scheduleAutoBackup(database?)`
- Produces: `getAutoBackupStatus(database?)`

- [ ] **Step 1: Write failing tests for unsupported browsers, directory connection, successful writes to `思享自动备份.json`, permission expiry, and non-blocking write failure**

- [ ] **Step 2: Run focused tests and confirm failure because no automatic backup service exists**

Run: `pnpm.cmd test -- tests/unit/auto-backup-service.test.ts tests/components/settings.test.tsx`

- [ ] **Step 3: Implement directory-handle persistence, permission checks, debounced complete writes, status recording, settings controls, and manual-export fallback**

- [ ] **Step 4: Run focused tests and make them pass**

Run: `pnpm.cmd test -- tests/unit/auto-backup-service.test.ts tests/components/settings.test.tsx`

- [ ] **Step 5: Commit only Task 5 files**

```powershell
git add src/services/autoBackupService.ts src/services/knowledgeService.ts src/pages/SettingsPage.tsx src/types/index.ts src/index.css tests/unit/auto-backup-service.test.ts tests/components/settings.test.tsx
git commit -m "feat: add external automatic backups"
```

### Task 6: Full regression and real-flow verification

**Files:**
- Modify: `tests/e2e/core.spec.ts`
- Modify: `README.md`
- Modify: `docs/data-safety.md`

**Interfaces:**
- Verifies all interfaces produced in Tasks 1–5.

- [ ] **Step 1: Add end-to-end tests for unclassified capture and classification, missing-field editing, searchable relation with note, and recovery snapshot restore**

- [ ] **Step 2: Run the new end-to-end tests and fix only implementation defects exposed by them**

Run: `pnpm.cmd test:e2e -- tests/e2e/core.spec.ts`

- [ ] **Step 3: Update user documentation with the three protection layers, browser support limits, and external backup setup**

- [ ] **Step 4: Run complete verification**

```powershell
pnpm.cmd test
pnpm.cmd typecheck
pnpm.cmd lint
pnpm.cmd build
pnpm.cmd test:e2e
```

- [ ] **Step 5: Inspect the production artifact and working-tree scope**

```powershell
Get-ChildItem dist
git status --short
git diff --check
```

- [ ] **Step 6: Commit only Task 6 documentation and test files**

```powershell
git add tests/e2e/core.spec.ts README.md docs/data-safety.md
git commit -m "test: verify capture relations and data protection"
```

