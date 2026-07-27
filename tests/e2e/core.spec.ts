import path from 'node:path'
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
  await expect(page.locator('.swatches button')).toHaveCount(10)
  await expect(page.getByText('领域符号', { exact: true })).not.toBeVisible()
  await page.getByLabel('领域名称').fill('社会学')
  await expect(page.locator('.domain-preview').getByRole('img', { name: '社会学领域图标' })).toBeVisible()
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
  await expect(page.getByRole('heading', { name: '自动备份文件夹' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '最近恢复点' })).toBeVisible()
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
  await page.getByPlaceholder('输入名称、理解或领域').fill('上下文窗口')
  await page.getByRole('button', { name: /上下文窗口 社会学/ }).click()
  await page.getByPlaceholder('关联理由（选填）').fill('把判断放回具体情境')
  await page.getByRole('button', { name: /建立关联/ }).click()
  await expect(page.getByRole('button', { name: /上下文窗口/ })).toBeVisible()
  await expect(page.getByText('把判断放回具体情境')).toBeVisible()
})

test('无需领域也能先记录并在待归类中继续编辑', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /从空白开始/ }).click()
  await page.getByRole('button', { name: '新建知识' }).click()
  await expect(page.getByLabel('所属领域')).toHaveValue('')
  await page.getByLabel('知识点名称').fill('尚未分类的理解')
  await page.getByRole('button', { name: '保存知识' }).click()
  await expect(page).toHaveURL(/\/inbox\?item=/)
  await expect(page.getByRole('link', { name: /待归类 1/ })).toBeVisible()
  await page.getByRole('button', { name: '＋ 补一个例子' }).click()
  await expect(page.getByLabel('个人例子')).toBeFocused()
})

test('从搜索进入详情并编辑个人理解', async ({ page }) => {
  const updatedUnderstanding = '判断一项行动，要把制度、关系和时间窗口一起放回现场。'
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('button', { name: /搜索知识/ }).click()
  await page.getByPlaceholder(/搜索知识/).fill('上下文窗口')
  await page.getByRole('dialog', { name: '搜索知识' }).getByRole('button', { name: /上下文窗口/ }).click()
  await page.getByRole('button', { name: '编辑知识' }).click()
  await page.getByLabel('我的理解').fill(updatedUnderstanding)
  await page.getByRole('button', { name: '保存知识' }).click()
  await expect(page.getByRole('dialog').getByText(updatedUnderstanding)).toBeVisible()
  await page.reload()
  await expect(page.getByRole('dialog').getByText(updatedUnderstanding)).toBeVisible()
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
  await expect(page.getByRole('img', { name: '思享' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '最近生长' })).not.toBeVisible()
  await page.getByRole('button', { name: '折叠导航' }).click()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sixiang-sidebar-collapsed'))).toBe('true')
  await page.reload()
  await expect(page.getByRole('button', { name: '展开导航' })).toBeVisible()
  await page.getByRole('link', { name: '行为经济学' }).click()
  const domainIcon = page.getByRole('img', { name: '行为经济学领域图标' })
  await expect(domainIcon).toBeVisible()
  await expect.poll(() => domainIcon.evaluate((image) => image.getBoundingClientRect().width)).toBeLessThanOrEqual(72)
  await expect(page.getByRole('button', { name: '紧凑' })).not.toBeVisible()
  await expect(page.getByLabel('阅读密度')).not.toBeVisible()
  await page.getByRole('button', { name: '图谱视图' }).click()
  await expect(page.getByRole('button', { name: '放大图谱' })).toBeVisible()
  await expect(page.getByRole('button', { name: '回到领域中心' })).toBeVisible()
  const controlsPosition = await page.locator('.graph-controls').evaluate((controls) => {
    const controlsRect = controls.getBoundingClientRect()
    const canvasRect = controls.closest('.graph-canvas')!.getBoundingClientRect()
    return {
      top: controlsRect.top - canvasRect.top,
      right: canvasRect.right - controlsRect.right,
    }
  })
  expect(controlsPosition.top).toBeLessThanOrEqual(24)
  expect(controlsPosition.right).toBeLessThanOrEqual(24)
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
  expect(graphHeight).toBeGreaterThanOrEqual(420)
})

