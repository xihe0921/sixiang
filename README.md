# 思享 · What have you learned?

一个用于保存、补充、连接和可视化个人理解的本地优先知识库。无需账号、后端或持续付费，可直接部署到 Netlify。

## 技术栈

React、Vite、严格 TypeScript、React Router、Tailwind CSS、Radix UI、Lucide、XYFlow、Dexie/IndexedDB、Zod、Vitest、Testing Library、Playwright。

## 本地运行

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
```

## 测试

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
```

Playwright 默认使用本机 Microsoft Edge，避免重复下载浏览器。

## 数据保存与迁移

正式数据只保存在当前设备、当前浏览器的 IndexedDB `sixiang` 数据库中。设置页可请求持久化存储、查看用量、导出完整 JSON、预检并恢复备份。

迁移到新设备：

1. 在旧环境进入“数据与设置”，导出 JSON 备份。
2. 把文件安全传到新设备。
3. 在新环境打开思享，进入设置并选择备份文件。
4. 核对领域、知识点、补充和关联数量后确认恢复。

清空数据需要在设置页二次确认并输入“确认”。恢复采用完整替换，不做复杂合并。

## Netlify

1. 推送仓库到 GitHub。
2. 在 Netlify 导入仓库。
3. Build command：`pnpm build`。
4. Publish directory：`dist`。
5. 不需要环境变量、数据库或 Functions。

仓库中的 `netlify.toml` 已配置 SPA 回退。

## 已知限制

- 没有云同步、登录、多设备实时同步与协作。
- 浏览器可能根据自身策略清理非持久化站点数据。
- JSON 恢复只支持当前或更早的兼容 schemaVersion。
- 图谱用于浏览连接，不是可自由编程的图数据库。

> 数据属于当前设备和浏览器。更换设备、清除浏览器网站数据或重装浏览器前，需要先导出备份，再在新环境中恢复。
