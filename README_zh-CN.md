# dsh-supabase

[English](./README.md) · [中文](./README_zh-CN.md)

[![npm](https://img.shields.io/npm/v/@stijnus/dsh-supabase?style=flat)](https://www.npmjs.com/package/@stijnus/dsh-supabase)
[![GitHub stars](https://img.shields.io/github/stars/Stijnus/dsh-supabase?style=flat&logo=github)](https://github.com/Stijnus/dsh-supabase)
[![release](https://github.com/Stijnus/dsh-supabase/actions/workflows/release.yml/badge.svg)](https://github.com/Stijnus/dsh-supabase/actions/workflows/release.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![topic](https://img.shields.io/badge/topic-dsh--plugin-blue)](https://github.com/topics/dsh-plugin)

把 **[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)** 连接到
**[Supabase](https://supabase.com)**：接入 Supabase 官方托管 MCP 服务器和两套官方智能体技能。

一次安装即可获得 **Plugins** 页面上的 OAuth 账号、`mcp__supabase__*` 工具、两套官方技能，
以及一个可实时编辑项目范围、只读模式、功能组、工具加载方式和技能开关的设置表单。
同一表单也出现在插件的 **Settings** 标签页上，右侧栏显示当前构建与 npm 最新发布版本的比较。

**当前版本：[npm 最新版](https://www.npmjs.com/package/@stijnus/dsh-supabase)** · [安装](#安装) · [使用](#连接与使用) · [配置](#配置) · [更新日志](CHANGELOG.md)

## 功能

- **Supabase MCP 工具** — `https://mcp.supabase.com/mcp` 提供 `mcp__supabase__*` 工具，覆盖项目、
  数据库、SQL 与迁移、日志与建议、Edge Functions、文档，以及连接已启用的其他功能组。
- **官方技能** — 从 [supabase/agent-skills](https://github.com/supabase/agent-skills)（MIT）
  原样复制 `supabase` 与 `supabase-postgres-best-practices`。**Supabase 技能**开关默认开启，
  可在不重启 MCP 服务器的情况下从技能目录中加入或移除它们。
- **账号界面** — 插件页的 **Supabase account** 区域提供 **Connect Supabase**、
  **Authorize again**、**Sign out** 和重试。使用 Supabase OAuth 动态客户端注册，无需个人访问令牌。
- **设置表单** — **Plugins → Supabase → Configure Supabase** 可编辑 `projectRef`、`readOnly`、
  `features`、`toolLoading` 和 `skills`，不需要改 profile patch。修改先暂存，**Save** 写入，
  **Discard changes** 放弃；过期保存会显示冲突并提供 **Reload values** 恢复。
- **设置标签与版本检查** — **Plugins → Supabase → Settings** 显示同一个暂存表单（共享 `supabase` 条目）。
  右侧 **Version information** 栏在原生 Current version / Code source / Package name 事实下方增加
  **Latest release** 卡片，与 npm 最新版本比较，并提供 **Check again**、上次检查时间，以及已是最新、
  有更新、领先、未发布、无法连接等状态。
- **实时设置** — 修改端点相关字段会重新注册 MCP 服务器；`toolLoading` 和 `skills` 不需要重新连接。
  如果新端点与已授权 URL 不再匹配，会显示 **Reconnect**。

连接账号后，该 Host 上的所有会话都可以使用这些工具。

## 演示

![DeepSeek Harness 中的 Configure Supabase 设置表单：Supabase 技能开关、项目 Ref、只读模式、功能组和工具加载](https://raw.githubusercontent.com/Stijnus/dsh-supabase/main/docs/settings-form.png?v=2)

<sub>插件页上的 **Configure Supabase** 表单，显示为 DeepSeek Harness 桌面版已连接状态。</sub>

## 环境要求

- DSH `>=0.4.0-rc.1 <0.5.0-0` 的 **Web** 或 **Desktop** 配置（需要 `mcpManager`、`systemPrompt`、`skills`、
  `connection`（含 `connection:authentication`）和 `webServer` 服务，以及用于表单的 `settings`）。
  `headless` 等缺少这些服务的配置无法运行本插件。
- Supabase 账号和至少一个项目。
- 运行 DSH 的电脑上的浏览器，用于 OAuth 登录。

## 安装

在 DSH 中打开 **Plugins**；如果看不到 **Discover**，先在 **Experimental
plugins** 中开启 **Custom plugin indexes**。然后进入 **Discover → Add index
source**，添加 Stijnus 套件索引：

```
https://raw.githubusercontent.com/Stijnus/dsh-composer-predictions/main/market-index.json
```

搜索 **Supabase** 并选择 **Install**。本插件自己的索引只列出它自己：

```
https://raw.githubusercontent.com/Stijnus/dsh-supabase/main/market-index.json
```

或通过终端（需要一个 DSH profile）：

```sh
dsh plugin --profile <profile> add @stijnus/dsh-supabase
```

桌面版也可用 **Plugins → Add plugin** 输入包名。本地源码安装：

```sh
git clone https://github.com/Stijnus/dsh-supabase.git
cd dsh-supabase
pnpm install
dsh plugin --profile <profile> add link:$PWD
```

把 `<profile>` 替换为你的配置名（通常是 `web` 或 `desktop`）。新添加的插件在下次启动时生效；
在运行中的 Harness 里重新组合 profile 后会立即加载。

> **当天发布的版本：** pnpm 的 `minimumReleaseAge` 策略可能会让裸 `add` 跳过 24 小时内发布的版本。
> 如有需要请固定 npm 页面上的版本：`dsh plugin --profile <profile> add @stijnus/dsh-supabase@<version>`。

## 连接与使用

1. 打开 **Plugins → Supabase**。
2. 选择 **Connect Supabase**。浏览器会打开 Supabase 授权页；确认组织、项目和权限后批准。
3. 回到 DSH，账号区域显示 **Connected**，工具即可使用。

首次请求可能显示 `mcp__supabase__load_tools` 而不是完整工具列表：工具默认按需加载。
让智能体使用 Supabase 即可，例如：

- “列出我的 Supabase 项目。”
- “查看项目 `<ref>` 的表和 RLS 策略。”
- “检查项目 `<ref>` 的安全与性能建议。”

两套捆绑技能可在 **Settings → Skills → Available → From plugins** 中看到。它们来自插件而非本地
技能目录，因此在这里是只读的；请用 **Configure Supabase** 里的 **Supabase 技能** 开关控制。

OAuth 授权必须在运行 DSH 的电脑上的浏览器中完成，因为回调由 Host 自己的 Web 服务器提供。
退出登录只删除本地授权，保留 OAuth 客户端注册，不会在 Supabase 一侧撤销连接。关闭或卸载插件会
撤回工具和技能，但保留已保存的授权，重新安装后可复用。

## 配置

打开 **Plugins → Supabase → Configure Supabase**（行配置）或 **Plugins → Supabase → Settings**
（bundle 标签页）。两者都渲染同一套共享 `supabase` 条目的表单，因此任一处的修改都按相同方式暂存、
保存和检测冲突。表单直接编辑插件的实时字段；**Save** 通过 DSH 配置编辑器写入所有暂存修改，
并以新值重新注册 Supabase MCP 服务器，无需重启 DSH。

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `projectRef` | 空 | 用 `project_ref` 将连接限定到一个 Supabase 项目；留空可访问账号有权访问的所有项目。限定项目后账号级工具会被禁用。项目 Ref 是 20 位小写字母/数字。 |
| `readOnly` | `false` | 发送 `read_only=true`：数据库 SQL 以只读 Postgres 用户运行，写入工具被拒绝。生产环境诊断推荐开启。 |
| `features` | 空 | 以逗号分隔的 Supabase MCP 功能组，例如 `database,docs`（作为 `features` 发送）。留空使用服务器默认值。已知功能组包括 `database`、`debugging`、`development`、`functions`、`account`、`docs`、`branching`、`feedback`、`storage`、`notebooks`。 |
| `toolLoading` | `on-demand` | `on-demand` 让每个智能体按需加载工具；`eager` 在每次请求中发送所有工具定义。 |
| `skills` | `true` | 把捆绑的官方 `supabase` 和 `supabase-postgres-best-practices` 技能加入智能体技能目录。关闭只隐藏技能，不影响 MCP 连接。 |

清空文本框或把开关恢复默认后保存，会移除该字段的覆盖并回到默认值。相同值仍可手动写入 profile patch：

```yaml
- id: supabase
  config:
    projectRef: abcdefghijklmnopqrst
    readOnly: true
    features: database,docs
    toolLoading: on-demand
    skills: true
```

生成的端点只在 `https://mcp.supabase.com/mcp` 后附带你配置的参数。已保存的 OAuth 授权与 URL
绑定，因此当新端点与已授权 URL 不同时，插件显示 **Reconnect**，账号区域要求选择 **Connect again**；
改回之前授权的 URL 会复用保存的授权并自动恢复连接。

**Supabase 技能**开关使用同样的暂存保存流程：切换后点 **Save**，状态显示 **Saved**；不需要重新连接。

### 保存、冲突和错误

- 仅当草稿与已保存值不同且字段有效时 **Save** 才可用。成功显示 **Saved**；修改端点的保存会明确提示。
- **Discard changes** 把草稿恢复为 Host 当前值。
- 如果保存因设置已在别处修改而被拒绝，表单会保留草稿、禁用编辑并说明冲突，同时用 **Reload values**
  替代 **Save**。重新加载会采用最新 Host 快照，之后可重新应用修改。
- Host 拒绝与传输失败有不同提示。离开页面会丢弃未保存修改。

## 工作原理

- `src/index.js` 通过 `ctx.mcpManager.register('supabase', …)` 注册托管服务器，使用固定 OAuth 凭据键
  `mcp-client/supabase`，并注册模型命名与 Auth 范围提示、技能提供者和 **Supabase account** 账号区域。配置字段是
  `.volatile()`，所以 Plugins 页面表单可以编辑；`loader/volatile-update` 会用新 URL/toolLoading
  重新注册服务器并刷新技能目录。
- `src/url.js` 根据 `projectRef`、`readOnly`、`features` 生成端点。
- `src/skills.js` 通过 Host 技能注册表提供 `skills/` 目录；**Supabase 技能** 设置决定是否列出候选。
 - `client.js` 是浏览器端：为 `@stijnus/dsh-supabase#supabase` 注册 `plugins.row.config` 条目，并注册
   `plugins.bundle.settings` 条目（`supabase-settings`，order 50）；两者通过 Plugins 页面共享的
   `configForms` 条目和带修订版本的 `mutate` 渲染同一个表单，没有独立设置后端。内置 Supabase
   账号界面已经占用该包的 `plugins.bundle.config` 键，因此本插件不再覆盖它。它还注册 `plugins.bundle.settings`
   （id `supabase-version`），用 `react-dom` portal 把 **Latest release** 卡片挂到页面原生
  `[data-package-info]` 栏的最后（原生版本事实下方）；主列不渲染版本卡片。样式只用 DSH 主题
  token，不导入任何 DSH 客户端包。
- `lib/version-check.js` 比较语义化版本，向 npm registry（失败时回退 npmmirror）查询最新发布版本，
  并缓存成功结果五分钟；`src/index.js` 通过仅限所有者的 `GET /supabase/version` 提供结果，
  支持 `?refresh=1` 绕过缓存。
- `src/locales.js` 为 Plugins 页面账号区域提供八种语言文案；`locale/` 提供插件标题和描述。

插件以标准 DSH bundle（`dsh.bundle.patch`）加浏览器客户端（`dsh.client`）发布，不需要构建步骤：
Host 端是纯 ESM，`client.js` 是自包含的模块加载器 bundle。

## Auth 管理与邮件模板

官方 Supabase MCP 服务器目前没有 Auth 管理工具：不存在 `auth` 功能组，也不能通过
Auth Admin / Management API 管理 Auth 用户、Auth 配置或 Auth 邮件模板。邮件模板支持是
一个**上游功能请求**，跟踪在
[supabase/mcp 讨论 #756](https://github.com/supabase/mcp/discussions/756)；相关的
Auth URL 配置请求是 [#751](https://github.com/supabase/mcp/discussions/751)。

在上游提供这些工具之前，请使用 **Supabase Dashboard → Authentication → Email Templates**，
或使用个人访问令牌（PAT）调用 Management API 的
`PATCH /v1/projects/{ref}/config/auth`。参见
[邮件模板指南](https://supabase.com/docs/guides/auth/auth-email-templates)。

对于 2026-06-03 或之后创建的 Free 套餐项目，必须先配置自定义 SMTP 才能修改邮件模板
（[更新日志](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier)）。

## 隐私与限制

- OAuth 授权允许智能体按你的 Supabase 账号权限操作你批准的项目。生产环境建议使用 `projectRef`、
  `readOnly: true` 并只启用需要的功能组。参见
  [Supabase MCP 安全指南](https://supabase.com/docs/guides/ai-tools/mcp#security-risks)。
- 插件不增加遥测或额外数据存储。对话直接调用官方 Supabase MCP 端点；OAuth 授权保存在 DSH 凭据
  存储的 `mcp-client/supabase` 记录中。
- **Latest release** 卡片会在打开插件页或点击 **Check again** 时向 `registry.npmjs.org`
  （失败时回退 `registry.npmmirror.com`）查询最新版本；成功结果缓存五分钟。不发送账号数据或
  OAuth 令牌。
- 退出登录只删除本地授权；禁用或卸载插件会撤回工具和技能，但保留授权供以后重装使用。
- 捆绑技能固定为 `supabase/agent-skills` 提交
  `c9be0e931b7930f7d02126d04774d904c381e7d7`（0.1.9 版本），MIT 许可证在 `skills/LICENSE`。
  它们不会自动更新——Supabase 发布新技能后需更新 pin 并重新发布插件。
- 设置表单和技能提供者依赖 DSH Web/Desktop 功能，`headless` 配置下插件不会加载。
- 这是非官方社区插件，未经 Supabase 发布或认可。Supabase 及 Supabase 标志是 Supabase, Inc. 的商标。

## 常见问题

| 现象 | 检查 |
| --- | --- |
| 没有 **Supabase account** 区域 | 插件行必须启用，profile 需包含 Web/Desktop 的账号服务。**Plugins → Supabase** 会显示该行及状态。 |
| 连接后没有工具 | 账号徽标应为 **Connected**。工具按需加载；按需调用 `mcp__supabase__load_tools` 或让智能体使用 Supabase。 |
| 保存后显示 **Reconnect** | 新端点与已授权 URL 不再匹配。回到 Supabase 页面选择 **Connect again**；把端点改回之前授权的 URL 会自动恢复。 |
| **Skills Studio → Installed** 中看不到技能 | 插件提供的技能不是本地文件；请在 **Available → From plugins** 搜索 `supabase`，或在 **Configure Supabase** 确认 **Supabase 技能** 已开启。 |
| 版本卡片显示 **Not published on npm** 或 **Couldn’t check for updates** | 卡片会把当前构建与 npm registry 比较。未发布的私有构建显示 **Not published on npm**；网络被阻断时显示无法连接状态——点击 **Check again**，或确认 Host 能访问 `registry.npmjs.org`。 |
| 设置表单一直显示 **Loading settings…** | 确认 DSH 版本至少 `0.4.0-rc.1`、插件行正在运行，且 profile 包含 `settings` 服务。可刷新窗口或把插件行关闭再开启一次。 |
| 保存提示设置在别处已更改 | 另一个写入者修改了同一条目。选择 **Reload values** 后重新应用修改。 |
| 保存提示 Host 拒绝了更改 | 检查 `projectRef` 是否为 20 位小写字母/数字、功能组是否为逗号分隔的小写名称，以及是否有其他插件占用服务器名 `supabase` 或凭据键 `mcp-client/supabase`。 |
| `dsh plugin add` 装了旧版本 | 裸 `add` 可能跳过 24 小时内的版本；请固定 npm 页面上的版本。 |
| 修改 manifest 后没有出现设置表单 | 把插件行关闭再开启一次，让 Host 重新读取 `package.json`，然后刷新 Plugins 页面。 |
| 没有用于 Auth 管理或邮件模板的工具 | Supabase MCP 尚未提供这些工具，这是上游功能请求：[讨论 #756](https://github.com/supabase/mcp/discussions/756)。目前请使用 Supabase Dashboard 或 Management API。 |
| OAuth 登录没有打开或无法完成 | 授权需要在运行 DSH 的电脑上的浏览器中完成；headless 或远程 Host 无法运行浏览器回调。 |

## 验证

`npm test` 运行插件单元测试和组件测试：

- 根据 `projectRef`、`readOnly`、`features` 构建 URL
- 捆绑技能 frontmatter 和技能启用判断
- Host 配置变更：tool-loading 重启、范围 URL 变更、技能开关不重新注册 MCP 服务器
- 浏览器模块注册到 `plugins.row.config`
 - 浏览器模块注册到 `plugins.bundle.settings`（设置表单与版本检查），且不冲突占用 `plugins.bundle.config`
- 通过共享 `configForms` 条目复用设置，以及假右侧栏 portal 测试覆盖版本卡片状态、**Check again**
  刷新和主列无重复卡片
- 语义化版本比较、registry 回退、probe 缓存/刷新，以及仅限所有者的 `GET /supabase/version` 路由
- 过期修订冲突状态和 **Reload values** 的 React 组件测试

在 macOS、DSH `0.3.0-rc.4` 上完成的端到端检查：

- 浏览器完成 OAuth；插件页显示 **Connected**；实际调用 `mcp__supabase__list_projects` 返回账号项目。
- 两套官方技能出现在会话技能目录；关闭 **Supabase 技能** 后消失，重新开启后恢复，MCP 保持 **Connected**。
- 保存 `toolLoading → Eager` 后 profile patch 写入 `toolLoading: eager`；保存回 `On demand` 后覆盖移除，账号仍为 **Connected**。
- 临时保存一个有效 `projectRef` 后徽标切换为 **Reconnect** 并显示条件式重连提示；改回空值后徽标回到 **Connected**，无需重新 OAuth 即恢复 MCP 工具。
- 用 MCP `execute_sql` 创建临时 `dsh_skill_demo` schema（RLS 策略、授权、`security_invoker` 视图、invoker 触发器）并完成角色切换测试后删除；跨用户查询、更新、删除和伪造插入均按预期被阻止。

## 开发

```sh
pnpm install
npm test
npm pack --dry-run
```

用 `dsh plugin --profile desktop add link:$PWD` 安装本地链接。profile 链接目录后，重新组合的 Harness
会重新加载改动过的 Host 文件和客户端模块图，打开的页面会更新。仅修改 manifest 以新增浏览器端时，
需要把插件行关闭再开启一次。

Host 测试使用 Node 内置 test runner；浏览器测试只在驱动设置组件状态机时使用
`react-test-renderer`，运行时不会加载它。

## 卸载

如果想删除本地 OAuth 授权，请先在插件页退出登录，然后移除 bundle 并重启：

```sh
dsh plugin --profile <profile> remove @stijnus/dsh-supabase
```

profile patch 可能会保留 `id: supabase` 的 `config` 行；插件不存在时它不会生效，可以自行删除。
已保存的 OAuth 授权和 `mcp-client/supabase` 凭据记录会保留，直到退出登录或手动删除。

## 更新日志

见 [CHANGELOG.md](CHANGELOG.md)。

## 贡献

欢迎提交 issue 和 PR。报告问题时请附上 DSH 版本、插件版本、配置类型（`web` 或 `desktop`）、
插件页账号徽标和设置表单的完整错误信息。请勿粘贴 OAuth token 或 `.env` 内容。

## 更多 Stijnus 的 DSH 插件

安装方式相同：`dsh plugin add <name>`（npm 包名；也可添加
[Stijnus 套件索引](https://raw.githubusercontent.com/Stijnus/dsh-composer-predictions/main/market-index.json)）。

| 插件 | 功能 |
| --- | --- |
| [`dsh-composer-predictions`](https://github.com/Stijnus/dsh-composer-predictions) | 输入框 Tab 自动补全：下一条消息的 ghost text、草稿续写和候选循环。 |
| [`dsh-composer-snippets`](https://github.com/Stijnus/dsh-composer-snippets) | 可复用的 prompt、命令和示例片段，可从 `/` 菜单或触发词插入。 |
| [`dsh-prompt-rewrite`](https://github.com/Stijnus/dsh-prompt-rewrite) | 将输入框草稿改写为结构化 prompt，并在替换前预览。 |
| [`dsh-workspace-studio`](https://github.com/Stijnus/dsh-workspace-studio) | 可折叠的侧边栏分区、后台 AI 整理器、会话跨工作区移动。 |
| [`dsh-workspace-status`](https://github.com/Stijnus/dsh-workspace-status) | 工作区行的状态标记、置顶会话区域和仅置顶会话通知。 |
| [`dsh-skills-studio`](https://github.com/Stijnus/dsh-skills-studio) | 设置里的 Skills 页面：查看注册表提供的技能，安装、编辑并验证 `SKILL.md`。 |
| [`dsh-rev-eng`](https://github.com/Stijnus/dsh-rev-eng) | REA 与 BAMA 智能体技能包，用于逆向工程应用和构建原生 Mac 应用。 |
| [`dsh-moodboard`](https://github.com/Stijnus/dsh-moodboard) | 视觉参考板和固定的风格指南，供智能体在生成或调整 UI 前读取。 |
| [`dsh-ds-kanban`](https://github.com/Stijnus/dsh-ds-kanban) | 基于会话、目标和子智能体的实时看板。 |
| [`dsh-local-router`](https://github.com/Stijnus/dsh-local-router) | 本地优先的模型路由：默认走云端，规则匹配时才用本地模型。 |
| [`dsh-supabase`](https://github.com/Stijnus/dsh-supabase) | Supabase 托管 MCP 服务器、OAuth、官方技能和实时设置表单。 |

<sub>⭐ 如果这个插件帮你省了一步，<a href="https://github.com/Stijnus/dsh-supabase">在 GitHub 上点个星</a>，让更多 DSH 用户发现它。</sub>

## 许可

插件采用 MIT 许可。捆绑技能由 Supabase 以 MIT 许可发布；见 [`skills/LICENSE`](skills/LICENSE) 和
[`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)。
