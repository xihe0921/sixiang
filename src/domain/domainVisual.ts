type DomainIdentity = { name: string; description: string }

type DomainVisual = { key: string; src: string }

const visualRules: Array<{ visual: DomainVisual; keywords: string[] }> = [
  { visual: { key: 'philosophy', src: '/domain-icons/philosophy.png' }, keywords: ['哲学', '思辨', '伦理', '认识论', '思考', '思维', '价值观'] },
  { visual: { key: 'history', src: '/domain-icons/history.png' }, keywords: ['历史', '史学', '历史事件', '历史人物', '过去', '年代', '文明'] },
  { visual: { key: 'politics', src: '/domain-icons/politics.png' }, keywords: ['政治', '政策', '公共事务', '国际关系', '治理', '国家', '政府'] },
  { visual: { key: 'law', src: '/domain-icons/law.png' }, keywords: ['法律', '法学', '司法', '合规', '宪法', '民法', '规则', '权益', '权利'] },
  { visual: { key: 'education', src: '/domain-icons/education.png' }, keywords: ['教育', '学习', '教学', '课程', '培训', '教材', '考试', '学习方法'] },
  { visual: { key: 'management', src: '/domain-icons/management.png' }, keywords: ['管理', '组织', '领导', '战略', '团队'] },
  { visual: { key: 'finance', src: '/domain-icons/finance.png' }, keywords: ['金融', '投资', '财务', '股票', '证券', '基金', '资产', '理财', '财富'] },
  { visual: { key: 'business', src: '/domain-icons/business.png' }, keywords: ['商业', '公司', '企业', '运营', '消费', '生意', '商业模式'] },
  { visual: { key: 'marketing', src: '/domain-icons/marketing.png' }, keywords: ['市场营销', '营销', '品牌', '增长', '用户运营', '推广', '广告'] },
  { visual: { key: 'product-design', src: '/domain-icons/product-design.png' }, keywords: ['产品设计', '产品', '交互', '用户体验', 'ux', '产品经理', '体验'] },
  { visual: { key: 'ai', src: '/domain-icons/ai.png' }, keywords: ['人工智能', '机器学习', '深度学习', '算法', 'ai', '模型', '大模型', '智能体', '自动化'] },
  { visual: { key: 'development', src: '/domain-icons/development.png' }, keywords: ['编程', '开发', '工程', '代码', '前端', '后端', '软件', '程序', '网站', '应用'] },
  { visual: { key: 'data-analysis', src: '/domain-icons/data-analysis.png' }, keywords: ['数据分析', '数据科学', '数据挖掘', '可视化', '商业分析', '数据', '指标', '报表'] },
  { visual: { key: 'statistics', src: '/domain-icons/statistics.png' }, keywords: ['统计', '计量经济', '实证', '回归', '因果', '推断', '定量', '研究方法'] },
  { visual: { key: 'mathematics', src: '/domain-icons/mathematics.png' }, keywords: ['数学', '计量', '微积分', '线性代数', '计算', '逻辑'] },
  { visual: { key: 'communication', src: '/domain-icons/communication.png' }, keywords: ['传播', '媒体', '新闻', '公共关系'] },
  { visual: { key: 'literature', src: '/domain-icons/literature.png' }, keywords: ['文学', '小说', '诗歌', '戏剧', '书籍'] },
  { visual: { key: 'art', src: '/domain-icons/art.png' }, keywords: ['艺术', '绘画', '音乐', '设计美学', '美术', '创意'] },
  { visual: { key: 'language', src: '/domain-icons/language.png' }, keywords: ['语言', '英语', '日语', '翻译', '词汇', '外语'] },
  { visual: { key: 'psychology', src: '/domain-icons/psychology.png' }, keywords: ['心理', '认知', '情绪', '人格', '行为科学', '自我'] },
  { visual: { key: 'sociology', src: '/domain-icons/sociology.png' }, keywords: ['社会', '关系', '群体', '制度', '文化', '组织', '政治', '社区'] },
  { visual: { key: 'writing', src: '/domain-icons/writing.png' }, keywords: ['写作', '阅读', '表达', '论文', '笔记', '文章', '内容创作'] },
  { visual: { key: 'health', src: '/domain-icons/health.png' }, keywords: ['健康', '医疗', '医学', '营养', '心理健康', '身体', '养生'] },
  { visual: { key: 'sports', src: '/domain-icons/sports.png' }, keywords: ['运动', '健身', '跑步', '球类'] },
  { visual: { key: 'career', src: '/domain-icons/career.png' }, keywords: ['职业', '求职', '工作', '职场', '生涯'] },
  { visual: { key: 'entrepreneurship', src: '/domain-icons/entrepreneurship.png' }, keywords: ['创业', '创新', '商业模式', '融资'] },
  { visual: { key: 'relationships', src: '/domain-icons/relationships.png' }, keywords: ['人际', '关系', '沟通', '亲密', '社交'] },
  { visual: { key: 'science', src: '/domain-icons/science.png' }, keywords: ['科学研究', '科研', '实验', '实验室', '方法论'] },
  { visual: { key: 'life', src: '/domain-icons/life.png' }, keywords: ['生活', '旅行', '习惯', '效率', '成长', '日常', '自我管理'] },
  { visual: { key: 'economics', src: '/domain-icons/economics.png' }, keywords: ['经济', '市场', '博弈', '激励', '行为决策', '选择', '决策'] },
]

export function getDomainVisual(domain: DomainIdentity): DomainVisual | null {
  const name = domain.name.toLowerCase()
  const description = domain.description.toLowerCase()
  const bestMatch = visualRules
    .map((rule) => ({
      ...rule,
      score: rule.keywords.filter((keyword) => name.includes(keyword)).reduce((score, keyword) => score + keyword.length * 2, 0)
        + rule.keywords.filter((keyword) => description.includes(keyword)).reduce((score, keyword) => score + keyword.length, 0),
    }))
    .sort((a, b) => b.score - a.score)[0]
  return bestMatch && bestMatch.score > 0
    ? { ...bestMatch.visual, src: bestMatch.visual.src.replace('/domain-icons/', '/domain-icons-clean/') }
    : { key: 'general', src: '/domain-icons-clean/general.png' }
}