test('全局顶部可随时新建领域', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.locator('.topbar').getByRole('button', { name: '新建领域' }).click()
  await expect(page.getByRole('dialog', { name: '新建知识领域' })).toBeVisible()
})

test('搜索对话框将键盘焦点限制在弹窗内', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('button', { name: /搜索知识/ }).click()
  const dialog = page.getByRole('dialog', { name: '搜索知识' })
  await expect(dialog.getByPlaceholder(/搜索知识/)).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: '关闭' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(dialog.getByPlaceholder(/搜索知识/)).toBeFocused()
})

test('领域编辑提供二次确认删除并返回总览', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '写作' }).click()
  await page.getByRole('button', { name: '编辑领域' }).click()
  await page.getByRole('button', { name: '删除这个领域' }).click()
  const confirmation = page.getByRole('alertdialog', { name: '删除“写作”？' })
  await expect(confirmation.getByText(/知识点、补充记录和关联会一起删除/)).toBeVisible()
  await confirmation.getByRole('button', { name: '确认删除' }).click()
  await expect(page.getByRole('heading', { name: '我的知识世界' })).toBeVisible()
  await expect(page.getByRole('link', { name: '写作' })).toHaveCount(0)
})

test('图谱聚焦分层并在关闭详情后恢复', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: '图谱视图' }).click()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  await expect(page.locator('.react-flow__node.focus-selected')).toHaveCount(1)
  await expect(page.locator('.react-flow__node.focus-first').first()).toBeVisible()
  await expect(page.getByRole('dialog', { name: '沉没成本' })).toBeVisible()
  await page.getByRole('button', { name: '关闭详情' }).click()
  await expect(page.locator('.react-flow__node.focus-selected')).toHaveCount(0)
})

test('知识星群默认安静并在聚焦时只展示一阶跨域关系', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: '图谱视图' }).click()

  const ownNodes = page.locator('.react-flow__node-knowledge')
  await expect(ownNodes).toHaveCount(2)
  const centers = await ownNodes.evaluateAll((nodes) => nodes.map((node) => {
    const rect = node.getBoundingClientRect()
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
  }))
  expect(Math.abs(centers[0].y - centers[1].y)).toBeGreaterThan(100)
  expect(await page.locator('.membership-edge').count()).toBe(2)
  expect(await page.locator('.react-flow__node-externalKnowledge').count()).toBe(0)
  expect(await page.locator('.react-flow__edge.edge-focused').count()).toBe(0)
  expect(await page.getByRole('button', { name: /损失厌恶，属于行为经济学/ }).innerText()).toBe('损失厌恶')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.getByRole('button', { name: /损失厌恶，属于行为经济学/ }).click()
  await expect(page.locator('.react-flow__node.focus-selected')).toHaveCount(1)
  await expect(page.locator('.react-flow__node-externalKnowledge')).toHaveCount(1)
  await expect(page.locator('.react-flow__node-externalKnowledge')).toContainText('社会学')
  await expect(page.locator('.react-flow__edge.edge-focused')).toHaveCount(2)
  await page.getByRole('button', { name: '关闭详情' }).click()
  await expect(page.locator('.react-flow__node-externalKnowledge')).toHaveCount(0)
  await expect(page.locator('.react-flow__edge.edge-focused')).toHaveCount(0)
  await expect(page.locator('.membership-edge')).toHaveCount(2)

  await page.setViewportSize({ width: 1024, height: 768 })
  await expect.poll(async () => page.locator('.graph-canvas').evaluate((canvas) => {
    const bounds = canvas.getBoundingClientRect()
    return [...canvas.querySelectorAll<HTMLElement>('.react-flow__node')].flatMap((node) => {
      const rect = node.getBoundingClientRect()
      return rect.left >= bounds.left + 8 && rect.right <= bounds.right - 8 && rect.top >= bounds.top + 8 && rect.bottom <= bounds.bottom - 8
        ? []
        : [{ id: node.dataset.id, left: rect.left - bounds.left, right: bounds.right - rect.right, top: rect.top - bounds.top, bottom: bounds.bottom - rect.bottom }]
    })
  })).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(async () => page.locator('.graph-canvas').evaluate((canvas) => {
    const bounds = canvas.getBoundingClientRect()
    return [...canvas.querySelectorAll<HTMLElement>('.react-flow__node')].flatMap((node) => {
      const rect = node.getBoundingClientRect()
      return rect.left >= bounds.left + 8 && rect.right <= bounds.right - 8 && rect.top >= bounds.top + 8 && rect.bottom <= bounds.bottom - 8
        ? []
        : [{ id: node.dataset.id, left: rect.left - bounds.left, right: bounds.right - rect.right, top: rect.top - bounds.top, bottom: bounds.bottom - rect.bottom }]
    })
  })).toEqual([])
  const createButtonBounds = await page.getByRole('button', { name: '新建知识' }).evaluate((button) => {
    const rect = button.getBoundingClientRect()
    return { left: rect.left, right: rect.right }
  })
  expect(createButtonBounds.left).toBeGreaterThanOrEqual(0)
  expect(createButtonBounds.right).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth))
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: path.resolve('docs/screenshots/graph-mobile.png'), fullPage: true })
})

