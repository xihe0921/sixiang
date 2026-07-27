import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const base = 'http://127.0.0.1:4175/'
const out = 'design-review/shots'
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ channel: 'msedge', headless: true })

async function shot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png` })
  console.log('shot:', name)
}

// ---------- Desktop 1440x900, seeded data ----------
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
page.setDefaultTimeout(15000)

// 1. Onboarding step 0
await page.goto(base)
await page.waitForTimeout(1800)
await shot(page, '01-onboarding-step0')

// 2. Onboarding step 1
await page.getByPlaceholder('你的名字').fill('红溪')
await page.getByPlaceholder(/例如：正在学习/).fill('人大经济学院，关注教育经济与财政')
await page.getByRole('button', { name: /继续/ }).click()
await page.waitForTimeout(600)
await shot(page, '02-onboarding-step1')

// 3. Home with demo data
await page.getByRole('button', { name: /载入可编辑示例/ }).click()
await page.waitForSelector('text=我的知识世界', { timeout: 20000 })
await page.waitForTimeout(3000)
await shot(page, '03-home-hero')
await page.evaluate(() => window.scrollTo({ top: 640 }))
await page.waitForTimeout(600)
await shot(page, '04-home-graph-mid')
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight }))
await page.waitForTimeout(600)
await shot(page, '05-home-recent')
await page.screenshot({ path: `${out}/06-home-full.png`, fullPage: true })
console.log('shot: 06-home-full')
await page.evaluate(() => window.scrollTo({ top: 0 }))

// 4. Detail sheet from recent growth
await page.locator('.recent-growth button').first().click()
await page.waitForSelector('.detail-sheet')
await page.waitForTimeout(900)
await shot(page, '07-detail-sheet-top')
await page.locator('.detail-sheet').evaluate((el) => { el.scrollTop = el.scrollHeight })
await page.waitForTimeout(500)
await shot(page, '08-detail-sheet-bottom')
await page.getByRole('button', { name: '关闭详情' }).click()
await page.waitForTimeout(400)

// 5. Domain page - cards comfortable
await page.getByRole('link', { name: '行为经济学' }).click()
await page.waitForSelector('.knowledge-card')
await page.waitForTimeout(900)
await shot(page, '09-domain-cards')

// 6. compact density
await page.getByRole('button', { name: '紧凑' }).click()
await page.waitForTimeout(600)
await shot(page, '10-domain-cards-compact')
await page.getByRole('button', { name: '舒展' }).click()
await page.waitForTimeout(400)

// 7. graph view
await page.getByRole('button', { name: '图谱视图' }).click()
await page.waitForTimeout(2200)
await shot(page, '11-domain-graph')
await page.getByRole('button', { name: '普通视图' }).click()
await page.waitForTimeout(600)

// 8. detail with relations (损失厌恶 has 2 links)
await page.locator('.knowledge-card', { hasText: '损失厌恶' }).click()
await page.waitForSelector('.detail-sheet')
await page.waitForTimeout(900)
await page.locator('.detail-sheet').evaluate((el) => { el.scrollTop = 700 })
await page.waitForTimeout(500)
await shot(page, '12-detail-relations')
await page.getByRole('button', { name: '关闭详情' }).click()
await page.waitForTimeout(400)

// 9. Knowledge form
await page.getByRole('button', { name: '新建知识' }).first().click()
await page.waitForSelector('.knowledge-dialog')
await page.waitForTimeout(500)
await shot(page, '13-form-knowledge')
await page.getByRole('button', { name: '继续补充' }).click()
await page.waitForTimeout(400)
await shot(page, '14-form-knowledge-expanded')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)

// 10. Domain form
await page.getByRole('button', { name: '新建领域' }).click()
await page.waitForSelector('.dialog-content')
await page.waitForTimeout(500)
await shot(page, '15-form-domain')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)

// 11. Search flow
await page.locator('.search-trigger').click()
await page.waitForSelector('.search-dialog')
await page.waitForTimeout(500)
await shot(page, '16-search-empty')
await page.getByPlaceholder('搜索知识…').pressSequentially('损失', { delay: 60 })
await page.waitForTimeout(600)
await shot(page, '17-search-results')
await page.getByPlaceholder('搜索知识…').fill('zzqq')
await page.waitForTimeout(600)
await shot(page, '18-search-noresult')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)

// 12. Settings
await page.getByRole('link', { name: '数据与设置' }).click()
await page.waitForSelector('text=数据与备份')
await page.waitForTimeout(900)
await shot(page, '19-settings-top')
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight }))
await page.waitForTimeout(500)
await shot(page, '20-settings-bottom')
await page.getByRole('button', { name: '清空所有数据' }).click()
await page.waitForSelector('.alert-content')
await page.waitForTimeout(400)
await shot(page, '21-settings-danger-confirm')
await page.getByRole('button', { name: '取消' }).click()
await page.waitForTimeout(300)

// 13. Tablet 768
await page.setViewportSize({ width: 768, height: 1024 })
await page.goto(base)
await page.waitForTimeout(2500)
await shot(page, '22-tablet-home')

// 14. Mobile 390
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(base)
await page.waitForTimeout(2500)
await shot(page, '23-mobile-home')
await page.getByRole('button', { name: '打开导航' }).click()
await page.waitForTimeout(500)
await shot(page, '24-mobile-sidebar')
await page.getByRole('button', { name: '关闭导航' }).click()
await page.waitForTimeout(400)
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight }))
await page.waitForTimeout(500)
await shot(page, '25-mobile-home-bottom')
await page.evaluate(() => window.scrollTo({ top: 0 }))
// mobile domain page
await page.getByRole('button', { name: '打开导航' }).click()
await page.waitForTimeout(400)
await page.getByRole('link', { name: '行为经济学' }).click()
await page.waitForSelector('.knowledge-card')
await page.waitForTimeout(900)
await shot(page, '26-mobile-domain')
await page.locator('.knowledge-card').first().click()
await page.waitForSelector('.detail-sheet')
await page.waitForTimeout(900)
await shot(page, '27-mobile-detail')
await ctx.close()

// ---------- Blank start (empty states) ----------
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
const p2 = await ctx2.newPage()
p2.setDefaultTimeout(15000)
await p2.goto(base)
await p2.waitForTimeout(1500)
await p2.getByPlaceholder('你的名字').fill('红溪')
await p2.getByRole('button', { name: /继续/ }).click()
await p2.waitForTimeout(500)
await p2.getByRole('button', { name: /从空白开始/ }).click()
await p2.waitForSelector('text=还没有领域', { timeout: 20000 })
await p2.waitForTimeout(1200)
await shot(p2, '28-empty-home-nodomain')
await p2.getByRole('button', { name: '创建领域' }).click()
await p2.waitForSelector('.dialog-content')
await p2.getByPlaceholder('例如：行为经济学').fill('财政学')
await shot(p2, '29-empty-first-domain-form')
await p2.getByRole('button', { name: '保存领域' }).click()
await p2.waitForSelector('text=还没有知识点', { timeout: 15000 })
await p2.waitForTimeout(1000)
await shot(p2, '30-empty-domain-page')
await ctx2.close()

await browser.close()
console.log('DONE')
