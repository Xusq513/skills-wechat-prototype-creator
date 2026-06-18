# 微信小程序原型生成 Skill

本项目提供一个面向 AI 编程工具的 Skill：`wechat-prototype-creator`。它可以帮助 Claude Code、Codex 等 AI Agent 快速生成 **微信小程序高保真前端原型模拟器**。

生成结果通常是一个可直接用浏览器打开的静态网页，包含：

- 左侧微信小程序手机预览区
- iPhone 风格手机壳、状态栏、导航栏、胶囊按钮、底部 TabBar
- 多页面 SPA 路由和页面切换动画
- 右侧演示控制台
- 登录状态、用户角色、主题皮肤等模拟状态切换
- 页面快捷穿梭入口
- 实时交互日志

适合用于物业系统、OA 系统、商城系统、预约系统、报修系统、审批系统、校园服务、社区服务等业务场景的原型设计和演示。

## 项目结构

```text
.
├── README.md
└── skills/
    └── wechat-prototype-creator/
        ├── SKILL.md
        ├── references/
        │   ├── boilerplate.html
        │   ├── boilerplate.css
        │   └── boilerplate.js
        └── examples/
            └── property-system/
                ├── index.html
                ├── style.css
                └── script.js
```

核心文件说明：

| 文件 | 说明 |
| --- | --- |
| `skills/wechat-prototype-creator/SKILL.md` | Skill 主说明，告诉 AI 什么时候触发、如何规划页面、如何基于模板生成原型 |
| `references/boilerplate.html` | 原型 HTML 基础骨架 |
| `references/boilerplate.css` | 手机壳、小程序组件、主题皮肤、控制台样式 |
| `references/boilerplate.js` | 路由、状态控制、日志、Toast、抽屉等通用交互逻辑 |
| `examples/property-system/` | 智慧物业小程序示例，可作为生成新原型的参考 |

## 和 Claude Code 结合使用

### 方式一：作为 Claude Code Skill 使用

如果你的 Claude Code 支持 Skills，可以将 `skills/wechat-prototype-creator` 放到 Claude Code 的 skills 目录中。

常见位置示例：

```text
C:\Users\你的用户名\.claude\skills\wechat-prototype-creator
```

放置后，Claude Code 会读取 `SKILL.md` 中的 `name` 和 `description`，当你的需求匹配微信小程序原型生成场景时自动触发该 Skill。

推荐提示词：

```text
请使用 wechat-prototype-creator skill，帮我生成一个智慧物业微信小程序高保真原型。

要求：
- 页面包含：首页、微信登录、一键报修、物业缴费、公告详情、我的
- 右侧控制台可以切换登录状态、用户角色、主题皮肤
- 每个关键按钮都要有 Toast 或日志反馈
- 输出到 prototype/ 目录，包含 index.html、style.css、script.js
```

如果页面规划还不清晰，可以先让 Claude Code 帮你规划：

```text
我想做一个校园后勤报修微信小程序原型。请先基于 wechat-prototype-creator skill 帮我规划页面、角色、状态控制项，然后生成可运行的 HTML/CSS/JS 原型。
```

### 方式二：在当前仓库中直接引用 Skill

如果不想安装到全局 skills 目录，也可以在当前仓库中直接告诉 Claude Code 读取本项目的 Skill：

```text
请阅读 skills/wechat-prototype-creator/SKILL.md，并按照其中的流程，基于 references 里的 boilerplate 模板生成一个会议室预约微信小程序原型。
```

这种方式适合临时使用或二次开发 Skill。

## 和 Codex 结合使用

Codex 没有 Claude Code Skills 的自动触发机制时，可以把这个 Skill 当作一套 **AI 生成规范 + 模板资源** 使用。

使用方式是：明确要求 Codex 先阅读 `SKILL.md`，再读取 `references` 模板，然后按模板生成目标原型。

推荐提示词：

```text
请先阅读以下文件并遵循其中的生成规范：
- skills/wechat-prototype-creator/SKILL.md
- skills/wechat-prototype-creator/references/boilerplate.html
- skills/wechat-prototype-creator/references/boilerplate.css
- skills/wechat-prototype-creator/references/boilerplate.js

然后帮我生成一个企业 OA 审批微信小程序高保真原型，输出到 prototype/ 目录。

要求：
- 保留手机壳、微信状态栏、导航栏、胶囊按钮、底部 TabBar
- 保留右侧控制台、页面穿梭按钮、交互日志
- 页面包含：首页、审批列表、审批详情、发起审批、我的
- 支持切换员工/主管/管理员角色
- 所有关键交互写入 addLog 日志
```

