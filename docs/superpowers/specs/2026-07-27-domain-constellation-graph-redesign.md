# 思享知识星群专项重构设计

## 目标与范围

把现有沿横轴展开、默认展示全部关系的知识图，重构成稳定、安静、可探索的领域星群。继续使用 `@xyflow/react`，保留 IndexedDB、Dexie、备份格式、路由、普通视图、搜索与 CRUD 行为。

## 设计原则

- 领域页由中心领域、本域知识环和按需出现的跨域知识外环组成。
- 同一份数据始终产生相同坐标；不使用随机布局或持续力导向模拟。
- 0—4 个节点使用专门构图，5—8 个使用单环，9—20 个使用双环，20 个以上使用多环。
- 默认只显示领域归属线；选中知识点后只显示它的一阶关系和直接跨域节点。
- 领域节点、知识胶囊、跨域知识胶囊是仅有的三种节点角色。
- 连线从最接近目标方向的 Handle 出发，不穿过节点正文；自关联与重复关系在构图阶段去除。
- 聚焦时保留全部本域节点的位置和上下文，无关节点弱化，不重新布局。
- 背景采用克制的暖灰白与极淡点阵，不使用多块模糊光晕、发光或持续动画。

## 架构

### 纯数据与布局层

- `src/graph/graphTypes.ts`：图谱节点数据、尺寸、布局与构图输入输出类型。
- `src/graph/layout/stableHash.ts`：确定性哈希和有限偏移。
- `src/graph/layout/handleDirection.ts`：根据节点相对位置选择四向 Handle。
- `src/graph/layout/collisionResolver.ts`：固定次数的静态碰撞修正。
- `src/graph/layout/domainConstellationLayout.ts`：领域页 0、1、2、3、4、单环、双环和多环布局。
- `src/graph/layout/globalConstellationLayout.ts`：首页全局领域星群布局。
- `src/graph/focus/getFirstDegreeRelations.ts`：去重、自关联过滤和一阶关系查询。
- `src/graph/focus/buildFocusState.ts`： selected / first / unrelated 聚焦层级。
- `src/graph/builders/buildDomainGraph.ts`：领域页默认与聚焦构图。
- `src/graph/builders/buildGlobalGraph.ts`：首页构图。
- `src/graph/graphData.ts`：保留为兼容导出入口，避免页面调用面变化。

### 渲染层

- `src/components/graph/DomainNode.tsx`
- `src/components/graph/KnowledgeNode.tsx`
- `src/components/graph/ExternalKnowledgeNode.tsx`
- `src/components/graph/MembershipEdge.tsx`
- `src/components/graph/RelationEdge.tsx`
- `src/components/graph/GraphTooltip.tsx`
- `src/components/graph/GraphControls.tsx`
- `src/components/graph/GraphCanvas.tsx`
- `src/components/KnowledgeGraph.tsx` 只负责组装和保持现有对外属性。

节点与边组件使用 `React.memo`；构图、聚焦和 node/edge 映射使用 `useMemo`；事件使用 `useCallback`。

## 数据流

领域、知识、补充与关系仍从现有 `useKnowledgeData` 读取。`DomainPage` 将补充记录传给构图层，仅用于 Hover 信息，不改变持久化模型。构图层先计算本域节点与直接跨域关系，再根据选中状态决定跨域节点和关系边是否出现。布局只依赖稳定 ID、真实时间与关系度，点击节点不会改变坐标。

## 交互

- 未聚焦：显示中心领域、本域知识点和归属线；跨域节点与知识关系隐藏。
- 聚焦：选中节点增强，一阶节点保持清晰，无关本域节点降至 25%—40%；直接跨域节点在外环出现；只显示选中节点的一阶关系边。
- 点击画布、关闭 Sheet 或按 Escape：清除 query，恢复默认星群。
- 控制器提供放大、缩小、适应画布、回到领域中心，均有中文 `aria-label` 与 Tooltip。
- 聚焦定位保持当前缩放上下文，只将选中节点平移至可视区域偏左，不执行全局 `fitView`。

## 响应式与无障碍

- 1440px 以上使用完整星群；1024—1439px 缩小半径；768—1023px 使用紧凑环；手机默认仍为普通视图，图谱可切换且详情全屏。
- 所有节点可通过按钮语义访问，完整信息通过 `aria-label` 与 Hover/焦点浮层表达。
- `prefers-reduced-motion` 下取消节点缩放、路径绘制和长距离平滑移动。

## 测试与视觉复核

- 单元测试覆盖确定性、小节点构图、单/多环、半径比、最小间距、外环、默认/聚焦边、自关联、重复边和 Handle 方向。
- 组件测试覆盖三类节点、Tooltip、聚焦/退出、控制器和 Escape。
- E2E 覆盖基础星群、聚焦、跨域、小节点规模与无横向溢出。
- 保存重构前、静态后、聚焦、跨域和四种尺寸截图；完成至少两轮视觉修正并记录到 `docs/graph-redesign-review.md`。

## 验收

最终默认视图不得再像横向流程图，不显示裸数字与全部关系线，不出现中心线束、节点穿线、背景污渍、刷新洗牌或 1024px 横向溢出。所有现有数据与普通视图行为保持兼容。
