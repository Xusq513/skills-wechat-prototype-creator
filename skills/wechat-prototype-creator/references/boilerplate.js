/* ==========================================================================
   ===== WECHAT PROTOTYPE SIMULATOR INTERACTIONS & ROUTING JS BOILERPLATE ===
   ========================================================================== */

// ===== 1. SIMULATOR GLOBAL STATE (模拟器全局状态) =====
const simState = {
  isLoggedIn: false,        // 微信登录状态
  activeSkin: 'default',    // 换肤肤质：default(经典绿), blue(科技蓝), gold(赤金红), eye(护眼绿)
  currentUserRole: 'user',  // 当前模拟角色
  
  // 这里可以定义与你业务相关的全局模拟数据
  // E.g., reports: [], listItems: []
};

// ===== 2. PAGE MAP FOR LOGGING & NAVIGATION (页面ID与中文标题映射表) =====
const pageTitles = {
  'home': '小程序首页 (P01)',
  'login': '微信登录授权页 (P02)',
  'my': '我的个人中心页 (P03)',
  
  // 可以在下面追加你定制的业务页面，例如：
  // 'list': '业务工单列表页 (P04)',
  // 'form': '报修申请表单页 (P05)'
};

// ===== 3. WECHAT SIMULATION ROUTER (小程序单页路由系统) =====
const pageHistory = ['home'];
let currentPage = 'home';
let currentTab = 'home';

// 底部 Tabbar 页与页面 Page ID 映射关系
const tabPages = {
  'home': 'home',
  // 'list': 'list', // 如果有列表 Tab
  'my': 'my'
};

/**
 * 正常业务跳转页面 (带拦截检查与返回栈维护)
 * @param {string} pageId 页面对应的 div 的 id 后缀 (E.g., 'home')
 */
function navigateTo(pageId) {
  // 3.1 权限拦截模拟 (例如: 未登录拦截)
  if (!simState.isLoggedIn && pageId !== 'home' && pageId !== 'login') {
    addLog(`[System] 拦截对页面 [${pageTitles[pageId] || pageId}] 的越权访问，用户当前未登录，自动跳转至登录页`);
    pageId = 'login';
  }

  if (pageId === currentPage) return;

  // 3.2 切换页面 DOM 状态
  const targetPage = document.getElementById('page-' + pageId);
  if (!targetPage) {
    addLog(`[Error] 页面 page-${pageId} 不存在，无法完成跳转`);
    return;
  }

  // 隐藏旧页面，显示新页面
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  targetPage.classList.add('active');
  
  // 触发 CSS 的平滑滑入特效 (Reflow to reset CSS Animation)
  targetPage.classList.remove('slide-in');
  void targetPage.offsetWidth; 
  targetPage.classList.add('slide-in');

  // 3.3 压栈并记录历史
  currentPage = pageId;
  pageHistory.push(pageId);

  // 3.4 动态渲染顶部 NavBar 样式与返回键
  updateNavBar(pageId);

  // 3.5 如果是 Tab 页面，同步高亮底部 Tabbar 项
  for (const [tabId, mappedPageId] of Object.entries(tabPages)) {
    if (mappedPageId === pageId) {
      document.querySelectorAll('.tab-item').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
      currentTab = tabId;
      break;
    }
  }

  addLog(`[Router] 页面跳转 -> ${pageTitles[pageId] || pageId}`);
}

/**
 * 微信物理后退 (出栈)
 */
function goBack() {
  if (pageHistory.length <= 1) {
    addLog(`[Router] 返回栈已空，无法回退`);
    return;
  }

  // 弹出当前页面
  pageHistory.pop();
  // 取得上一个页面 ID
  const prevPageId = pageHistory[pageHistory.length - 1];

  const targetPage = document.getElementById('page-' + prevPageId);
  if (targetPage) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    targetPage.classList.add('active');
    
    // 反向路由不触发 slide-in，直接切换
    currentPage = prevPageId;
    updateNavBar(prevPageId);

    // 同步更新 Tabbar 高亮
    for (const [tabId, mappedPageId] of Object.entries(tabPages)) {
      if (mappedPageId === prevPageId) {
        document.querySelectorAll('.tab-item').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
        currentTab = tabId;
        break;
      }
    }
    addLog(`[Router] 页面回退 -> ${pageTitles[prevPageId] || prevPageId}`);
  }
}

/**
 * 底部 Tab bar 切换
 * @param {string} tabId 标签唯一标识 (E.g. 'home', 'my')
 */
function switchTab(tabId) {
  const targetPageId = tabPages[tabId];
  if (!targetPageId) return;

  // 微信规范下 Tab 切换清除历史栈，仅留自身为栈底
  pageHistory.length = 0;
  
  // 执行跳转
  navigateTo(targetPageId);
}

/**
 * 更新顶部导航栏 (控制返回箭头 & 页面标题)
 */
function updateNavBar(pageId) {
  const navTitle = document.getElementById('navTitle');
  const navBackBtn = document.getElementById('navBack');

  if (navTitle) {
    // 截取掉 P01 等状态码，仅在小程序NavBar中展示标题文字
    const rawTitle = pageTitles[pageId] || pageId;
    navTitle.innerText = rawTitle.split(' ')[0] || rawTitle;
  }

  if (navBackBtn) {
    // 如果返回栈中只有 1 个页面（即首页/栈底），则不显示微信顶部返回箭头
    if (pageHistory.length <= 1) {
      navBackBtn.style.visibility = 'hidden';
    } else {
      navBackBtn.style.visibility = 'visible';
    }
  }
}

