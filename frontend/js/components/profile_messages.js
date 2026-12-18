/**
 * FarmWaste AI - Profile, Messaging & Transaction Ledger Components
 */
const ProfileMessagesComponent = {
  transactions: [],
  messages: [],
  activeChatRecipientId: null,

  // ===================== TRANSACTIONS =====================
  async loadTransactions() {
    try {
      const res = await API.getTransactions();
      if (res.success) {
        this.transactions = res.transactions;
        this.renderTransactionsView();
      }
    } catch (e) {
      console.error(e);
    }
  },

  renderTransactions() {
    setTimeout(() => this.loadTransactions(), 20);

    return `
      <div class="container py-2" style="max-width: 960px;">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 class="fw-bold text-dark mb-1">Transaction Ledger</h3>
            <p class="text-muted small mb-0">Record of finalized agricultural residue exchanges and verified farm payments.</p>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="Store.setView('dashboard')">
            <i class="fa-solid fa-house me-1"></i> Dashboard
          </button>
        </div>

        <div id="transactions-content">
          <div class="text-center py-5 text-muted"><i class="fa-solid fa-spinner fa-spin me-2"></i> Loading transactions...</div>
        </div>

        <!-- Receipt Modal -->
        <div class="modal fade" id="receiptModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content" id="receipt-modal-content"></div>
          </div>
        </div>
      </div>
    `;
  },

  renderTransactionsView() {
    const container = document.getElementById("transactions-content");
    if (!container) return;

    if (this.transactions.length === 0) {
      container.innerHTML = `
        <div class="card card-soft p-5 text-center text-muted">
          <i class="fa-solid fa-receipt fs-1 text-secondary mb-3"></i>
          <h5>No transactions recorded yet</h5>
          <p class="small mb-3">Once an offer is accepted, the complete transaction ledger and receipt appear here.</p>
          <button class="btn btn-agri mx-auto" onclick="Store.setView('buyer_matching')">
            <i class="fa-solid fa-handshake me-1"></i> Match Buyers
          </button>
        </div>
      `;
      return;
    }

    const totalRevenue = this.transactions.reduce((acc, t) => acc + t.total_amount, 0);
    const totalQty = this.transactions.reduce((acc, t) => acc + t.quantity, 0);

    container.innerHTML = `
      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="stat-card">
            <div class="stat-icon green"><i class="fa-solid fa-indian-rupee-sign"></i></div>
            <div>
              <span class="text-muted small d-block">Settled Revenue</span>
              <h4 class="fw-bold text-success mb-0">₹${totalRevenue.toLocaleString()}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="stat-card">
            <div class="stat-icon blue"><i class="fa-solid fa-scale-balanced"></i></div>
            <div>
              <span class="text-muted small d-block">Recovered Biomass</span>
              <h4 class="fw-bold text-dark mb-0">${totalQty.toLocaleString()} kg</h4>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="stat-card">
            <div class="stat-icon teal"><i class="fa-solid fa-shield-check"></i></div>
            <div>
              <span class="text-muted small d-block">Total Deals</span>
              <h4 class="fw-bold text-teal mb-0">${this.transactions.length} Completed</h4>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-soft">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Transaction ID</th>
                <th>Waste Type</th>
                <th>Farmer</th>
                <th>Buyer</th>
                <th>Quantity</th>
                <th>Unit Rate</th>
                <th>Total Value</th>
                <th>Date</th>
                <th class="text-end">Receipt</th>
              </tr>
            </thead>
            <tbody>
              ${this.transactions.map(t => `
                <tr>
                  <td><span class="badge bg-light text-dark border">#TXN-00${t.id}</span></td>
                  <td><span class="fw-bold text-dark">${t.waste_type}</span></td>
                  <td>${t.farmer_name}</td>
                  <td><span class="fw-semibold text-primary">${t.buyer_name}</span></td>
                  <td>${t.quantity} kg</td>
                  <td>₹${t.price.toFixed(2)}/kg</td>
                  <td><span class="fw-bold text-success">₹${t.total_amount.toLocaleString()}</span></td>
                  <td><small class="text-muted">${(t.transaction_date || '').split('T')[0]}</small></td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-success" onclick="ProfileMessagesComponent.showReceipt(${t.id})">
                      <i class="fa-solid fa-print me-1"></i> Receipt
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  showReceipt(transId) {
    const t = this.transactions.find(item => item.id === transId) || this.transactions[0];
    const content = document.getElementById("receipt-modal-content");
    if (!content) return;

    content.innerHTML = `
      <div class="modal-header bg-success text-white">
        <h5 class="modal-title fw-bold"><i class="fa-solid fa-receipt me-2"></i> Agricultural Exchange Receipt</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-4">
        <div class="text-center mb-4 border-bottom pb-3">
          <div class="brand-logo-badge mx-auto mb-2"><i class="fa-solid fa-recycle"></i></div>
          <h5 class="fw-bold mb-0">FarmWaste AI Platform</h5>
          <small class="text-muted">Official Stubble Recovery & Trade Certificate</small>
        </div>

        <div class="row g-2 mb-3 small">
          <div class="col-6"><b>Receipt Ref:</b> #TXN-00${t.id}</div>
          <div class="col-6 text-end"><b>Date:</b> ${(t.transaction_date || '').split('T')[0]}</div>
          <div class="col-6"><b>Seller / Farmer:</b> ${t.farmer_name}</div>
          <div class="col-6 text-end"><b>Buyer / Industry:</b> ${t.buyer_name}</div>
        </div>

        <table class="table table-bordered small mb-3">
          <thead class="table-light">
            <tr>
              <th>Commodity / Waste</th>
              <th>Quantity</th>
              <th>Rate</th>
              <th class="text-end">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${t.waste_type}</td>
              <td>${t.quantity} kg</td>
              <td>₹${t.price.toFixed(2)}/kg</td>
              <td class="text-end fw-bold">₹${t.total_amount.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        <div class="p-2 bg-success bg-opacity-10 rounded text-center small text-success fw-semibold">
          <i class="fa-solid fa-leaf me-1"></i> Zero Stubble Burning Achieved - 100% Value Recovered
        </div>
      </div>
      <div class="modal-footer bg-light">
        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
        <button type="button" class="btn btn-success" onclick="window.print()"><i class="fa-solid fa-print me-1"></i> Print Certificate</button>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById("receiptModal"));
    bsModal.show();
  },

  // ===================== MESSAGES =====================
  async loadMessages() {
    try {
      const res = await API.getMessages();
      if (res.success) {
        this.messages = res.messages;
        this.renderMessagesView();
      }
    } catch (e) {
      console.error(e);
    }
  },

  renderMessages() {
    setTimeout(() => this.loadMessages(), 20);

    return `
      <div class="container py-2" style="max-width: 900px;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 class="fw-bold text-dark mb-1">Direct Farmer-Buyer Messaging</h3>
            <p class="text-muted small mb-0">Negotiate prices, arrange transport, and schedule field pickups.</p>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="Store.setView('dashboard')">
            <i class="fa-solid fa-house me-1"></i> Dashboard
          </button>
        </div>

        <div class="card card-soft">
          <div class="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
            <span class="fw-bold text-dark"><i class="fa-solid fa-comments text-success me-2"></i> Negotiation Thread</span>
            <span class="badge bg-success bg-opacity-10 text-success">Live Thread</span>
          </div>

          <div class="p-4" id="messages-stream" style="height: 380px; overflow-y: auto; background: #f8fafc;">
            <!-- Rendered dynamically -->
          </div>

          <div class="card-footer bg-white p-3 border-top">
            <form onsubmit="ProfileMessagesComponent.handleSendMessage(event)" class="d-flex gap-2">
              <input type="text" id="chat-input" class="form-control" placeholder="Type message to buyer or farmer..." required>
              <button type="submit" class="btn btn-agri px-4">
                <i class="fa-solid fa-paper-plane"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  renderMessagesView() {
    const stream = document.getElementById("messages-stream");
    if (!stream) return;

    if (this.messages.length === 0) {
      stream.innerHTML = `<div class="text-center py-5 text-muted">No messages in thread yet. Type a message below!</div>`;
      return;
    }

    const currentUserId = Store.user ? Store.user.id : 1;

    stream.innerHTML = this.messages.map(m => {
      const isMe = m.sender_id === currentUserId;
      return `
        <div class="d-flex mb-3 ${isMe ? 'justify-content-end' : 'justify-content-start'}">
          <div class="p-3 rounded-3 shadow-sm" style="max-width: 75%; background: ${isMe ? '#dcfce7' : '#ffffff'}; border: 1px solid #e2e8f0;">
            <div class="d-flex justify-content-between align-items-baseline mb-1">
              <span class="fw-bold small ${isMe ? 'text-success' : 'text-primary'}">${m.sender_name}</span>
              <small class="text-muted ms-2" style="font-size: 11px;">${(m.created_at || '').split('T')[1]?.slice(0, 5) || ''}</small>
            </div>
            <p class="mb-0 small text-dark">${m.message}</p>
          </div>
        </div>
      `;
    }).join("");

    stream.scrollTop = stream.scrollHeight;
  },

  async handleSendMessage(e) {
    e.preventDefault();
    const input = document.getElementById("chat-input");
    const msg = input.value.trim();
    if (!msg) return;

    const user = Store.user || { id: 1, role: "farmer" };
    const receiverId = user.role === "farmer" ? 5 : 1; // Default to ABC Cattle Feed or Ramesh

    try {
      input.value = "";
      const res = await API.sendMessage({
        receiver_id: receiverId,
        message: msg
      });
      if (res.success) {
        this.messages.push(res.data);
        this.renderMessagesView();
      }
    } catch (err) {
      App.showToast(err.message || "Failed to send", "danger");
    }
  },

  // ===================== PROFILE =====================
  renderProfile() {
    const user = Store.user || {
      name: "Ramesh Patel",
      email: "farmer@example.com",
      phone: "+91 98450 12345",
      role: "farmer",
      location: "Virudhunagar, Tamil Nadu",
      profile: { farm_size: "4.5 Acres", soil_type: "Loamy Soil", water_availability: "Canal Irrigation & Borewell" }
    };

    const completion = user.profile_completion || 85;

    return `
      <div class="container py-2" style="max-width: 760px;">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 class="fw-bold text-dark mb-1">My Account Profile</h3>
            <p class="text-muted small mb-0">Update your farm location, soil characteristics, and contact details.</p>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="Store.setView('dashboard')">
            <i class="fa-solid fa-house me-1"></i> Dashboard
          </button>
        </div>

        <!-- Completion Percentage Card -->
        <div class="card card-soft p-4 mb-4 border-start border-4 border-success">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="fw-bold text-dark">Profile Completion</span>
            <span class="badge bg-success">${completion}% Complete</span>
          </div>
          <div class="progress" style="height: 10px;">
            <div class="progress-bar bg-success" style="width: ${completion}%;"></div>
          </div>
          <small class="text-muted mt-2 d-block">Complete details improve AI buyer matching by up to 40%.</small>
        </div>

        <!-- Profile Edit Form -->
        <div class="card card-soft p-4">
          <form onsubmit="ProfileMessagesComponent.handleSaveProfile(event)">
            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label small fw-bold">Full Name</label>
                <input type="text" id="prof-name" class="form-control" value="${user.name}" required>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-bold">Phone Number</label>
                <input type="tel" id="prof-phone" class="form-control" value="${user.phone}" required>
              </div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label small fw-bold">Email Address</label>
                <input type="email" class="form-control bg-light" value="${user.email}" disabled>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-bold">Account Role</label>
                <input type="text" class="form-control bg-light text-capitalize" value="${user.role}" disabled>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-bold">Farm / Business Location</label>
              <input type="text" id="prof-location" class="form-control" value="${user.location}" required>
            </div>

            ${user.role === 'farmer' ? `
              <div class="p-3 bg-light rounded-3 border mb-4">
                <span class="fw-bold small text-success d-block mb-2"><i class="fa-solid fa-wheat-awn me-1"></i> Farmland Profile</span>
                <div class="row g-2">
                  <div class="col-4">
                    <label class="form-label small">Farm Size</label>
                    <input type="text" id="prof-farmsize" class="form-control form-control-sm" value="${user.profile?.farm_size || '4.5 Acres'}">
                  </div>
                  <div class="col-4">
                    <label class="form-label small">Soil Type</label>
                    <input type="text" id="prof-soil" class="form-control form-control-sm" value="${user.profile?.soil_type || 'Loamy Soil'}">
                  </div>
                  <div class="col-4">
                    <label class="form-label small">Water Supply</label>
                    <input type="text" id="prof-water" class="form-control form-control-sm" value="${user.profile?.water_availability || 'Canal Irrigation'}">
                  </div>
                </div>
              </div>
            ` : ''}

            <div class="text-end">
              <button type="submit" class="btn btn-agri px-4">
                <i class="fa-solid fa-floppy-disk me-1"></i> Update Profile
              </button>
            </div>
          </form>
        </div>

      </div>
    `;
  },

  async handleSaveProfile(e) {
    e.preventDefault();
    const name = document.getElementById("prof-name").value.trim();
    const phone = document.getElementById("prof-phone").value.trim();
    const location = document.getElementById("prof-location").value.trim();

    const payload = { name, phone, location };

    const farmSize = document.getElementById("prof-farmsize");
    const soil = document.getElementById("prof-soil");
    const water = document.getElementById("prof-water");

    if (farmSize) payload.farm_size = farmSize.value;
    if (soil) payload.soil_type = soil.value;
    if (water) payload.water_availability = water.value;

    try {
      App.showToast("Saving profile...", "info");
      const res = await API.updateProfile(payload);
      if (res.success) {
        Store.setUser(res.user);
        App.showToast("Profile updated successfully!", "success");
      }
    } catch (err) {
      App.showToast(err.message || "Failed to update profile", "danger");
    }
  }
};
