/**
 * FarmWaste AI - Unified REST API Client
 */
const API = {
  baseUrl: window.location.origin,

  getToken() {
    return localStorage.getItem("farmwaste_token") || "";
  },

  setToken(token) {
    if (token) {
      localStorage.setItem("farmwaste_token", token);
    } else {
      localStorage.removeItem("farmwaste_token");
    }
  },

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = options.headers || {};

    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }
      return data;
    } catch (err) {
      console.error(`[API Error] ${endpoint}:`, err);
      throw err;
    }
  },

  // Auth APIs
  login(email, password) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },

  register(payload) {
    return this.request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  getMe() {
    return this.request("/api/auth/me");
  },

  updateProfile(profileData) {
    return this.request("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(profileData)
    });
  },

  // Waste Listings APIs
  getWasteListings(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/api/waste${qs ? "?" + qs : ""}`);
  },

  getWasteListing(id) {
    return this.request(`/api/waste/${id}`);
  },

  createWasteListing(formData) {
    return this.request("/api/waste", {
      method: "POST",
      body: formData
    });
  },

  updateWasteListing(id, payload) {
    return this.request(`/api/waste/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  deleteWasteListing(id) {
    return this.request(`/api/waste/${id}`, { method: "DELETE" });
  },

  // AI & Price APIs
  identifyWaste(payload) {
    const isFormData = payload instanceof FormData;
    return this.request("/api/ai/identify-waste", {
      method: "POST",
      body: isFormData ? payload : JSON.stringify(payload)
    });
  },

  estimateWastePrice(payload) {
    return this.request("/api/waste/estimate-price", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  // Buyer Matching APIs
  getBuyers() {
    return this.request("/api/buyers");
  },

  matchBuyers(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/api/buyers/match${qs ? "?" + qs : ""}`);
  },

  // Offers APIs
  getOffers(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/api/offers${qs ? "?" + qs : ""}`);
  },

  createOffer(payload) {
    return this.request("/api/offers", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  updateOffer(id, payload) {
    return this.request(`/api/offers/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  // Transactions APIs
  getTransactions() {
    return this.request("/api/transactions");
  },

  createTransaction(payload) {
    return this.request("/api/transactions", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  // Land & Crop APIs
  analyzeLand(payload) {
    const isFormData = payload instanceof FormData;
    return this.request("/api/land/analyze", {
      method: "POST",
      body: isFormData ? payload : JSON.stringify(payload)
    });
  },

  recommendCrops(payload) {
    return this.request("/api/crop/recommend", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  getCropPrices(crop = "") {
    return this.request(`/api/crop/prices${crop ? "?crop=" + crop : ""}`);
  },

  compareCropPrices(crop = "Rice") {
    return this.request(`/api/crop/price-comparison?crop=${encodeURIComponent(crop)}`);
  },

  // Notifications APIs
  getNotifications() {
    return this.request("/api/notifications");
  },

  markNotificationRead(id) {
    return this.request(`/api/notifications/${id}/read`, { method: "PUT" });
  },

  markAllNotificationsRead() {
    return this.request("/api/notifications/read-all", { method: "PUT" });
  },

  // Messages APIs
  getMessages(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/api/messages${qs ? "?" + qs : ""}`);
  },

  sendMessage(payload) {
    return this.request("/api/messages", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  askAIAssistant(query, lang = null) {
    const currentLang = lang || (window.Store ? window.Store.lang : "en") || "en";
    return this.request("/api/messages/assistant", {
      method: "POST",
      body: JSON.stringify({ query, lang: currentLang })
    });
  },

  // Admin APIs
  getAdminDashboard() {
    return this.request("/api/admin/dashboard");
  },

  getAdminUsers() {
    return this.request("/api/admin/users");
  },

  addCropPrice(payload) {
    return this.request("/api/admin/crop-prices", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  updateCropPrice(id, payload) {
    return this.request(`/api/admin/crop-prices/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  deleteCropPrice(id) {
    return this.request(`/api/admin/crop-prices/${id}`, { method: "DELETE" });
  }
};
