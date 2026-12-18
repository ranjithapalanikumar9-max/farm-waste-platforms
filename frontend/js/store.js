/**
 * FarmWaste AI - Global Application State Store
 */
const Store = {
  user: null,
  activeView: "landing",
  lang: localStorage.getItem("farmwaste_lang") || "en",
  currentListingContext: null,
  currentAIResult: null,
  currentLandResult: null,
  notifications: [],
  unreadCount: 0,
  listeners: [],

  init() {
    this.lang = localStorage.getItem("farmwaste_lang") || "en";
    const savedUser = localStorage.getItem("farmwaste_user");
    if (savedUser) {
      try {
        this.user = JSON.parse(savedUser);
      } catch (e) {
        this.user = null;
      }
    }
  },

  setLang(langCode) {
    this.lang = langCode;
    localStorage.setItem("farmwaste_lang", langCode);
    if (window.I18N) {
      I18N.currentLang = langCode;
    }
    this.notify();
  },

  setUser(user) {
    this.user = user;
    if (user) {
      localStorage.setItem("farmwaste_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("farmwaste_user");
      API.setToken("");
    }
    this.notify();
  },

  setView(viewName, context = null) {
    this.activeView = viewName;
    if (context) {
      if (viewName === "ai_results" || viewName === "buyer_matching" || viewName === "price_compare") {
        this.currentListingContext = { ...this.currentListingContext, ...context };
      } else if (viewName === "land_analysis" || viewName === "crop_prices") {
        this.currentLandResult = { ...this.currentLandResult, ...context };
      }
    }
    this.notify();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  setListingContext(ctx) {
    this.currentListingContext = ctx;
    this.notify();
  },

  setAIResult(result) {
    this.currentAIResult = result;
    this.notify();
  },

  setNotifications(list, unread) {
    this.notifications = list || [];
    this.unreadCount = unread || 0;
    this.notify();
  },

  subscribe(listener) {
    this.listeners.push(listener);
  },

  notify() {
    this.listeners.forEach(fn => fn(this));
  }
};

Store.init();