test('知识星群在一到四个节点时保持多方向布局', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /从空白开始/ }).click()
  await page.getByRole('button', { name: /创建领域/ }).click()
  await page.getByLabel('领域名称').fill('测试星群')
  await page.getByRole('button', { name: '保存领域' }).click()
  await page.getByRole('button', { name: '图谱视图' }).click()
  await expect(page.locator('.react-flow__node-domain')).toHaveCount(1)

  for (const [index, title] of ['节点一', '节点二', '节点三', '节点四'].entries()) {
    await page.getByRole('button', { name: '新建知识' }).click()
    await page.getByLabel('知识点名称').fill(title)
    await page.getByLabel('我的理解').fill(`${title}的测试理解`)
    await page.getByRole('button', { name: '保存知识' }).click()
    await expect(page.locator('.react-flow__node-knowledge')).toHaveCount(index + 1)
    const geometry = await page.locator('.graph-canvas').evaluate((canvas) => {
      const domainRect = canvas.querySelector('.react-flow__node-domain')!.getBoundingClientRect()
      const center = { x: domainRect.x + domainRect.width / 2, y: domainRect.y + domainRect.height / 2 }
      const points = [...canvas.querySelectorAll('.react-flow__node-knowledge')].map((node) => {
        const rect = node.getBoundingClientRect()
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
      })
      return { center, points }
    })
    if (index === 0) {
      expect(Math.abs(geometry.points[0].y - geometry.center.y)).toBeGreaterThan(30)
    }
    if (index === 1) {
      expect(Math.abs(geometry.points[0].y - geometry.points[1].y)).toBeGreaterThan(80)
      expect(Math.sign(geometry.points[0].x - geometry.center.x)).not.toBe(Math.sign(geometry.points[1].x - geometry.center.x))
    }
    if (index >= 2) {
      const directions = new Set(geometry.points.map((point) => `${point.x >= geometry.center.x ? 'r' : 'l'}${point.y >= geometry.center.y ? 'b' : 't'}`))
      expect(directions.size).toBeGreaterThanOrEqual(index === 2 ? 3 : 4)
    }
  }
})

test('关联漫游保持详情并支持浏览器返回', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  const firstUrl = page.url()
  await page.getByRole('dialog', { name: '沉没成本' }).getByRole('button', { name: /损失厌恶/ }).click()
  await expect(page.getByRole('dialog', { name: '损失厌恶' })).toBeVisible()
  expect(page.url()).not.toBe(firstUrl)
  await page.goBack()
  await expect(page.getByRole('dialog', { name: '沉没成本' })).toBeVisible()
})

