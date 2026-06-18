/* ==========================================================================
   ===== PROPERTY MANAGEMENT PROTOTYPE SIMULATOR INTERACTIONS & ROUTING =====
   ========================================================================== */

// ===== 1. SIMULATOR GLOBAL STATE (模拟器全局状态) =====
const simState = {
  isLoggedIn: true,           // 默认已登录
  activeSkin: 'default',      // 经典绿
  currentUserRole: 'owner',   // 当前模拟角色: owner(业主), admin(客服人员)
  
  // 物业缴费状态
  waterBillPaid: false,
  propertyBillPaid: false,

  // 报修数据列表
  repairList: [
    {
      id: 'REP_001',
      room: '8号楼-2-1203',
      desc: '客厅天花板出现轻微渗水现象，需排查楼上管道',
      level: '一般',
      status: 'processing', // pending: 待受理, processing: 处理中, done: 已解决
      date: '2026-06-17'
    },
    {
      id: 'REP_002',
      room: '8号楼-2-1203',
      desc: '厨房洗手盆下水管堵塞',
      level: '紧急',
      status: 'done',
      date: '2026-06-16'
    }
  ]
};

// ===== 2. PAGE MAP FOR LOGGING & NAVIGATION (页面ID与中文标题映射表) =====
const pageTitles = {
  'home': '社区服务首页 (P01)',
  'login': '微信登录授权页 (P02)',
  'repair': '一键报修表单 (P03)',
  'repairs': '报修工单列表 (P04)',
  'payment': '物业在线缴费 (P05)',
  'my': '我的业主中心 (P06)',
};

// ===== 3. WECHAT SIMULATION ROUTER (小程序单页路由系统) =====
const pageHistory = ['home'];
let currentPage = 'home';
let currentTab = 'home';

// 底部 Tabbar 页与页面 Page ID 映射关系
const tabPages = {
  'home': 'home',
  'repairs': 'repairs',
  'my': 'my'
};

/**
 * 正常业务跳转页面
 */
function navigateTo(pageId) {
  // 权限拦截模拟 (例如: 未登录拦截)
  if (!simState.isLoggedIn && pageId !== 'home' && pageId !== 'login') {
    addLog(`[System] 拦截对页面 [${pageTitles[pageId] || pageId}] 的访问，用户当前未登录，自动跳转至登录页`);
    pageId = 'login';
  }

  if (pageId === currentPage) return;

  const targetPage = document.getElementById('page-' + pageId);
  if (!targetPage) {
    addLog(`[Error] 页面 page-${pageId} 不存在，无法完成跳转`);
    return;
  }

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  targetPage.classList.add('active');
  
  targetPage.classList.remove('slide-in');
  void targetPage.offsetWidth; 
  targetPage.classList.add('slide-in');

  currentPage = pageId;
  pageHistory.push(pageId);

  // 动态渲染顶部 NavBar 样式与返回键
  updateNavBar(pageId);

  // 如果是 Tab 页面，同步高亮底部 Tabbar 项
  for (const [tabId, mappedPageId] of Object.entries(tabPages)) {
    if (mappedPageId === pageId) {
      document.querySelectorAll('.tab-item').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
      currentTab = tabId;
      break;
    }
  }

  // 渲染页面特定数据
  if (pageId === 'repairs') {
    renderRepairList();
  } else if (pageId === 'payment') {
    renderBillList();
  }

  addLog(`[Router] 页面跳转 -> ${pageTitles[pageId] || pageId}`);
}

/**
 * 微信物理后退
 */
function goBack() {
  if (pageHistory.length <= 1) {
    addLog(`[Router] 返回栈已空，无法回退`);
    return;
  }

  pageHistory.pop();
  const prevPageId = pageHistory[pageHistory.length - 1];

  const targetPage = document.getElementById('page-' + prevPageId);
  if (targetPage) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    targetPage.classList.add('active');
    
    currentPage = prevPageId;
    updateNavBar(prevPageId);

    for (const [tabId, mappedPageId] of Object.entries(tabPages)) {
      if (mappedPageId === prevPageId) {
        document.querySelectorAll('.tab-item').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
        currentTab = tabId;
        break;
      }
    }
    
    if (prevPageId === 'repairs') renderRepairList();
    addLog(`[Router] 页面回退 -> ${pageTitles[prevPageId] || prevPageId}`);
  }
}

/**
 * 底部 Tab bar 切换
 */
function switchTab(tabId) {
  const targetPageId = tabPages[tabId];
  if (!targetPageId) return;

  pageHistory.length = 0;
  navigateTo(targetPageId);
}

/**
 * 更新顶部导航栏
 */