// ===== 4. CONTROL PANEL ACTIONS (右侧开发控制台逻辑) =====

/**
 * 同步右侧控制器选项到 simState 变量并重新渲染原型
 */
function updateSimState() {
  const loginSelect = document.getElementById('stateLogin');
  const skinSelect = document.getElementById('stateSkin');
  const roleSelect = document.getElementById('stateRole');

  if (loginSelect) {
    const isLogin = loginSelect.value === 'true';
    if (simState.isLoggedIn !== isLogin) {
      simState.isLoggedIn = isLogin;
      addLog(`[State Change] 微信登录状态切换为: ${isLogin ? '已登录' : '未登录'}`);
      
      // 如果切换成未登录，并且当前正在敏感页面，强行退回首页
      if (!isLogin && currentPage !== 'home' && currentPage !== 'login') {
        navigateTo('home');
      }
    }
  }

  if (skinSelect) {
    const nextSkin = skinSelect.value;
    if (simState.activeSkin !== nextSkin) {
      const appContainer = document.getElementById('app');
      if (appContainer) {
        // 清除旧皮肤类名，加上新皮肤类名
        appContainer.className = 'app skin-' + nextSkin;
        simState.activeSkin = nextSkin;
        addLog(`[State Change] 原型主题皮肤切换为: [${nextSkin.toUpperCase()}]`);
      }
    }
  }

  if (roleSelect) {
    const nextRole = roleSelect.value;
    if (simState.currentUserRole !== nextRole) {
      simState.currentUserRole = nextRole;
      addLog(`[State Change] 模拟当前角色更改为: [${nextRole.toUpperCase()}]`);
      // 这里可以触发页面数据刷新渲染 (E.g. renderList())
    }
  }
}

/**
 * 任意门快捷穿梭 (开发调试用，绕过业务与登录权限限制)
 */
function shuttleNavigate(pageId) {
  const targetPage = document.getElementById('page-' + pageId);
  if (!targetPage) return;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  targetPage.classList.add('active');

  currentPage = pageId;
  pageHistory.push(pageId);
  updateNavBar(pageId);

  // 控制台高亮按钮
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === 'btn_' + pageId);
  });

  addLog(`[Shuttle] 开启任意门穿梭直达 -> [${pageTitles[pageId] || pageId}]`);
}

/**
 * 向控制台实时输出系统事件日志
 * @param {string} message 日志文本内容
 */
function addLog(message) {
  const logsContainer = document.getElementById('consoleLogs');
  if (!logsContainer) return;

  const timeStr = new Date().toLocaleTimeString();
  logsContainer.innerHTML += `<div class="log-line">[${timeStr}] ${message}</div>`;
  // 滚动条保持沉底
  logsContainer.scrollTop = logsContainer.scrollHeight;
}

// ===== 5. NATIVE WECHAT COMPONENT SIMULATION (微信原生控件模拟) =====

/**
 * 浮动 Toast 微信黑色提示框
 */
function showToast(message, duration = 2000) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.innerText = message;
  toast.style.display = 'block';

  // 打印到开发日志中
  addLog(`[Toast] 弹出提示: "${message}"`);

  if (window.toastTimer) clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, duration);
}

/**
 * 微信一键授权登录模拟
 */
function doLogin() {
  addLog('[User Action] 点击微信一键登录');
  
  // 模拟微信授权加载延迟
  showToast('微信登录授权中...');
  setTimeout(() => {
    simState.isLoggedIn = true;
    
    // 更新控制台选择器高亮状态
    const loginSelect = document.getElementById('stateLogin');
    if (loginSelect) loginSelect.value = 'true';

    showToast('登录成功');
    addLog('[System] 微信快捷授权完成，用户写入: wechat_test_user');
    
    // 登录完成后重定向到个人中心或上一页
    navigateTo('home');
  }, 800);
}

/**
 * 弹出式抽屉底栏显示/隐藏
 */
function toggleDrawer(active) {
  const drawer = document.getElementById('bottomDrawer');
  const overlay = document.getElementById('modalOverlay');
  
  if (drawer && overlay) {
    if (active) {
      overlay.classList.add('active');
      drawer.classList.add('active');
      addLog('[UI Control] 弹出底部详情抽屉 Drawer');
    } else {
      drawer.classList.remove('active');
      overlay.classList.remove('active');
      addLog('[UI Control] 收起底部详情抽屉 Drawer');
    }
  }
}

// ===== 6. SIMULATOR INITIALIZATION ON LOAD (开箱初始化) =====
window.addEventListener('DOMContentLoaded', () => {
  // 设置模拟器标题时钟每分钟更新
  setInterval(() => {
    const timeEl = document.getElementById('statusTime');
    if (timeEl) {
      const now = new Date();
      timeEl.innerText = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    }
  }, 30000);
  
  // 初始化首页标题栏
  updateNavBar('home');
});
