/**
 * FarmWaste AI - Floating Chatbox & AI Advisory Component: Moothy's Pet (🐾)
 */
const ChatboxComponent = {
  isOpen: false,
  activeTab: "ai", // "ai" or "buyer"
  isTyping: false,
  selectedBuyerId: 5, // Default ABC Cattle Feed Corp
  lastGreetingLang: null,
  buyersList: [
    { id: 5, name: "ABC Cattle Feed Corp", type: "Cattle Feed Industry" },
    { id: 4, name: "Green Biofuel Industries", type: "Biofuel Industry" },
    { id: 6, name: "Eco Compost Center", type: "Compost Producer" },
    { id: 7, name: "Tamil Nadu Coir Products", type: "Coir Industry" },
    { id: 8, name: "Green Paper Industries", type: "Paper Industry" }
  ],
  aiMessages: [],
  buyerMessages: [],

  initMessages() {
    const currentLang = window.I18N ? window.I18N.currentLang : (window.Store ? window.Store.lang : "en");
    if (this.aiMessages.length === 0 || (this.aiMessages.length === 1 && this.lastGreetingLang !== currentLang)) {
      this.lastGreetingLang = currentLang;
      this.aiMessages = [
        {
          sender: "bot",
          text: t("bot_greeting") || "🐾 **Hello farmer! I am Moothy's Pet!**\n\nI can help you estimate the value of your agricultural residue, connect with local buyers, suggest composting methods, and recommend high-profit crops.\n\n*Select a prompt or ask me anything!*",
          actions: [
            t("bot_chip_straw"),
            t("bot_chip_buyers"),
            t("bot_chip_soil")
          ].filter(Boolean)
        }
      ];
    }
  },

  toggle() {
    this.isOpen = !this.isOpen;
    if (this.isOpen && this.activeTab === "buyer") {
      this.loadBuyerMessages();
    }
    this.render();
    if (this.isOpen) {
      setTimeout(() => {
        this.scrollToBottom();
        const input = document.getElementById("chatbox-text-input");
        if (input) input.focus();
      }, 50);
    }
  },

  switchTab(tab) {
    this.activeTab = tab;
    if (tab === "buyer") {
      this.loadBuyerMessages();
    }
    this.render();
    setTimeout(() => this.scrollToBottom(), 50);
  },

  async loadBuyerMessages() {
    if (!Store.user) return;
    try {
      const res = await API.getMessages({ user_id: this.selectedBuyerId });
      if (res.success) {
        this.buyerMessages = res.messages;
        this.render();
        setTimeout(() => this.scrollToBottom(), 50);
      }
    } catch (e) {
      console.error(e);
    }
  },

  onBuyerChange(buyerId) {
    this.selectedBuyerId = parseInt(buyerId);
    this.loadBuyerMessages();
  },

  scrollToBottom() {
    const el = document.getElementById("chatbox-messages-container");
    if (el) el.scrollTop = el.scrollHeight;
  },

  open(initialQuery = null) {
    this.isOpen = true;
    this.activeTab = "ai";
    this.render();
    setTimeout(() => {
      this.scrollToBottom();
      const input = document.getElementById("chatbox-text-input");
      if (input) {
        if (initialQuery) {
          input.value = initialQuery;
          this.handleSubmit();
        } else {
          input.focus();
        }
      }
    }, 60);
  },

  renderWidget() {
    this.initMessages();
    const botName = t("bot_name") || "Moothy's Pet";
    const botSub = t("bot_subtitle") || "Your Smart Agricultural Companion";

    return `
      <!-- Floating Chat Trigger Pill -->
      <div class="chat-floating-pill" id="chat-floating-pill" onclick="ChatboxComponent.toggle()" title="${botName} - ${botSub}">
        <span style="font-size: 1.4rem;">${this.isOpen ? '<i class="fa-solid fa-xmark"></i>' : '🐾'}</span>
        <div class="d-flex flex-column text-start">
          <div class="d-flex align-items-center gap-2">
            <span class="fw-bold text-white" style="font-size: 13.5px; line-height: 1.1;">${this.isOpen ? 'Close' : botName}</span>
            ${!this.isOpen ? '<span class="chat-pulse-dot"></span>' : ''}
          </div>
          <small class="text-white-50" style="font-size: 10.5px; line-height: 1.1;">${this.isOpen ? 'Click to minimize' : 'AI Assistant • Online'}</small>
        </div>
      </div>

      <!-- Chatbox Window Panel -->
      ${this.isOpen ? this.renderPanel() : ''}
    `;
  },

  renderPanel() {
    const buyer = this.buyersList.find(b => b.id === this.selectedBuyerId) || this.buyersList[0];
    const botName = t("bot_name") || "Moothy's Pet";
    const botSub = t("bot_subtitle") || "Your Smart Agricultural Companion";
    const tabAI = t("bot_tab_ai") || "🐾 Moothy's Pet";
    const tabBuyer = t("bot_tab_buyers") || "💬 Direct Buyer Chat";
    const placeholder = t("bot_input_placeholder") || "Ask Moothy's Pet about prices, waste, or crops...";

    return `
      <div id="chatbox-panel">
        
        <!-- Header -->
        <div class="chatbox-header">
          <div class="d-flex align-items-center gap-2">
            <div class="bg-white rounded-circle d-flex align-items-center justify-content-center text-success" style="width: 34px; height: 34px; font-size: 1.15rem;">
              ${this.activeTab === 'ai' ? '🐾' : '<i class="fa-solid fa-building text-success"></i>'}
            </div>
            <div>
              <span class="fw-bold d-block text-white" style="font-size: 14px; line-height: 1.1;">
                ${this.activeTab === 'ai' ? botName : buyer.name}
              </span>
              <small class="text-white-50" style="font-size: 11px;">
                ${this.activeTab === 'ai' ? `● ${botSub}` : `● ${buyer.type}`}
              </small>
            </div>
          </div>
          <button class="btn btn-sm text-white p-0 border-0" onclick="ChatboxComponent.toggle()">
            <i class="fa-solid fa-xmark fs-5"></i>
          </button>
        </div>

        <!-- Navigation Tabs -->
        <div class="chatbox-tabs">
          <button class="chatbox-tab-btn ${this.activeTab === 'ai' ? 'active' : ''}" onclick="ChatboxComponent.switchTab('ai')">
            <i class="fa-solid fa-paw text-success"></i> ${tabAI}
          </button>
          <button class="chatbox-tab-btn ${this.activeTab === 'buyer' ? 'active' : ''}" onclick="ChatboxComponent.switchTab('buyer')">
            <i class="fa-solid fa-comments"></i> ${tabBuyer}
          </button>
        </div>

        <!-- Buyer Selector Bar (Only on Buyer Tab) -->
        ${this.activeTab === 'buyer' ? `
          <div class="p-2 bg-light border-bottom d-flex align-items-center gap-2">
            <small class="text-muted fw-semibold" style="font-size: 11.5px; white-space: nowrap;">Chat with:</small>
            <select class="form-select form-select-sm" style="font-size: 12px;" onchange="ChatboxComponent.onBuyerChange(this.value)">
              ${this.buyersList.map(b => `
                <option value="${b.id}" ${b.id === this.selectedBuyerId ? 'selected' : ''}>${b.name}</option>
              `).join('')}
            </select>
          </div>
        ` : ''}

        <!-- Messages Stream -->
        <div class="chatbox-messages" id="chatbox-messages-container">
          ${this.activeTab === 'ai' ? this.renderAIMessages() : this.renderBuyerMessagesList()}
        </div>

        <!-- Suggestion Chips (AI Tab Only) -->
        ${this.activeTab === 'ai' ? `
          <div class="chat-chips-container">
            <span class="chat-chip" onclick="ChatboxComponent.sendQuickQuery('${t('bot_chip_straw')}')">
              ${t('bot_chip_straw')}
            </span>
            <span class="chat-chip" onclick="ChatboxComponent.sendQuickQuery('${t('bot_chip_coconut')}')">
              ${t('bot_chip_coconut')}
            </span>
            <span class="chat-chip" onclick="ChatboxComponent.sendQuickQuery('${t('bot_chip_soil')}')">
              ${t('bot_chip_soil')}
            </span>
            <span class="chat-chip" onclick="ChatboxComponent.sendQuickQuery('${t('bot_chip_buyers')}')">
              ${t('bot_chip_buyers')}
            </span>
          </div>
        ` : ''}

        <!-- Input Area -->
        <div class="chatbox-input-area">
          <input type="text" id="chatbox-text-input" class="chatbox-input" 
                 placeholder="${this.activeTab === 'ai' ? placeholder : 'Message buyer directly...'}" 
                 onkeypress="if(event.key === 'Enter') ChatboxComponent.handleSubmit(event)">
          <button class="chatbox-send-btn" onclick="ChatboxComponent.handleSubmit(event)" title="Send">
            <i class="fa-solid fa-paper-plane"></i>
          </button>
        </div>

      </div>
    `;
  },

  renderAIMessages() {
    let html = this.aiMessages.map(m => {
      const isUser = m.sender === "user";
      const formattedText = m.text
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.*?)\*/g, '<i>$1</i>')
        .replace(/\n/g, '<br>');

      return `
        <div class="chat-bubble ${isUser ? 'user' : 'bot'}">
          ${formattedText}
          ${m.actions && m.actions.length > 0 ? `
            <div class="d-flex flex-wrap gap-1 mt-2 pt-2 border-top">
              ${m.actions.map(act => `
                <button class="btn btn-sm btn-outline-success bg-white py-0 px-2" style="font-size: 11px;" onclick="ChatboxComponent.handleActionClick('${act}')">
                  ${act} <i class="fa-solid fa-arrow-right ms-1"></i>
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }).join("");

    if (this.isTyping) {
      html += `
        <div class="chat-bubble bot">
          <div class="typing-dots">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      `;
    }
    return html;
  },

  renderBuyerMessagesList() {
    if (!Store.user) {
      return `
        <div class="text-center py-5 text-muted small">
          <i class="fa-solid fa-lock fs-3 text-secondary mb-2 d-block"></i>
          Please sign in to message verified buyers directly.
          <div class="mt-3">
            <button class="btn btn-sm btn-agri" onclick="Store.setView('login'); ChatboxComponent.toggle();">
              Sign In Now
            </button>
          </div>
        </div>
      `;
    }

    if (this.buyerMessages.length === 0) {
      const buyer = this.buyersList.find(b => b.id === this.selectedBuyerId) || this.buyersList[0];
      return `
        <div class="text-center py-4 text-muted small">
          <i class="fa-solid fa-handshake fs-3 text-success mb-2 d-block"></i>
          Start a direct inquiry with <b>${buyer.name}</b>.<br>
          Ask about minimum lot sizes, collection dates, or pricing.
        </div>
      `;
    }

    const currentUserId = Store.user.id;
    return this.buyerMessages.map(m => {
      const isMe = m.sender_id === currentUserId;
      return `
        <div class="chat-bubble ${isMe ? 'user' : 'bot'}">
          <small class="d-block text-muted" style="font-size: 10px; font-weight: 600;">
            ${isMe ? 'You' : m.sender_name}
          </small>
          ${m.message}
        </div>
      `;
    }).join("");
  },

  sendQuickQuery(query) {
    const input = document.getElementById("chatbox-text-input");
    if (input) input.value = query;
    this.handleSubmit();
  },

  handleActionClick(action) {
    const act = (action || "").toLowerCase();
    if (act.includes("upload") || act.includes("straw") || act.includes("price") ||
        act.includes("கழிவு") || act.includes("விலை") ||
        act.includes("पराली") || act.includes("भाव") || act.includes("अपशिष्ट") ||
        act.includes("ధర") || act.includes("వ్యర్థ") ||
        act.includes("ಬೆಲೆ") || act.includes("ತ್ಯಾಜ್ಯ") ||
        act.includes("വില") || act.includes("മാലിന്യം") ||
        act.includes("कचरा") || act.includes("अवशेष") ||
        act.includes("খড়") || act.includes("বর্জ্য")) {
      Store.setView("waste_upload");
    } else if (act.includes("buyer") || act.includes("வாங்குபவர்") || act.includes("खरीदार") || act.includes("కొనుగోలు") || act.includes("ಖರೀದಿದಾರ") || act.includes("വാങ്ങുന്നയാൾ") || act.includes("खरेदीदार") || act.includes("ক্রেতা")) {
      Store.setView("buyer_matching");
    } else if (act.includes("land") || act.includes("soil") || act.includes("நில") || act.includes("மண்") || act.includes("भूमि") || act.includes("मिट्टी") || act.includes("నేల") || act.includes("ಮಣ್ಣು") || act.includes("മണ്ണ്") || act.includes("जमीन") || act.includes("মাটি")) {
      Store.setView("land_analysis");
    } else if (act.includes("crop") || act.includes("compare") || act.includes("பயிர்") || act.includes("फसल") || act.includes("పంట") || act.includes("ಬೆಳೆ") || act.includes("വിള") || act.includes("पीक") || act.includes("ফসল")) {
      Store.setView("crop_prices");
    } else {
      this.sendQuickQuery(action);
      return;
    }
    this.toggle();
  },

  async handleSubmit(e) {
    if (e) e.preventDefault();
    const input = document.getElementById("chatbox-text-input");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = "";

    if (this.activeTab === "ai") {
      // 1. Add User Message to AI Chat
      this.aiMessages.push({ sender: "user", text: text });
      this.isTyping = true;
      this.render();
      this.scrollToBottom();

      try {
        const lang = window.Store ? window.Store.lang : "en";
        const res = await API.askAIAssistant(text, lang);
        this.isTyping = false;
        if (res.success) {
          this.aiMessages.push({
            sender: "bot",
            text: res.reply,
            actions: res.suggested_actions
          });
        }
      } catch (err) {
        this.isTyping = false;
        this.aiMessages.push({
          sender: "bot",
          text: "🐾 I experienced a temporary connection issue. Please check your query or try again in a moment."
        });
      }
      this.render();
      this.scrollToBottom();

    } else {
      // 2. Direct Buyer Messaging
      if (!Store.user) {
        App.showToast("Please sign in to send messages.", "info");
        return;
      }

      try {
        const res = await API.sendMessage({
          receiver_id: this.selectedBuyerId,
          message: text
        });

        if (res.success) {
          this.buyerMessages.push(res.data);
          if (res.auto_reply) {
            setTimeout(() => {
              this.buyerMessages.push(res.auto_reply);
              this.render();
              this.scrollToBottom();
            }, 600);
          }
          this.render();
          this.scrollToBottom();
        }
      } catch (err) {
        App.showToast(err.message || "Failed to send message", "danger");
      }
    }
  },

  render() {
    const container = document.getElementById("chatbox-mount-point");
    if (container) {
      container.innerHTML = this.renderWidget();
    }
  }
};
