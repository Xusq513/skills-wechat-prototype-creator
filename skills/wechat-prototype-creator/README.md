# wechat-prototype-creator 使用说明

`wechat-prototype-creator` 是一个用于生成 **微信小程序高保真前端原型模拟器** 的 Claude Skill。它适合把物业系统、OA 系统、商城、预约、工单、报修、审批等业务需求，快速做成一个可双击预览的网页原型：左侧是微信小程序手机界面，右侧是演示控制台、页面穿梭入口和交互日志。

## 适用场景

当你需要让 Claude 生成以下内容时，可以使用这个 Skill：

- 微信小程序风格的高保真 HTML 原型
- 移动端业务系统交互演示页
- 带手机壳、状态栏、导航栏、底部 TabBar 的小程序模拟器
- 带右侧控制台的演示系统，可切换登录状态、角色、主题等
- 可用于方案汇报、产品评审、客户演示的前端原型

示例需求：

```text
帮我做一个智慧物业微信小程序原型，包含首页、报修、缴费、公告、我的页面，并且右侧可以切换业主/物业管家角色。
```

```text
用微信小程序风格做一个会议室预约系统的高保真原型，要求有预约列表、预约表单、审批状态和演示日志。
```

## 目录结构

当前 Skill 目录结构如下：

```text
skills/wechat-prototype-creator/
├── SKILL.md                         # Skill 主说明，定义触发场景和生成流程
├── README.md                        # 本使用说明
├── references/
│   ├── boilerplate.html             # 原型 HTML 基础模板
│   ├── boilerplate.css              # 手机壳、微信组件、主题皮肤等通用样式
│   └── boilerplate.js               # 路由、状态、日志、Toast、抽屉等通用交互逻辑
└── examples/
    └── property-system/
        ├── index.html               # 智慧物业示例原型
        ├── style.css
        └── script.js
```

## 快速使用

在 Claude Code 中，直接描述你要生成的小程序原型即可。只要需求属于微信小程序/移动端高保真原型，Claude 会根据 `SKILL.md` 调用该 Skill 的模板与流程。

推荐提示词格式：

```text
请使用 wechat-prototype-creator skill，帮我生成一个【业务名称】微信小程序高保真原型。

业务背景：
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
- 可切换登录状态
- 可切换用户角色
- 可切换业务状态
- 保留页面穿梭按钮和交互日志

输出到：prototype/ 目录，包含 index.html、style.css、script.js。
```

如果你还没有完整页面规划，也可以先让 Claude 帮你规划：

```text
我想做一个校园报修微信小程序原型，请先帮我规划页面、角色、状态控制项，然后基于这个 skill 生成原型。
```

## 生成结果

通常会输出一个静态网页目录，例如：

```text
prototype/
├── index.html
├── style.css
└── script.js
```

直接用浏览器打开 `index.html` 即可预览。该网页一般包含：

1. **左侧手机预览区**
   - iPhone 风格手机壳
   - 微信状态栏
   - 微信导航栏
   - 右上角胶囊按钮
   - 小程序页面容器
   - 底部 TabBar
   - Toast、底部抽屉等微信风格交互

2. **右侧控制面板区**
   - 全局状态控制，例如登录状态、主题皮肤、角色身份
   - 页面快捷穿梭按钮，用于跳过流程直达某个页面
   - 实时交互日志，用于演示用户操作、状态变化、路由跳转

## 核心生成流程

这个 Skill 的工作流分为 5 步。

### 1. 业务与页面规划

先明确：

- 目标用户和角色，例如业主、物业管家、管理员、访客
- 页面路由，例如 `home`、`login`、`repair`、`payment`、`notice`、`my`
- 右侧控制台需要模拟的状态，例如登录状态、用户角色、订单状态、审核状态、会员等级

页面 ID 会对应到 HTML 中的：

```html
<div class="page" id="page-home"></div>
<div class="page" id="page-repair"></div>
<div class="page" id="page-my"></div>
```

### 2. 初始化模板

从 `references/` 中复制模板文件：

| 模板文件 | 生成文件 | 用途 |
| --- | --- | --- |
| `references/boilerplate.html` | `index.html` | 页面结构、手机壳、控制台布局 |
| `references/boilerplate.css` | `style.css` | 通用样式、微信组件、主题皮肤 |
| `references/boilerplate.js` | `script.js` | 单页路由、状态控制、日志、Toast |

注意：`boilerplate.html` 默认引用的是 `boilerplate.css` 和 `boilerplate.js`。复制为新项目后，需要把引用改成：

```html
<link rel="stylesheet" href="style.css">
<script src="script.js"></script>
```

### 3. 定制 HTML 页面

在 `#pageContainer` 中添加业务页面：

```html
<div class="page active" id="page-home">
  <!-- 首页内容 -->
</div>

<div class="page" id="page-detail">
  <!-- 详情页内容 -->
</div>
```

如果需要底部导航，修改 `.tab-bar`：

```html
<button class="tab-item active" data-tab="home" onclick="switchTab('home')">
  <span class="tab-icon">🏠</span>
  <span>首页</span>
</button>
```

