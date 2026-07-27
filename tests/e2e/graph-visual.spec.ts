import path from 'node:path'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    const databases = await indexedDB.databases()
    await Promise.all(databases.map((database) => database.name && new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase(database.name!)
      request.onsuccess = () => resolve()
      request.onerror = () => resolve()
    })))
  })
  await page.reload()
  await page.getByLabel('怎么称呼你？').fill('密度测试')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /从空白开始/ }).click()
})

test('高密度知识星群保持标签间距并隐藏默认关系', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.evaluate(async () => {
    const now = '2026-07-27T00:00:00.000Z'
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('sixiang')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    const transaction = database.transaction(['domains', 'knowledgeItems', 'links'], 'readwrite')
    const domains = transaction.objectStore('domains')
    const items = transaction.objectStore('knowledgeItems')
    const links = transaction.objectStore('links')
    domains.put({ id: 'density-main', name: '行为决策', description: '高密度星群视觉测试', color: '#B85C48', icon: '◇', order: 0, createdAt: now, updatedAt: now })
    domains.put({ id: 'density-social', name: '社会心理', description: '', color: '#3F7468', icon: '◎', order: 1, createdAt: now, updatedAt: now })
    domains.put({ id: 'density-writing', name: '研究写作', description: '', color: '#8A6B3D', icon: '✦', order: 2, createdAt: now, updatedAt: now })
    const ownTitles = ['参照依赖', '损失厌恶', '概率加权', '禀赋效应', '心理账户', '现状偏好', '框架效应', '锚定效应', '沉没成本', '时间折扣', '默认选项', '有限理性', '可得性偏差', '代表性偏差', '过度自信', '社会偏好', '互惠规范', '公平感知', '峰终定律', '选择架构']
    ownTitles.forEach((title, index) => items.put({
      id: `density-k${String(index + 1).padStart(2, '0')}`,
      domainId: 'density-main',
      title,
      explanation: '',
      understanding: `${title}的测试理解`,
      example: '',
      source: '',
      order: index,
      createdAt: now,
      updatedAt: `2026-07-${String(27 - index % 10).padStart(2, '0')}T00:00:00.000Z`,
    }))
    const externalTitles = ['群体认同', '社会规范', '习惯形成', '论点证据', '研究问题', '因果机制']
    externalTitles.forEach((title, index) => items.put({
      id: `density-x${index + 1}`,
      domainId: index < 3 ? 'density-social' : 'density-writing',
      title,
      explanation: '',
      understanding: `${title}的测试理解`,
      example: '',
      source: '',
      order: index,
      createdAt: now,
      updatedAt: now,
    }))
    const pairs = [
      ['density-k01', 'density-k02'], ['density-k01', 'density-k03'], ['density-k01', 'density-k04'],
      ['density-k01', 'density-x1'], ['density-k01', 'density-x2'], ['density-k01', 'density-x3'],
      ['density-k01', 'density-x4'], ['density-k01', 'density-x5'], ['density-k01', 'density-x6'],
      ['density-k05', 'density-k06'], ['density-k07', 'density-k08'], ['density-k09', 'density-k10'],
      ['density-k11', 'density-k12'], ['density-k13', 'density-k14'], ['density-k15', 'density-k16'],
    ]
    pairs.forEach(([sourceId, targetId], index) => links.put({
      id: `density-l${index + 1}`,
      sourceId,
      targetId,
      type: index % 4 === 0 ? '应用' : index % 4 === 1 ? '前置' : '相关',
      note: '',
      createdAt: now,
    }))
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
    database.close()
  })

  await page.goto('/domain/density-main')
  await page.getByRole('button', { name: '图谱视图' }).click()
  await expect(page.locator('.react-flow__node-knowledge')).toHaveCount(20)
  await expect(page.locator('.react-flow__node-externalKnowledge')).toHaveCount(0)
  await expect(page.locator('.react-flow__edge.edge-focused')).toHaveCount(0)
  const overlapPairs = await page.locator('.react-flow__node-knowledge').evaluateAll((nodes) => {
    const boxes = nodes.map((node) => node.getBoundingClientRect())
    let overlaps = 0
    boxes.forEach((box, index) => boxes.slice(index + 1).forEach((other) => {
      if (box.left < other.right + 3 && box.right + 3 > other.left && box.top < other.bottom + 3 && box.bottom + 3 > other.top) overlaps += 1
    }))
    return overlaps
  })
  expect(overlapPairs).toBe(0)
  await page.screenshot({ path: path.resolve('docs/screenshots/graph-high-density.png'), fullPage: false })

  await page.getByRole('button', { name: /参照依赖，属于行为决策/ }).click()
  await expect(page.locator('.react-flow__edge.edge-focused')).toHaveCount(9)
  await expect(page.locator('.react-flow__node-externalKnowledge')).toHaveCount(6)
  await page.screenshot({ path: path.resolve('docs/screenshots/graph-high-density-focused.png'), fullPage: false })
})
