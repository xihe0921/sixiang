import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page, context }) => {
  await context.clearCookies()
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
})

test('首次使用、示例数据、搜索和刷新持久化', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('林同学')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await expect(page.getByRole('heading', { name: '我的知识世界' })).toBeVisible()
  await expect(page.getByText('行为经济学', { exact: true }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByText('林同学')).toBeVisible()
  await page.getByRole('button', { name: /搜索知识/ }).click()
  await page.getByPlaceholder(/搜索知识/).fill('沉没成本')
  await expect(page.getByRole('dialog', { name: '搜索知识' }).getByRole('button', { name: /沉没成本/ })).toBeVisible()
})

test('创建领域和知识点并打开详情', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /从空白开始/ }).click()
  await page.getByRole('button', { name: /创建领域/ }).click()
  await page.getByLabel('领域名称').fill('社会学')
  await page.getByRole('button', { name: '保存领域' }).click()
  await page.locator('.domain-empty').getByRole('button', { name: '新建知识' }).click()
  await page.getByLabel('知识点名称').fill('习惯')
  await page.getByLabel('我的理解').fill('习惯是人与环境反复互动后形成的自动路径。')
  await page.getByRole('button', { name: '保存知识' }).click()
  await expect(page.getByRole('button', { name: /习惯/ })).toBeVisible()
  await page.getByRole('button', { name: /习惯/ }).click()
  await expect(page.getByRole('heading', { name: '习惯' })).toBeVisible()
})

test('设置页显示本地数据安全提示', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /从空白开始/ }).click()
  await page.getByRole('link', { name: /数据与设置/ }).click()
  await expect(page.getByText(/数据仅保存在当前浏览器/)).toBeVisible()
  await expect(page.getByRole('button', { name: '导出备份' })).toBeVisible()
})

test('补充理解并建立跨领域关联', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  await page.getByPlaceholder('添加补充…').fill('停止追加投入，也是承认信息已经变化。')
  await page.getByRole('button', { name: /添加补充/ }).click()
  await expect(page.getByRole('paragraph').filter({ hasText: '停止追加投入，也是承认信息已经变化。' })).toBeVisible()
  await page.getByRole('combobox').first().selectOption({ label: '社会学 · 上下文窗口' })
  await page.getByRole('button', { name: /建立关联/ }).click()
  await expect(page.getByRole('button', { name: /上下文窗口/ })).toBeVisible()
})

test('从搜索进入详情并编辑个人理解', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('button', { name: /搜索知识/ }).click()
  await page.getByPlaceholder(/搜索知识/).fill('上下文窗口')
  await page.getByRole('dialog', { name: '搜索知识' }).getByRole('button', { name: /上下文窗口/ }).click()
  await page.getByRole('button', { name: '编辑知识' }).click()
  await page.getByLabel('我的理解').fill('判断一项行动，要把制度、关系和时间窗口一起放回现场。')
  await page.getByRole('button', { name: '保存知识' }).click()
  await page.reload()
  await expect(page.getByRole('dialog').getByText('判断一项行动，要把制度、关系和时间窗口一起放回现场。')).toBeVisible()
})

test('无效备份被拒绝且现有知识不变', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: /数据与设置/ }).click()
  await page.locator('input[type="file"]').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"app":"wrong"}'),
  })
  await expect(page.getByRole('alert')).toContainText('备份文件格式不正确')
  await page.getByRole('link', { name: '行为经济学' }).click()
  await expect(page.getByRole('button', { name: /损失厌恶/ })).toBeVisible()
})

test('编辑式知识花园支持折叠导航、双图谱和阅读密度', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await expect(page.getByRole('heading', { name: '我的知识世界' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '最近生长' })).toBeVisible()
  await page.getByRole('button', { name: '折叠导航' }).click()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sixiang-sidebar-collapsed'))).toBe('true')
  await page.reload()
  await expect(page.getByRole('button', { name: '展开导航' })).toBeVisible()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await expect(page.getByRole('button', { name: '舒展' })).toBeVisible()
  await page.getByRole('button', { name: '紧凑' }).click()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sixiang-knowledge-density'))).toBe('compact')
  await page.getByRole('button', { name: '图谱视图' }).click()
  await expect(page.getByRole('button', { name: '星群' })).toBeVisible()
  await expect(page.getByRole('button', { name: '关系' })).toBeVisible()
})

test('新建知识渐进展示补充字段', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('button', { name: '新建知识' }).click()
  await expect(page.getByRole('button', { name: '继续补充' })).toBeVisible()
  await expect(page.getByLabel('个人例子')).not.toBeVisible()
  await page.getByRole('button', { name: '继续补充' }).click()
  await expect(page.getByLabel('个人例子')).toBeVisible()
})

test('首页以图谱为重点且不展示开发式说明', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await expect(page.getByRole('heading', { name: '我的知识世界' })).toBeVisible()
  await expect(page.getByText('What have you learned?', { exact: true })).toHaveCount(0)
  await expect(page.getByText('从一个概念出发，看看它与哪些理解发生了联系。')).toHaveCount(0)
  await expect(page.getByText('拖动和缩放以观察')).toHaveCount(0)
  await expect(page.getByText('知识保存在当前浏览器')).toHaveCount(0)
  await expect(page.getByRole('main').getByRole('heading', { name: '领域', exact: true })).toHaveCount(0)
  const graphHeight = await page.locator('.graph-canvas').evaluate((element) => element.getBoundingClientRect().height)
  expect(graphHeight).toBeGreaterThanOrEqual(660)
})

test('全局顶部可随时新建领域', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.locator('.topbar').getByRole('button', { name: '新建领域' }).click()
  await expect(page.getByRole('dialog', { name: '新建知识领域' })).toBeVisible()
})
