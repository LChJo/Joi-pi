# 下游上游基线（B-01）

- 官方仓库与 upstream：`https://github.com/earendil-works/pi.git`。
- 上游 tag：`v1.7.0`。
- 固定 SHA：`fb0fe823539f6d04850f6e34748c01f01f212e1f`。
- 本地 tag：`baseline/v1.7.0`；检出：`plan-b`；发布线：`downstream/main`。
- 取源及复核日期：2026-12-02（Asia/Shanghai）。
- 取源方式：在现有根仓库添加 upstream，完整 fetch 所有上游分支与 tags（无 depth/filter），由固定 commit 创建下游分支；首次 fetch 工具超时后重试成功。
- HEAD 可达历史：9009 次提交；`--is-shallow-repository=false`。
- Windows 本地 `core.longpaths=true`，checkout 成功。
- latest GitHub release 页面与官方 npm latest 均为 1.7.0。
- 根 `package.json` 无 `packageManager` 字段，`engines.node` 为 `>=22.19.0`。

完整命令、文件哈希、原始日志索引、顶层结构与边界见 [B-01 实际基线记录](../plan-b-baseline.md)。本地薄 fork 已取源；未创建远端 GitHub fork，未 push，未安装/构建/启动。