function updateNavBar(pageId) {
  const navTitle = document.getElementById('navTitle');
  const navBackBtn = document.getElementById('navBack');

  if (navTitle) {
    const rawTitle = pageTitles[pageId] || pageId;
    navTitle.innerText = rawTitle.split(' ')[0] || rawTitle;
  }

  if (navBackBtn) {
    if (pageHistory.length <= 1) {
      navBackBtn.style.visibility = 'hidden';
    } else {
      navBackBtn.style.visibility = 'visible';
    }
  }
}

// ===== 4. PROPERTY SYSTEM BUSINESS ACTIONS (物业业务交互逻辑) =====

/**
 * 物业报修提交
 */
function submitRepair() {
  const room = document.getElementById('repairRoom').value.trim();
  const desc = document.getElementById('repairDesc').value.trim();
  const levelElement = document.querySelector('#repairLevel .chip.selected');
  const level = levelElement ? levelElement.innerText : '一般';

  if (!room || !desc) {
    showToast('请输入房号和描述！');
    addLog('[User Action] 提交报修失败：房号或内容未填');
    return;
  }

  addLog(`[User Action] 业主发起在线报修，楼宇: ${room}, 级别: ${level}`);
  showToast('报修提交中...');

  // 模拟网络请求延迟
  setTimeout(() => {
    const newRepair = {
      id: 'REP_' + Math.floor(Math.random() * 900 + 100),
      room: room,
      desc: desc,
      level: level,
      status: 'pending',
      date: new Date().toISOString().split('T')[0]
    };

    simState.repairList.unshift(newRepair);
    showToast('提交成功！');
    addLog(`[System] 新报修单已录入，系统工单号: ${newRepair.id}`);
    
    // 清空表单
    document.getElementById('repairDesc').value = '';
    
    // 自动重定向至列表页
    navigateTo('repairs');
  }, 1000);
}

/**
 * 渲染工单列表
 */
function renderRepairList() {
  const container = document.getElementById('repairListWrap');
  if (!container) return;

  container.innerHTML = '';
  
  // 过滤展示角色相关的列表 (物业客服看全部，业主仅看自己)
  const isOwner = simState.currentUserRole === 'owner';
  const displayedList = isOwner 
    ? simState.repairList.filter(r => r.room.includes('1203')) 
    : simState.repairList;

  if (displayedList.length === 0) {
    container.innerHTML = '<div class="text-muted text-center" style="padding: 30px 0;">暂无报修记录</div>';
    return;
  }

  displayedList.forEach(item => {
    let statusBadge = '';
    let borderLeftColor = '';
    if (item.status === 'pending') {
      statusBadge = '<span class="tag tag-orange">待受理</span>';
      borderLeftColor = '3px solid #f39c12';
    } else if (item.status === 'processing') {
      statusBadge = '<span class="tag tag-blue">处理中</span>';
      borderLeftColor = '3px solid #3b82f6';
    } else {
      statusBadge = '<span class="tag tag-green">已解决</span>';
      borderLeftColor = '3px solid #07C160';
    }

    const cardHtml = `
      <div class="card" style="margin: 0 0 12px 0; border-left: ${borderLeftColor}; padding: 14px 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="font-size: 15px; color: var(--app-text);">${item.room}</strong>
          ${statusBadge}
        </div>
        <p style="font-size: 13px; color: var(--app-text-muted); margin-top: 8px; line-height: 1.5;">${item.desc}</p>
        <div class="divider" style="margin: 10px 0 6px 0;"></div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--app-text-muted);">
          <span>工单级别: <span style="color: ${item.level === '紧急' ? '#e74c3c' : 'inherit'}">${item.level}</span></span>
          <span>提交日期: ${item.date}</span>
        </div>
        ${!isOwner && item.status !== 'done' ? `
          <div style="display: flex; gap: 8px; margin-top: 10px; justify-content: flex-end;">
            <button class="btn-primary" style="width: auto; height: 26px; line-height: 26px; font-size: 11px; padding: 0 10px; border-radius: 4px;" onclick="updateRepairStatus('${item.id}', 'processing')">接单受理</button>
            <button class="btn-secondary" style="width: auto; height: 26px; line-height: 26px; font-size: 11px; padding: 0 10px; border-radius: 4px;" onclick="updateRepairStatus('${item.id}', 'done')">解决结案</button>
          </div>
        ` : ''}
      </div>
    `;
    container.innerHTML += cardHtml;
  });
}

/**
 * 模拟管理人员更新报修单状态
 */
