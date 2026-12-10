# Joi 根 README 改写记录

授权来源：owner 2026-12-10 在本次会话明确同意把根 `README.md` 登记进补丁账本。本记录说明改写范围和验证边界；它不是新的产品合同，发行与更新仍以 [joi-release.md](joi-release.md) 为准。

## 改写内容

根 `README.md` 原为上游 Pi 的英文 README。改写后前半部分是中文 Joi 部分，后半部分保留上游英文原文，字节不变。

- 开头说明 Joi 是什么、命令名 `joi`、npm 包名 `@joi-pi/joi` 和发行页。
- 安装三步：取最新已发布标签、下载并校验 `SHA256SUMS`、`npm install --ignore-scripts` 全局或隔离安装。每步带完成标准。
- 写明不支持的安装方式：npm registry、git URL、上游 Pi 包。
- 更新（`joi update` 的前提和开关）、版本现状、使用（配置根、`joi web`、`joi harness`、token 不贴日志）、从源码构建、文档索引。

## 验证

- 上游英文原文从第 160 行起，与改写前的文件逐行比对一致。
- 安装路径在 Windows x64、Node 24.22.3 上用隔离 prefix 实测：`joi --version` 输出 `1.8.0-agent.1`。
- 第 1 步取标签的命令改为跟随 `releases/latest` 重定向，因为 `api.github.com` 未认证时每小时限 60 次。

## 边界

- 文档改动不改变产品行为，不涉及源码、构建或发行流程。
- 版本现状一节带核对日期，发行推进后需要更新。
- 已发布版本不识别模型网络文件里的 `default` 字段，回退旧版前需删除该字段；README 的兼容说明以此为准。