test('普通视图与图谱视图保持同一选中知识', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  await page.getByRole('button', { name: '图谱视图' }).click()
  await expect(page.locator('.react-flow__node.focus-selected')).toHaveCount(1)
  await page.getByRole('button', { name: '普通视图' }).click()
  await expect(page.locator('.knowledge-card.selected')).toBeVisible()
  await expect(page.getByRole('dialog', { name: '沉没成本' })).toBeVisible()
})

test('减少动态效果时保留聚焦功能且取消节点缩放', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: '图谱视图' }).click()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  await expect(page.locator('.react-flow__node.focus-selected')).toHaveCount(1)
  await expect(page.getByRole('dialog', { name: '沉没成本' })).toBeVisible()
  await expect.poll(() => page.locator('.focus-selected .graph-knowledge').evaluate((element) => getComputedStyle(element).transform)).toBe('none')
})

test('评审改进：首页、图谱、搜索和领域信息层级清晰', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: '你好，测试者' })).toBeVisible()
  await page.getByRole('button', { name: /继续整理《/ }).click()
  await expect(page.getByRole('dialog', { name: /.+/ })).toBeVisible()
  await page.getByRole('button', { name: '关闭详情' }).click()
  await expect(page.getByRole('button', { name: '添加领域' })).toBeVisible()
  await expect(page.getByRole('button', { name: /记下一条理解/ })).toHaveCount(0)
  await expect(page.getByLabel('知识统计')).toBeVisible()
  await expect(page.getByText(/点击知识点查看/)).toBeVisible()
  await expect(page.getByLabel('知识图谱图例')).toBeVisible()
  await expect(page.getByRole('button', { name: '放大图谱' })).toBeVisible()
  await expect(page.locator('.recent-growth')).toHaveCount(0)
  await page.getByRole('button', { name: /搜索知识/ }).click()
  await expect(page.getByText('最近更新')).toBeVisible()
  await expect(page.getByText(/↑↓ 选择/)).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: '行为经济学' }).click()
  await expect(page.locator('.domain-header').getByText('2 个知识点', { exact: true })).toBeVisible()
  await expect(page.locator('.domain-title-row .domain-description + button[aria-label="编辑领域"]')).toBeVisible()
  await expect(page.locator('.domain-grid .card-domain')).toHaveCount(0)
})

test('评审整改：移动端知识详情可点击遮罩关闭', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await expect(page.getByLabel('知识图谱图例')).toBeVisible()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  await expect(page.getByRole('dialog', { name: '沉没成本' })).toBeVisible()
  await page.locator('.sheet-overlay').click({ position: { x: 16, y: 420 } })
  await expect(page.getByRole('dialog', { name: '沉没成本' })).not.toBeVisible()
})

test('评审改进：移动导航为模态抽屉且只有一个新建入口', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await expect(page.locator('.topbar').getByRole('button', { name: '新建' })).toHaveCount(1)
  await page.getByRole('button', { name: '打开导航' }).click()
  const drawer = page.getByRole('dialog', { name: '主导航' })
  await expect(drawer).toBeVisible()
  await page.locator('.drawer-scrim').click({ position: { x: 380, y: 400 } })
  await expect(drawer).not.toBeVisible()
})

test('评审改进：详情删除关联需要确认且标题栏滚动后常驻', async ({ page }) => {
  await page.getByLabel('怎么称呼你？').fill('测试者')
  await page.getByRole('button', { name: /继续/ }).click()
  await page.getByRole('button', { name: /载入可编辑示例/ }).click()
  await page.getByRole('link', { name: '行为经济学' }).click()
  await page.getByRole('button', { name: /沉没成本/ }).click()
  const detail = page.getByRole('dialog', { name: '沉没成本' })
  await detail.evaluate((element) => { element.scrollTop = element.scrollHeight })
  await expect(detail.getByRole('button', { name: '关闭详情' })).toBeVisible()
  await detail.getByRole('button', { name: '删除关联' }).first().click()
  await expect(page.getByRole('alertdialog', { name: '删除这条关联？' })).toBeVisible()
  await page.getByRole('button', { name: '取消' }).click()
  await expect(detail.getByRole('button', { name: /损失厌恶/ })).toBeVisible()
})