如果 Codex 支持文件编辑和运行命令，可以继续要求它：

```text
生成完成后，请检查 index.html 是否正确引用 style.css 和 script.js，并说明我应该如何在浏览器中打开预览。
```

## 和其他 AI 工具结合使用

对于 Cursor、Windsurf、Trae、Continue、通用 ChatGPT/Copilot Agent 等工具，可以采用同样思路：

1. 让 AI 读取 `SKILL.md`
2. 让 AI 读取 `references/boilerplate.html/css/js`
3. 指定业务场景、页面、角色和状态控制项
4. 要求 AI 输出 `index.html`、`style.css`、`script.js`
5. 用浏览器打开 `index.html` 预览

通用提示词模板：

```text
请把 skills/wechat-prototype-creator 当作微信小程序原型生成规范使用。

请先阅读：
- skills/wechat-prototype-creator/SKILL.md
- skills/wechat-prototype-creator/references/boilerplate.html
- skills/wechat-prototype-creator/references/boilerplate.css
- skills/wechat-prototype-creator/references/boilerplate.js

然后基于这些模板生成一个【业务名称】微信小程序高保真原型。

业务要求：
- 目标用户：……
- 主要角色：……
- 核心流程：……

页面要求：
- 首页：……
- 列表页：……
- 详情页：……
- 表单页：……
- 我的页：……

右侧控制台要求：
- 登录状态切换
- 用户角色切换
- 业务状态切换
- 页面穿梭按钮
- 交互日志

输出要求：
- 输出到 prototype/ 目录
- 生成 index.html、style.css、script.js
- index.html 正确引用 style.css 和 script.js
- 可直接用浏览器打开预览
```

## 生成原型时的建议约束

为了让不同 AI 工具都能稳定产出高质量原型，建议在提示词中补充这些约束：

- 保留模板的整体结构，不要删除手机壳和右侧控制台
- 页面 ID 使用 `page-[pageId]` 格式，例如 `page-home`、`page-detail`
- 页面跳转使用 `navigateTo('pageId')`
- 底部 Tab 切换使用 `switchTab('pageId')`
- 右侧穿梭按钮使用 `shuttleNavigate('pageId')`
- 关键操作调用 `addLog('操作说明')`
- 用户反馈使用 `showToast('提示内容')`
- 新页面要同步更新 `pageTitles`
- 底部 Tab 页面要同步更新 `tabPages`
- 右侧控制台新增状态后，要同步更新 `simState` 和 `updateSimState()`

## 输出文件预期

AI 最终应生成类似结构：

```text
prototype/
├── index.html
├── style.css
└── script.js
```

打开方式：

```text
双击 prototype/index.html
```

或在浏览器中打开该文件即可。

## 示例：智慧物业原型

本项目内置了一个智慧物业示例：

```text
skills/wechat-prototype-creator/examples/property-system/
```

这个示例展示了如何把模板扩展为实际业务系统，包括：

- 社区首页
- 微信授权登录
- 在线报修
- 物业缴费
- 社区公告
- 我的页面
- 角色/状态控制台
- 页面穿梭和运行日志

你可以要求 AI 参考这个示例的实现风格：

```text
请参考 skills/wechat-prototype-creator/examples/property-system 的实现方式，生成一个校园后勤服务微信小程序原型。
```

## 常见问题

### 1. 样式没有生效

检查生成后的 `index.html` 是否引用：

```html
<link rel="stylesheet" href="style.css">
```

而不是仍然引用 `boilerplate.css`。

### 2. 交互没有生效

检查生成后的 `index.html` 是否引用：

```html
<script src="script.js"></script>
```

而不是仍然引用 `boilerplate.js`。

### 3. 点击跳转提示页面不存在

检查 HTML 页面 ID 和 JS 调用是否一致：

```html
<div class="page" id="page-repair"></div>
```

```js
navigateTo('repair');
shuttleNavigate('repair');
```

### 4. 右侧穿梭按钮或 Tab 高亮异常

检查以下配置是否同步：

- `.nav-grid` 中的按钮
- `.tab-bar` 中的按钮
- `pageTitles`
- `tabPages`
- 实际页面容器 `id="page-xxx"`

## 一句话总结

这个仓库的核心价值是把 `skills/wechat-prototype-creator` 作为一套可复用的 AI 原型生成规范，让 Claude Code、Codex 和其他 AI 编程工具都能基于同一套模板，稳定生成高保真微信小程序演示原型。
