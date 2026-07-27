import { nanoid } from 'nanoid'
import { db, type SixiangDatabase } from './database'
import type { Domain, KnowledgeItem, KnowledgeLink, UserProfile } from '../types'

const timestamp = () => new Date().toISOString()

export async function initializeProfile(name: string, bio: string, withExamples: boolean, database: SixiangDatabase = db) {
  const createdAt = timestamp()
  const profile: UserProfile = { id: 'local', name: name.trim(), bio: bio.trim(), createdAt, updatedAt: createdAt, changesSinceBackup: 0 }
  await database.transaction('rw', database.tables, async () => {
    await database.profiles.put(profile)
    if (!withExamples) return
    const domains: Domain[] = [
      { id: nanoid(), name: '行为经济学', description: '理解人在真实情境中如何判断与选择', color: '#B85C48', icon: '◇', order: 0, createdAt, updatedAt: createdAt },
      { id: nanoid(), name: '社会学', description: '观察个体、关系与结构之间的相互塑造', color: '#3F7468', icon: '◎', order: 1, createdAt, updatedAt: createdAt },
      { id: nanoid(), name: '写作', description: '把模糊的想法变成可以交流的结构', color: '#8A6B3D', icon: '✦', order: 2, createdAt, updatedAt: createdAt },
    ]
    const item = (domainId: string, title: string, explanation: string, understanding: string, source: string, order: number): KnowledgeItem => ({
      id: nanoid(), domainId, title, explanation, understanding, example: '', source, order, createdAt, updatedAt: createdAt,
    })
    const items = [
      item(domains[0].id, '损失厌恶', '同等数量的损失带来的痛苦通常大于收益带来的快乐。', '人并不是围绕最终财富做判断，而常常围绕一个参照点感受变化。', 'Kahneman 与 Tversky（1979）《Prospect Theory: An Analysis of Decision under Risk》', 0),
      item(domains[0].id, '沉没成本', '已经发生且无法收回的成本。', '未来决策只应看增量收益和成本，但情感会把过去的投入带回决策。', 'Arkes 与 Blumer（1985）《The Psychology of Sunk Cost》', 1),
      item(domains[1].id, '上下文窗口', '任何判断都发生在有限的信息环境中。', '理解一个行动要先看它所处的制度、关系和时间窗口。', 'C. Wright Mills《社会学的想象力》', 0),
      item(domains[1].id, '习惯', '在稳定线索下自动出现的行为倾向。', '习惯既是个人选择的结果，也被环境结构持续塑造。', 'Wood 与 Rünger（2016）《Psychology of Habit》', 1),
      item(domains[2].id, '论点与证据', '论点回答要说什么，证据回答凭什么相信。', '写作的清晰来自每一段只推进一个可被证据支持的判断。', 'Booth 等《The Craft of Research》', 0),
    ]
    const links: KnowledgeLink[] = [
      { id: nanoid(), sourceId: items[0].id, targetId: items[1].id, type: '相关', note: '都体现了参照点对判断的影响', createdAt },
      { id: nanoid(), sourceId: items[2].id, targetId: items[3].id, type: '相关', note: '环境线索塑造重复行为', createdAt },
      { id: nanoid(), sourceId: items[0].id, targetId: items[2].id, type: '应用', note: '情境改变价值感受', createdAt },
      { id: nanoid(), sourceId: items[2].id, targetId: items[4].id, type: '应用', note: '把判断放回情境，才能选择恰当的论点与证据', createdAt },
    ]
    await database.domains.bulkAdd(domains)
    await database.knowledgeItems.bulkAdd(items)
    await database.links.bulkAdd(links)
  })
}

export async function loadDemoData(database: SixiangDatabase = db) {
  await database.transaction('rw', database.tables, async () => {
    await Promise.all([database.domains.clear(), database.knowledgeItems.clear(), database.supplements.clear(), database.links.clear()])
  })
  const profile = await database.profiles.get('local')
  await initializeProfile(profile?.name ?? '学习者', profile?.bio ?? '', true, database)
}
