import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4173'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
await mkdir('docs/motion', { recursive: true })
await mkdir('docs/screenshots', { recursive: true })

await page.goto(baseURL)
await page.evaluate(async () => {
  const databases = await indexedDB.databases()
  await Promise.all(databases.map((database) => database.name && new Promise((resolve) => {
    const request = indexedDB.deleteDatabase(database.name)
    request.onsuccess = request.onerror = resolve
  })))
})
await page.reload()
await page.getByLabel('怎么称呼你？').fill('林同学')
await page.getByRole('button', { name: /继续/ }).click()
await page.getByRole('button', { name: /载入可编辑示例/ }).click()
await page.getByRole('heading', { name: '我的知识世界' }).waitFor()
await page.screenshot({ path: 'docs/screenshots/motion-home.png', fullPage: true })

await page.getByRole('link', { name: '行为经济学' }).click()
await page.screenshot({ path: 'docs/motion/view-switch-01-cards.png', fullPage: true })
await page.getByRole('button', { name: '图谱视图' }).click()
await page.screenshot({ path: 'docs/motion/view-switch-02-graph.png', fullPage: true })

await page.getByRole('button', { name: /沉没成本/ }).click()
await page.screenshot({ path: 'docs/motion/graph-focus-01.png', fullPage: true })
await page.screenshot({ path: 'docs/screenshots/motion-graph-focused.png', fullPage: true })
await page.screenshot({ path: 'docs/screenshots/motion-detail.png', fullPage: true })

await page.getByRole('dialog', { name: '沉没成本' }).getByRole('button', { name: /损失厌恶/ }).click()
await page.screenshot({ path: 'docs/motion/relation-navigation-01.png', fullPage: true })
await page.goBack()
await page.getByPlaceholder('添加补充…').fill('新的判断会沉淀为下一次选择的起点。')
await page.getByRole('button', { name: /添加补充/ }).click()
await page.screenshot({ path: 'docs/motion/supplement-added-01.png', fullPage: true })

await page.getByRole('button', { name: '关闭详情' }).click()
await page.getByRole('button', { name: /搜索知识/ }).click()
await page.getByPlaceholder(/搜索知识/).fill('沉没成本')
await page.screenshot({ path: 'docs/motion/search-focus-01-results.png', fullPage: true })
await page.keyboard.press('Enter')
await page.screenshot({ path: 'docs/motion/search-focus-02-located.png', fullPage: true })

await page.getByRole('button', { name: '关闭详情' }).click()
await page.getByRole('button', { name: '普通视图' }).click()
await page.locator('.domain-toolbar').getByRole('button', { name: '新建知识' }).click()
await page.getByLabel('知识点名称').fill('边际判断')
await page.getByLabel('我的理解').fill('比较新增一单位行动带来的新增收益与新增成本。')
await page.getByRole('button', { name: '保存知识' }).click()
await page.screenshot({ path: 'docs/motion/new-knowledge-item-01.png', fullPage: true })

await page.getByRole('button', { name: /边际判断/ }).click()
await page.getByRole('combobox').first().selectOption({ index: 4 })
await page.getByRole('button', { name: /建立关联/ }).click()
await page.getByRole('button', { name: '关闭详情' }).click()
await page.getByRole('button', { name: '图谱视图' }).click()
await page.getByRole('button', { name: /边际判断/ }).click()
await page.screenshot({ path: 'docs/motion/new-knowledge-link-01.png', fullPage: true })

await browser.close()
