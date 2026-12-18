/**
 * FarmWaste AI - Main Frontend Application Orchestrator
 */
const App = {
  init() {
    Store.subscribe(() => this.render());
    this.render();
    this.fetchNotifications();
    // Poll notifications every 30s
    setInterval(() => this.fetchNotifications(), 30000);

    // Global listener to close language panel when clicking outside
    document.addEventListener("click", (e) => {
      const wrapper = document.getElementById("language-dropdown-wrapper");
      if (wrapper && !wrapper.contains(e.target)) {
        this.closeLanguagePanel();
      }
    });
  },

  async fetchNotifications() {
    if (Store.user) {
      try {
        const res = await API.getNotifications();
        if (res.success) {
          Store.setNotifications(res.notifications, res.unread_count);
          this.updateNotificationBadge();
        }
      } catch (e) {
        // Silent failure in background
      }
    }
  },

  updateNotificationBadge() {
    const badge = document.getElementById("nav-notif-badge");
    const count = Store.unreadCount;
    if (badge) {
      if (count > 0) {
        badge.innerText = count;
        badge.classList.remove("d-none");
      } else {
        badge.classList.add("d-none");
      }
    }
  },

  render() {
    const appEl = document.getElementById("app");
    if (!appEl) return;

    const user = Store.user;
    const view = Store.activeView;
    const isAuthView = view === "landing" || view === "login" || view === "register";

    const currentLang = window.I18N ? I18N.currentLang : (Store.lang || "en");
    const currentLangObj = (window.I18N && I18N.languages.find(l => l.code === currentLang)) || { code: "en", name: "English", native: "English", flag: "🌐" };
    const langList = (window.I18N && I18N.languages) ? I18N.languages : [];
    const currentCode = currentLangObj.code;

    appEl.innerHTML = `
      <!-- Top Demo Helper Banner -->
      <div class="demo-banner">
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-1">
          <div class="d-flex align-items-center gap-2">
            <i class="fa-solid fa-flask-vial"></i>
            <span><b>Live Demo Mode:</b> ${t('app_name')} - ${t('tagline')}</span>
          </div>
          <div class="d-flex gap-2 align-items-center flex-wrap">
            <button class="demo-pill-btn" onclick="App.quickDemoLogin('farmer@example.com', 'farmer123')">
              <i class="fa-solid fa-wheat-awn me-1"></i> ${t('demo_farmer')}
            </button>
            <button class="demo-pill-btn" onclick="App.quickDemoLogin('buyer@example.com', 'buyer123')">
              <i class="fa-solid fa-industry me-1"></i> ${t('demo_buyer')}
            </button>
            <button class="demo-pill-btn" onclick="App.quickDemoLogin('admin@example.com', 'admin123')">
              <i class="fa-solid fa-shield me-1"></i> ${t('demo_admin')}
            </button>
            ${user ? `
              <button class="demo-pill-btn bg-danger text-white border-0" onclick="App.logout()">
                <i class="fa-solid fa-power-off me-1"></i> ${t('nav_logout')}
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 8-Language Direct 1-Click Buttons -->
        <div class="d-flex align-items-center gap-1 flex-wrap mt-2 pt-2 border-top border-white border-opacity-25 w-100">
          <span class="small fw-bold text-white me-2" style="font-size: 11.5px;">
            <i class="fa-solid fa-language me-1"></i> Language / மொழி (8):
          </span>
          ${langList.map(l => `
            <button type="button" class="lang-pill-btn ${l.code === currentCode ? 'active' : ''}" onclick="App.changeLanguage('${l.code}')">
              ${l.flag} ${l.native}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Navigation Bar -->
      ${this.renderNavbar(user, isAuthView, currentLangObj)}

      <!-- Main Body: Split Sidebar vs Full Landing -->
      ${user && !isAuthView ? `
        <div class="dashboard-wrapper">
          <!-- Sidebar for Logged-In Users -->
          ${this.renderSidebar(user, view)}
          
          <!-- Main Content Area -->
          <main class="main-content">
            ${this.renderCurrentView(view)}
          </main>
        </div>
      ` : `
        <main class="flex-grow-1">
          ${this.renderCurrentView(view)}
        </main>
      `}

      <!-- Footer -->
      <footer class="bg-white border-top py-4 mt-auto">
        <div class="container text-center">
          <div class="d-flex justify-content-center align-items-center gap-2 mb-2">
            <div class="brand-logo-badge" style="width: 28px; height: 28px; font-size: 0.9rem;">
              <i class="fa-solid fa-recycle"></i>
            </div>
            <span class="fw-bold text-dark">${t('app_name')}</span>
            <span class="text-muted">| ${t('app_subtitle')}</span>
          </div>
          <p class="text-muted small mb-0">
            ${t('tagline')} • 🐾 Moothy's Pet AI Agricultural Companion
          </p>
        </div>
      </footer>

      <!-- Toast Container -->
      <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1080;" id="toast-container"></div>

      <!-- Chatbox Mount Point -->
      <div id="chatbox-mount-point"></div>
    `;

    this.updateNotificationBadge();
    if (window.ChatboxComponent) {
      ChatboxComponent.render();
    }
  },

  renderNavbar(user, isAuthView, currentLangObj) {
    const langList = (window.I18N && I18N.languages) ? I18N.languages : [];
    const currentCode = currentLangObj ? currentLangObj.code : 'en';

    return `
      <nav class="navbar navbar-expand-lg navbar-agri sticky-top">
        <div class="container-fluid px-3">
          
          <!-- Mobile Sidebar Toggle -->
          ${user && !isAuthView ? `
            <button class="btn btn-sm btn-outline-secondary d-lg-none me-2" onclick="App.toggleSidebar()">
              <i class="fa-solid fa-bars"></i>
            </button>
          ` : ''}

          <!-- Brand Logo & Name -->
          <a class="navbar-brand d-flex align-items-center gap-2" href="javascript:void(0)" onclick="Store.setView(user ? (user.role === 'buyer' ? 'buyer_dashboard' : 'dashboard') : 'landing')">
            <div class="brand-logo-badge">
              <i class="fa-solid fa-leaf"></i>
            </div>
            <div>
              <span class="fw-bold text-dark fs-5 tracking-tight d-block leading-none">FarmWaste <span class="text-primary-green">AI</span></span>
              <small class="text-muted" style="font-size: 10.5px; font-weight: 500; display: block; margin-top: -3px;">${t('app_subtitle')}</small>
            </div>
          </a>

          <!-- Right Action Bar -->
          <div class="ms-auto d-flex align-items-center gap-2 flex-wrap">
            
            <!-- Moothy's Pet Navbar Trigger Button -->
            <button class="btn btn-sm btn-success text-white fw-bold d-flex align-items-center gap-2 rounded-pill px-3 py-1 shadow-sm border-0" onclick="ChatboxComponent.toggle()" title="Open Moothy's Pet AI Chatbot / உரையாடல்">
              <span style="font-size: 1.15rem;">🐾</span>
              <span style="font-size: 12.5px;">Moothy's Pet</span>
              <span class="badge bg-white text-success rounded-pill px-1" style="font-size: 9.5px; font-weight: 800;">AI</span>
            </button>

            <!-- Rich 8-Language Selector Button & Dropdown Panel -->
            <div class="dropdown" id="language-dropdown-wrapper">
              <button class="btn btn-sm btn-white border border-success d-flex align-items-center gap-2 rounded-pill px-3 py-1 shadow-sm bg-white" 
                      type="button" 
                      id="navbar-lang-btn"
                      onclick="App.toggleLanguagePanel(event)"
                      title="Change Language / மொழியை மாற்றவும் (8 Languages)">
                <span style="font-size: 15px;">${currentLangObj.flag}</span>
                <span class="fw-bold text-dark" style="font-size: 13px; white-space: nowrap;">${currentLangObj.native}</span>
                <span class="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-0 fw-semibold d-none d-sm-inline" style="font-size: 10.5px;">${currentLangObj.name}</span>
                <i class="fa-solid fa-chevron-down text-success ms-1" style="font-size: 10px;"></i>
              </button>

              <!-- Rich 8-Language Selection Panel -->
              <div id="language-selection-panel" class="language-dropdown-panel shadow-lg d-none">
                <div class="p-3 bg-light border-bottom rounded-top-4 d-flex align-items-center justify-content-between">
                  <div>
                    <h6 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                      <i class="fa-solid fa-language text-success fs-5"></i>
                      <span>Choose Language / மொழி</span>
                    </h6>
                    <small class="text-muted" style="font-size: 11px;">8 Languages Supported across Platform & Moothy's Pet</small>
                  </div>
                  <button type="button" class="btn-close btn-sm" onclick="App.toggleLanguagePanel(event)"></button>
                </div>

                <div class="p-3">
                  <div class="row g-2">
                    ${langList.map(l => `
                      <div class="col-6">
                        <button type="button" 
                                class="btn w-100 text-start p-2 rounded-3 lang-tile-btn ${l.code === currentCode ? 'active' : ''}" 
                                onclick="App.changeLanguage('${l.code}')">
                          <div class="d-flex align-items-center gap-2">
                            <span class="lang-tile-flag">${l.flag}</span>
                            <div class="flex-grow-1 overflow-hidden">
                              <div class="fw-bold lang-tile-native">${l.native}</div>
                              <small class="text-muted lang-tile-name">${l.name}</small>
                            </div>
                            ${l.code === currentCode ? '<i class="fa-solid fa-circle-check text-success fs-6 ms-auto"></i>' : ''}
                          </div>
                        </button>
                      </div>
                    `).join('')}
                  </div>
                </div>

                <div class="p-2 bg-light border-top rounded-bottom-4 text-center">
                  <small class="text-muted" style="font-size: 11px;">
                    🐾 Moothy's Pet and all menus update immediately!
                  </small>
                </div>
              </div>
            </div>

            ${user ? `
              <!-- Notifications Bell Dropdown -->
              <div class="dropdown">
                <button class="btn btn-light rounded-circle p-2 position-relative" type="button" data-bs-toggle="dropdown">
                  <i class="fa-solid fa-bell text-secondary"></i>
                  <span id="nav-notif-badge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger d-none" style="font-size: 10px;">
                    0
                  </span>
                </button>
                <div class="dropdown-menu dropdown-menu-end shadow-sm p-2" style="width: 300px; max-height: 380px; overflow-y: auto;">
                  <div class="d-flex justify-content-between align-items-center mb-2 px-2">
                    <span class="fw-bold small text-dark">Notifications</span>
                    <button class="btn btn-link btn-sm text-success p-0 text-decoration-none" onclick="App.markAllRead()">Mark all read</button>
                  </div>
                  <div id="notif-dropdown-list">
                    ${this.renderNotificationsList()}
                  </div>
                </div>
              </div>

              <!-- User Profile Menu -->
              <div class="dropdown">
                <button class="btn btn-light d-flex align-items-center gap-2 py-1 px-2 border rounded-pill" data-bs-toggle="dropdown">
                  <div class="stat-icon green" style="width: 32px; height: 32px; font-size: 0.9rem; border-radius: 50%;">
                    <i class="fa-solid ${user.role === 'buyer' ? 'fa-building' : (user.role === 'admin' ? 'fa-shield' : 'fa-user')}"></i>
                  </div>
                  <span class="fw-semibold small d-none d-sm-inline text-dark">${user.name.split(' ')[0]}</span>
                  <i class="fa-solid fa-chevron-down text-muted" style="font-size: 10px;"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                  <li class="px-3 py-2 border-bottom">
                    <span class="fw-bold d-block text-dark small">${user.name}</span>
                    <small class="text-muted text-capitalize">${user.role} Account</small>
                  </li>
                  <li><a class="dropdown-item small" href="javascript:void(0)" onclick="Store.setView('profile')"><i class="fa-solid fa-user-pen me-2"></i> ${t('nav_profile')}</a></li>
                  <li><a class="dropdown-item small" href="javascript:void(0)" onclick="Store.setView('transactions')"><i class="fa-solid fa-receipt me-2"></i> ${t('nav_transactions')}</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item small text-danger" href="javascript:void(0)" onclick="App.logout()"><i class="fa-solid fa-arrow-right-from-bracket me-2"></i> ${t('nav_logout')}</a></li>
                </ul>
              </div>

            ` : `
              <!-- Logged-out Nav Buttons -->
              <button class="btn btn-link text-dark text-decoration-none fw-semibold small" onclick="Store.setView('login')">
                ${t('nav_signin')}
              </button>
              <button class="btn btn-agri btn-sm" onclick="Store.setView('register')">
                <i class="fa-solid fa-user-plus me-1"></i> ${t('nav_register')}
              </button>
            `}

          </div>
        </div>
      </nav>
    `;
  },

  renderNotificationsList() {
    const list = Store.notifications;
    if (!list || list.length === 0) {
      return `<div class="text-center py-3 text-muted small">No notifications yet.</div>`;
    }
    return list.slice(0, 5).map(n => `
      <div class="p-2 mb-1 rounded bg-light border-start border-3 ${n.is_read ? 'border-secondary' : 'border-success'}">
        <span class="fw-bold small d-block text-dark">${n.title}</span>
        <small class="text-muted d-block" style="font-size: 11px;">${n.message}</small>
      </div>
    `).join("");
  },

  renderSidebar(user, currentView) {
    const isFarmer = user.role === "farmer";
    const isBuyer = user.role === "buyer";
    const isAdmin = user.role === "admin";

    return `
      <aside class="sidebar" id="dashboard-sidebar">
        <div class="mb-3 px-2">
          <span class="text-muted text-uppercase fw-bold" style="font-size: 10.5px; letter-spacing: 0.5px;">Navigation</span>
        </div>

        <div class="nav flex-column">
          
          ${isFarmer ? `
            <a class="sidebar-nav-item ${currentView === 'dashboard' ? 'active' : ''}" onclick="Store.setView('dashboard')">
              <i class="fa-solid fa-gauge-high"></i> ${t('nav_dashboard')}
            </a>
            <a class="sidebar-nav-item ${currentView === 'waste_upload' ? 'active' : ''}" onclick="Store.setView('waste_upload')">
              <i class="fa-solid fa-cloud-arrow-up"></i> ${t('nav_upload_waste')}
            </a>
            <a class="sidebar-nav-item ${currentView === 'ai_results' ? 'active' : ''}" onclick="Store.setView('ai_results')">
              <i class="fa-solid fa-brain"></i> ${t('nav_ai_analysis')}
            </a>
            <a class="sidebar-nav-item ${currentView === 'buyer_matching' ? 'active' : ''}" onclick="Store.setView('buyer_matching')">
              <i class="fa-solid fa-map-location-dot"></i> ${t('nav_find_buyers')}
            </a>
            <a class="sidebar-nav-item ${currentView === 'price_compare' ? 'active' : ''}" onclick="Store.setView('price_compare')">
              <i class="fa-solid fa-chart-line"></i> ${t('nav_price_compare')}
            </a>
            <a class="sidebar-nav-item ${currentView === 'land_analysis' ? 'active' : ''}" onclick="Store.setView('land_analysis')">
              <i class="fa-solid fa-seedling"></i> ${t('nav_land_analysis')}
            </a>
            <a class="sidebar-nav-item ${currentView === 'crop_prices' ? 'active' : ''}" onclick="Store.setView('crop_prices')">
              <i class="fa-solid fa-chart-column"></i> ${t('nav_crop_prices')}
            </a>
          ` : ''}

          ${isBuyer ? `
            <a class="sidebar-nav-item ${currentView === 'buyer_dashboard' ? 'active' : ''}" onclick="Store.setView('buyer_dashboard')">
              <i class="fa-solid fa-store"></i> Biomass Sourcing
            </a>
            <a class="sidebar-nav-item ${currentView === 'buyer_matching' ? 'active' : ''}" onclick="Store.setView('buyer_matching')">
              <i class="fa-solid fa-map-location-dot"></i> Regional Waste Map
            </a>
            <a class="sidebar-nav-item ${currentView === 'price_compare' ? 'active' : ''}" onclick="Store.setView('price_compare')">
              <i class="fa-solid fa-chart-line"></i> Market Rates
            </a>
          ` : ''}

          ${isAdmin ? `
            <a class="sidebar-nav-item ${currentView === 'admin_dashboard' ? 'active' : ''}" onclick="Store.setView('admin_dashboard')">
              <i class="fa-solid fa-shield-halved"></i> Admin Control
            </a>
            <a class="sidebar-nav-item ${currentView === 'crop_prices' ? 'active' : ''}" onclick="Store.setView('crop_prices')">
              <i class="fa-solid fa-chart-column"></i> Mandi Rates
            </a>
          ` : ''}

          <div class="my-2 border-top"></div>

          <a class="sidebar-nav-item text-success fw-bold" onclick="ChatboxComponent.open()" title="Open Moothy's Pet AI Chatbot">
            <span style="font-size: 1.15rem; width: 20px; text-align: center;">🐾</span> Moothy's Pet AI
          </a>
          <a class="sidebar-nav-item ${currentView === 'messages' ? 'active' : ''}" onclick="Store.setView('messages')">
            <i class="fa-solid fa-comments"></i> ${t('nav_messages')}
          </a>
          <a class="sidebar-nav-item ${currentView === 'transactions' ? 'active' : ''}" onclick="Store.setView('transactions')">
            <i class="fa-solid fa-receipt"></i> ${t('nav_transactions')}
          </a>
          <a class="sidebar-nav-item ${currentView === 'profile' ? 'active' : ''}" onclick="Store.setView('profile')">
            <i class="fa-solid fa-user-gear"></i> ${t('nav_profile')}
          </a>
          <a class="sidebar-nav-item text-danger" onclick="App.logout()">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> ${t('nav_logout')}
          </a>
        </div>
      </aside>
    `;
  },

  renderCurrentView(view) {
    switch (view) {
      case "landing": return LandingComponent.render();
      case "login": return AuthComponent.render("login");
      case "register": return AuthComponent.render("register");
      case "dashboard": return FarmerDashboardComponent.render();
      case "waste_upload": return WasteUploadComponent.render();
      case "ai_results": return AIResultsComponent.render();
      case "buyer_matching": return BuyerMatchingComponent.render();
      case "price_compare": return PriceCompareComponent.render();
      case "land_analysis": return LandAnalysisComponent.render();
      case "crop_prices": return CropPricesComponent.render();
      case "buyer_dashboard": return BuyerDashboardComponent.render();
      case "admin_dashboard": return AdminDashboardComponent.render();
      case "transactions": return ProfileMessagesComponent.renderTransactions();
      case "messages": return ProfileMessagesComponent.renderMessages();
      case "profile": return ProfileMessagesComponent.renderProfile();
      default: return LandingComponent.render();
    }
  },

  // Helper actions
  toggleLanguagePanel(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const panel = document.getElementById("language-selection-panel");
    if (panel) {
      panel.classList.toggle("d-none");
    }
  },

  closeLanguagePanel() {
    const panel = document.getElementById("language-selection-panel");
    if (panel && !panel.classList.contains("d-none")) {
      panel.classList.add("d-none");
    }
  },

  changeLanguage(code) {
    if (window.I18N) {
      I18N.setLanguage(code);
    } else {
      Store.setLang(code);
    }
    const langObj = (window.I18N && I18N.languages) ? I18N.languages.find(l => l.code === code) : null;
    const langName = langObj ? `${langObj.native} (${langObj.name})` : code;
    this.showToast(`Language switched to ${langName}`, "success");
    this.closeLanguagePanel();
    this.render();
  },

  handleGetStarted() {
    if (Store.user) {
      Store.setView(Store.user.role === "buyer" ? "buyer_dashboard" : "dashboard");
    } else {
      Store.setView("register");
    }
  },

  navigateToUpload() {
    if (!Store.user) {
      this.quickDemoLogin("farmer@example.com", "farmer123");
    }
    Store.setView("waste_upload");
  },

  navigateToView(viewName) {
    if (!Store.user && viewName !== "landing") {
      this.quickDemoLogin("farmer@example.com", "farmer123");
    }
    Store.setView(viewName);
  },

  scrollToSection(secId) {
    const el = document.getElementById(secId);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  },

  toggleSidebar() {
    const sb = document.getElementById("dashboard-sidebar");
    if (sb) sb.classList.toggle("show");
  },

  async quickDemoLogin(email, password) {
    try {
      this.showToast(`Logging in as ${email.split('@')[0]}...`, "info");
      const res = await API.login(email, password);
      if (res.success) {
        API.setToken(res.token);
        Store.setUser(res.user);
        this.showToast(`Logged in as ${res.user.name}!`, "success");
        if (res.user.role === "buyer") {
          Store.setView("buyer_dashboard");
        } else if (res.user.role === "admin") {
          Store.setView("admin_dashboard");
        } else {
          Store.setView("dashboard");
        }
      }
    } catch (e) {
      this.showToast(e.message || "Login failed", "danger");
    }
  },

  async logout() {
    try {
      await API.request("/api/auth/logout", { method: "POST" });
    } catch (e) {}
    Store.setUser(null);
    Store.setView("landing");
    this.showToast("Signed out successfully.", "info");
  },

  async markAllRead() {
    try {
      await API.markAllNotificationsRead();
      Store.setNotifications(
        Store.notifications.map(n => ({ ...n, is_read: true })),
        0
      );
      this.updateNotificationBadge();
      this.showToast("All notifications marked as read.", "success");
    } catch (e) {}
  },

  showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toastId = "toast-" + Date.now();
    const bgClass = type === "danger" ? "text-bg-danger" : (type === "success" ? "text-bg-success" : "text-bg-dark");

    const toastHtml = `
      <div id="${toastId}" class="toast align-items-center ${bgClass} border-0 shadow" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body small fw-semibold">
            ${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;

    container.insertAdjacentHTML("beforeend", toastHtml);
    const toastEl = document.getElementById(toastId);
    if (toastEl && window.bootstrap) {
      const bsToast = new bootstrap.Toast(toastEl, { delay: 4000 });
      bsToast.show();
      toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
    }
  }
};

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", () => {
    App.init();
  });
} else {
  App.init();
}
