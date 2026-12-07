# B-21 内置 skills 许可与来源审查清单

日期：2026-12-03。审查对象：`packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/`（55 文件，7 类 27 方法）。审查方式：人工阅读来源/许可文件、逐文件字节哈希门禁、受限内容扫描、真实 L3 catalog 交叉验证。本清单是票面「许可清单评审」产出物；实施与命令证据见 [b21-implementation-report.md](b21-implementation-report.md)。

## 1. 来源与版本锁定

| 项 | 值 | 证据 |
|---|---|---|
| 直接来源 | 固定 HarnessL3 副本 `.artifacts/b04/dist/source/skills/` | B-04 报告、`l3-baseline.md` |
| 来源仓库 | https://github.com/LChJo/HarnessL3 | `source-manifest.json` |
| 固定 commit | `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23` | manifest `source.commit` |
| 容器包 | `harnessl3@0.1.10`（容器许可 Apache-2.0） | B-04 |
| skills 子树许可 | **MIT**，Copyright (c) 2026 Matt Pocock | `seed/skills/LICENSE` 首行 `MIT License` |
| 内容上游 | https://github.com/mattpocock/skills **1.3.2**，commit `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` | `seed/skills/UPSTREAM.md` |
| 上一轮上游 | LChJo/skills `2ab9580`（仅沿革记录） | `UPSTREAM.md` |
| catalog revision | `d9bcbd9c0d9c2cc74ecf1fa1a04bb0e7cf91f879220b451c082da9419dcd5063` | manifest；与真实 L3 `scanSkills` 实测一致 |

容器包 Apache-2.0 与 skills 子树 MIT 是两层许可：本票只捆绑 skills 子树，保留其 MIT LICENSE 与作者致谢，不改变上游许可。

## 2. 字节与 provenance 门禁

- 生成器 `scripts/downstream/b21-build-manifest.mjs` 对每个源文件计算 SHA-256，并强制等于 `docs/downstream/b04-evidence/source-manifest.json` 记录的固定副本哈希；任一漂移即退出非零。**55/55 一致**。
- 捆绑后 `verifySeedResource` 复算全部 55 文件字节数与 SHA-256，`{kind:"verified",files:55}`。
- 真实固定 L3 `scanSkills(bundled)` 返回 valid、27 方法、7 类，revision 与 manifest `catalogRevision` 逐字一致（`b21-cross-check.mjs`，退出 0）。
- 保留文件：`LICENSE`、`UPSTREAM.md`、`README.md`、`FILE-REFERENCES.md`、`development/pr/CREDITS.md`（Dex Horthy `show-me` 视觉菜单致谢，MIT 之外的署名要求）。

## 3. 方法清单（7 类 27 方法）

| 类别 | 方法 ID | 用途 |
|---|---|---|
| architecture | codebase-design、domain-modeling、improve-codebase-architecture | 接口边界、术语、架构改进 |
| development | implement、implement-spec、pr、prototype、quick、wizard | 实现、规格实现、PR 正文、原型、快速小改、人工向导 |
| discovery | grill-me、grill-with-docs、grilling、research、to-questionnaire | 访谈澄清、研究、问卷 |
| knowledge | handoff、teach、wait-what | 交接、教学、重解释 |
| meta | setup-matt-pocock-skills、writing-for-agents | 项目约定梳理、agent 文档写作 |
| planning | to-spec、to-tickets、triage、wayfinder | 规格、拆票、分诊、决策导航 |
| quality | code-review、diagnosing-bugs、retro、tdd | 审查、调试、复盘、测试驱动 |

全部为一般软件开发、文档与项目知识维护方法。

## 4. 可执行脚本审查

种子内仅 2 个可执行脚本，均为**人工交互模板**，seed/健康检查不执行它们：

| 脚本 | 行为 | 判定 |
|---|---|---|
| `development/wizard/template.sh` | 分步提示人工操作；读取人工输入写本地 `.env`（0600）；可选经已认证 `gh secret set` 写入人工提供的值；无网络外发、无提权 | 良性，保留 |
| `quality/diagnosing-bugs/scripts/hitl-loop.template.sh` | 提示人工复现步骤，读取回答并打印 KEY=VALUE | 良性，保留 |

受限扫描（curl/wget 管道执行、`rm -rf /`、`/dev/tcp`、`nc -e`、`chmod 777`、私钥块等）：**0 命中**。`exploit|payload|...` 词面命中 2 处，均为正常语义（`success payload` 指 JSON 响应体；`request / payload / event log` 指调试输入），非攻击内容。

**不捆绑/不执行**任何攻击、漏洞利用、越权或其他不安全技能。上游 beta/路由内容按 `UPSTREAM.md` 排除：`ask-matt`（内置 Hub 路由）、`chief-of-staff`、`software-factory`（beta）、`writing-great-skills`（已被 writing-for-agents 替代）、`resolving-merge-conflicts`（退出目录）。

## 5. 授权与验收边界（票面步骤 4）

- 26/27 个 SKILL.md 正文首行含：`> Apply this method within the target project's rules and task authorization. Selecting or reading it does not execute commands or grant additional permissions.`
- 唯一例外 `development/quick`（L3 本地中文方法）含等价条款：「遵守当前任务的用户授权和项目约束」「不声称做过未执行的验证」，并明确需调查/验证时退出 quick。
- 因此 quick 等正文的验证限制**不覆盖**项目验收与上级规则；技能正文不构成执行授权。本票测试与报告遵守同一规则。

## 6. 评审结论与回滚

- **结论：通过捆绑审查。** 来源固定、许可保留、脚本良性、无越权内容、字节与真实 L3 catalog 一致。
- 回滚 = 移除 `b21-skills/seed/` 资源与模块文件；**不删除任何用户技能根**。已有根（含空根）由 seed 语义永久保护。
- 跨平台待补：本审查与哈希门禁仅 Windows 实测。