右侧页面穿梭按钮放在 `.nav-grid` 中：

```html
<button class="nav-btn" id="btn_detail" onclick="shuttleNavigate('detail')">
  <span class="page-id">P04</span>
  <strong>详情页面</strong>
</button>
```

### 4. 使用内置微信风格组件

模板已经内置了一批常用样式类，生成页面时优先复用它们，保持视觉统一。

| 类名 | 用途 |
| --- | --- |
| `.card` | 卡片容器 |
| `.card-title` | 卡片标题 |
| `.btn-primary` | 主按钮 |
| `.btn-secondary` | 次按钮 |
| `.form-group` | 表单项容器 |
| `.form-label` | 表单标签 |
| `.form-input` | 输入框 |
| `.form-select` | 下拉选择框 |
| `.chip-group` | 胶囊选项组 |
| `.chip` / `.chip.selected` | 胶囊选项及选中态 |
| `.confirm-item` | 信息确认条目 |
| `.list-group` | 列表组 |
| `.list-item` | 列表项 |

常用交互函数：

```js
showToast('提交成功');
navigateTo('detail');
switchTab('my');
shuttleNavigate('repair');
addLog('[User Action] 用户点击了一键报修');
```

### 5. 编写交互和状态逻辑

在 `script.js` 中通常需要修改以下位置：

```js
const simState = {
  isLoggedIn: false,
  activeSkin: 'default',
  currentUserRole: 'user',
  // 在这里添加业务状态
};
```

```js
const pageTitles = {
  home: '社区首页 (P01)',
  login: '微信登录授权页 (P02)',
  repair: '一键报修页 (P03)',
  my: '我的页面 (P04)',
};
```

```js
const tabPages = {
  home: 'home',
  my: 'my',
};
```

如果右侧控制台新增了表单项，需要在 `updateSimState()` 中读取并同步到 `simState`。

## 主题皮肤

模板支持 4 种内置皮肤，通过修改 `#app` 的 class 或右侧控制台切换：

| class | 风格 | 适合场景 |
| --- | --- | --- |
| `skin-default` | 微信经典绿 | 服务类、生活类、通用小程序 |
| `skin-blue` | 科技蓝/深色太空风 | AI、大数据、智能硬件、SaaS |
| `skin-gold` | 赤金红/国风 | 文旅、教育、高端服务、活动系统 |
| `skin-eye` | 护眼墨绿 | 阅读、工具、健康、办公类应用 |

HTML 示例：

```html
<div class="app skin-default" id="app">
```

JS 切换示例：

```js
appContainer.className = 'app skin-blue';
```

## 参考示例

`examples/property-system/` 中提供了一个智慧物业社区小程序示例，适合用来参考：

- 首页服务宫格
- 微信授权登录页
- 报修与缴费业务
- 社区公告
- 我的页面
- 右侧角色/状态控制台
- 页面穿梭与运行日志

你可以让 Claude 先阅读这个示例，再生成类似风格的新系统：

```text
请参考 skills/wechat-prototype-creator/examples/property-system 的实现风格，帮我生成一个校园后勤报修小程序原型。
```

## 推荐产出质量要求

为了让原型更适合演示，建议每次生成时都要求：

- 页面不少于 4-6 个，覆盖核心业务闭环
- 每个关键按钮都有点击反馈，如 Toast、页面跳转、日志输出
- 每个业务流程有开始、处理中、完成或失败状态
- 右侧控制台可以快速切换主要状态
- 页面穿梭按钮覆盖所有业务页面
- `pageTitles`、`tabPages`、`.tab-bar`、`.nav-grid` 保持一致
- 视觉风格统一，优先复用模板组件类

## 常见问题

### 1. 打开页面后样式或脚本没有生效？

检查 `index.html` 中引用路径是否已经改成：

```html
<link rel="stylesheet" href="style.css">
<script src="script.js"></script>
```

### 2. 点击按钮提示页面不存在？

检查页面 ID 是否一致。例如：

```html
<div class="page" id="page-repair"></div>
```

对应 JS/HTML 调用应为：

```js
navigateTo('repair')
shuttleNavigate('repair')
```

### 3. 顶部标题或日志显示不正确？

检查 `script.js` 中的 `pageTitles` 是否包含该页面：

```js
const pageTitles = {
  repair: '一键报修页 (P03)',
};
```

### 4. 底部 Tab 高亮不正确？

检查三处是否一致：

1. HTML 中的 `.tab-item` 的 `data-tab`
2. `onclick="switchTab('xxx')"`
3. `script.js` 中的 `tabPages`

### 5. 未登录时无法进入业务页？

这是模板中的默认权限拦截逻辑。可以通过右侧控制台把登录状态切为“已登录”，或根据业务需要修改 `navigateTo()` 中的拦截规则。

## 一句话用法

```text
请用 skills/wechat-prototype-creator 这个 skill，基于 references 模板，在 prototype/ 下生成一个可直接打开的微信小程序高保真原型，包含完整页面、右侧控制台、页面穿梭和交互日志。
```