function updateRepairStatus(repairId, nextStatus) {
  const item = simState.repairList.find(r => r.id === repairId);
  if (item) {
    item.status = nextStatus;
    showToast(nextStatus === 'processing' ? '工单受理成功' : '工单结案成功');
    addLog(`[System/Staff] 管理人员更新工单 [${repairId}] 状态 -> [${nextStatus.toUpperCase()}]`);
    renderRepairList();
  }
}

/**
 * 渲染在线缴费列表
 */
function renderBillList() {
  const container = document.getElementById('billListWrap');
  if (!container) return;

  container.innerHTML = `
    <div class="confirm-item">
      <span class="label">水费缴纳 (2026年6月)</span>
      <span class="value" id="waterBillVal">${simState.waterBillPaid ? '<span class="tag tag-green">已缴清</span>' : '<button class="btn-primary" style="width:auto;height:28px;line-height:28px;font-size:12px;padding:0 12px;border-radius:14px;" onclick="payBill(\'water\')">缴费 ¥48.50</button>'}</span>
    </div>
    <div class="confirm-item">
      <span class="label">物业管理费 (2026年Q2)</span>
      <span class="value" id="propertyBillVal">${simState.propertyBillPaid ? '<span class="tag tag-green">已缴清</span>' : '<button class="btn-primary" style="width:auto;height:28px;line-height:28px;font-size:12px;padding:0 12px;border-radius:14px;" onclick="payBill(\'property\')">缴费 ¥360.00</button>'}</span>
    </div>
  `;
}

/**
 * 模拟在线缴费
 */
function payBill(billType) {
  addLog(`[User Action] 业主发起在线支付，账单类型: ${billType}`);
  showToast('唤起微信支付...');
  
  setTimeout(() => {
    if (billType === 'water') {
      simState.waterBillPaid = true;
      addLog('[System] 微信水费账单支付成功，流水号: WX_PAY_385923');
    } else {
      simState.propertyBillPaid = true;
      addLog('[System] 微信物业账单支付成功，流水号: WX_PAY_385989');
    }
    showToast('支付成功！');
    renderBillList();
  }, 1000);
}

// ===== 5. CONTROL PANEL ACTIONS (右侧开发控制台逻辑) =====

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
      
      // 更新个人中心的用户名展示
      const nameEl = document.getElementById('myUsername');
      const descEl = document.getElementById('myUserdesc');
      if (nameEl && descEl) {
        if (nextRole === 'owner') {
          nameEl.innerText = '业主-张先生';
          descEl.innerText = '8号楼-2单元-1203室';
        } else {
          nameEl.innerText = '客服主任-小李';
          descEl.innerText = '社区物业服务中心中心';
        }
      }
      
      // 重新渲染工单列表
      if (currentPage === 'repairs') renderRepairList();
    }
  }
}

/**
 * 任意门快捷穿梭
 */
function shuttleNavigate(pageId) {
  const targetPage = document.getElementById('page-' + pageId);
  if (!targetPage) return;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  targetPage.classList.add('active');

  currentPage = pageId;
  pageHistory.push(pageId);
  updateNavBar(pageId);

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === 'btn_' + pageId);
  });

  if (pageId === 'repairs') renderRepairList();
  if (pageId === 'payment') renderBillList();

  addLog(`[Shuttle] 开启任意门穿梭直达 -> [${pageTitles[pageId] || pageId}]`);
}

/**
 * 向控制台实时输出系统事件日志
 */
function addLog(message) {
  const logsContainer = document.getElementById('consoleLogs');
  if (!logsContainer) return;

  const timeStr = new Date().toLocaleTimeString();
  logsContainer.innerHTML += `<div class="log-line">[${timeStr}] ${message}</div>`;
  logsContainer.scrollTop = logsContainer.scrollHeight;
}

// ===== 6. NATIVE WECHAT COMPONENT SIMULATION =====

function showToast(message, duration = 2000) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.innerText = message;
  toast.style.display = 'block';
  addLog(`[Toast] 弹出提示: "${message}"`);

  if (window.toastTimer) clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, duration);
}

function doLogin() {
  addLog('[User Action] 点击微信一键登录');
  showToast('微信授权中...');
  
  setTimeout(() => {
    simState.isLoggedIn = true;
    const loginSelect = document.getElementById('stateLogin');
    if (loginSelect) loginSelect.value = 'true';

    showToast('登录成功');
    addLog('[System] 微信快捷授权完成，用户写入: owner_zhang');
    navigateTo('home');
  }, 800);
}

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

// ===== 7. SIMULATOR INITIALIZATION ON LOAD =====
window.addEventListener('DOMContentLoaded', () => {
  setInterval(() => {
    const timeEl = document.getElementById('statusTime');
    if (timeEl) {
      const now = new Date();
      timeEl.innerText = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    }
  }, 30000);
  
  updateNavBar('home');
});
