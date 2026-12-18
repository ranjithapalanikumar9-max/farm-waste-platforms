/**
 * FarmWaste AI - Admin Management & Platform Analytics Dashboard
 */
const AdminDashboardComponent = {
  data: null,
  distChart: null,
  trendChart: null,
  cropPrices: [],

  async loadAdminData() {
    try {
      const [dashRes, pricesRes] = await Promise.all([
        API.getAdminDashboard(),
        API.getCropPrices()
      ]);
      if (dashRes.success) this.data = dashRes;
      if (pricesRes.success) this.cropPrices = pricesRes.prices;
      this.renderCharts();
      this.renderPricesTable();
    } catch (e) {
      console.error(e);
      App.showToast("Failed to load admin metrics: " + e.message, "danger");
    }
  },

  render() {
    setTimeout(() => this.loadAdminData(), 20);

    return `
      <div class="container-fluid py-2">
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <div class="badge bg-dark px-3 py-1 mb-1">
              <i class="fa-solid fa-shield-halved me-1"></i> System Administration
            </div>
            <h3 class="fw-bold text-dark mb-0">Platform Overview & Management</h3>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-secondary" onclick="AdminDashboardComponent.loadAdminData()">
              <i class="fa-solid fa-rotate me-1"></i> Refresh Metrics
            </button>
            <button class="btn btn-sm btn-agri" onclick="AdminDashboardComponent.openAddPriceModal()">
              <i class="fa-solid fa-plus me-1"></i> Add Crop Price
            </button>
          </div>
        </div>

        <!-- Metric KPI Cards -->
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-4 col-lg-2">
            <div class="stat-card p-3">
              <div>
                <span class="text-muted small d-block">Total Farmers</span>
                <h4 class="fw-bold text-dark mb-0" id="admin-kpi-farmers">3</h4>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <div class="stat-card p-3">
              <div>
                <span class="text-muted small d-block">Total Buyers</span>
                <h4 class="fw-bold text-primary mb-0" id="admin-kpi-buyers">5</h4>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <div class="stat-card p-3">
              <div>
                <span class="text-muted small d-block">Waste Listings</span>
                <h4 class="fw-bold text-success mb-0" id="admin-kpi-listings">4</h4>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <div class="stat-card p-3">
              <div>
                <span class="text-muted small d-block">Transactions</span>
                <h4 class="fw-bold text-warning mb-0" id="admin-kpi-trans">1</h4>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <div class="stat-card p-3">
              <div>
                <span class="text-muted small d-block">Waste Recovered</span>
                <h4 class="fw-bold text-teal mb-0">4.55 Tons</h4>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <div class="stat-card p-3">
              <div>
                <span class="text-muted small d-block">Total Value</span>
                <h4 class="fw-bold text-success mb-0">₹28,500</h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Visual Analytics Charts -->
        <div class="row g-4 mb-4">
          <div class="col-lg-5">
            <div class="card card-soft p-4 h-100">
              <h6 class="fw-bold text-dark mb-3"><i class="fa-solid fa-chart-pie text-success me-2"></i> Waste Type Distribution (Volume)</h6>
              <div style="height: 260px; position: relative;">
                <canvas id="adminWasteDistChart"></canvas>
              </div>
            </div>
          </div>
          <div class="col-lg-7">
            <div class="card card-soft p-4 h-100">
              <h6 class="fw-bold text-dark mb-3"><i class="fa-solid fa-chart-column text-primary me-2"></i> Monthly Listings & Value Realization</h6>
              <div style="height: 260px; position: relative;">
                <canvas id="adminMonthlyChart"></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- Crop Price Management Table -->
        <div class="card card-soft mb-4">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 class="fw-bold mb-0 text-dark"><i class="fa-solid fa-sliders text-primary me-2"></i> Crop Market Prices & APMC Mandi Rates</h5>
              <small class="text-muted">Directly manage commodity benchmark rates displayed to farmers</small>
            </div>
            <button class="btn btn-sm btn-agri" onclick="AdminDashboardComponent.openAddPriceModal()">
              <i class="fa-solid fa-plus me-1"></i> Add New Price Record
            </button>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Crop</th>
                  <th>Market Yard</th>
                  <th>Location</th>
                  <th>Price (₹/kg)</th>
                  <th>Trend</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody id="admin-prices-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Add/Edit Modal -->
        <div class="modal fade" id="cropPriceModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog">
            <div class="modal-content" id="crop-price-modal-body"></div>
          </div>
        </div>

      </div>
    `;
  },

  renderCharts() {
    if (!this.data) return;

    // 1. Distribution Chart
    const distCanvas = document.getElementById("adminWasteDistChart");
    if (distCanvas) {
      if (this.distChart) this.distChart.destroy();
      const labels = this.data.waste_distribution.map(d => d.type);
      const dataPoints = this.data.waste_distribution.map(d => d.quantity_kg);

      this.distChart = new Chart(distCanvas, {
        type: "doughnut",
        data: {
          labels: labels,
          datasets: [{
            data: dataPoints,
            backgroundColor: ["#16a34a", "#eab308", "#0284c7", "#0f766e", "#a855f7"]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }

    // 2. Monthly Trend Chart
    const monthlyCanvas = document.getElementById("adminMonthlyChart");
    if (monthlyCanvas) {
      if (this.trendChart) this.trendChart.destroy();
      const labels = this.data.monthly_trends.map(t => t.month);
      const listingData = this.data.monthly_trends.map(t => t.listings);
      const revenueData = this.data.monthly_trends.map(t => t.revenue_inr / 1000);

      this.trendChart = new Chart(monthlyCanvas, {
        type: "bar",
        data: {
          labels: labels,
          datasets: [
            {
              label: "Waste Listings (Units)",
              data: listingData,
              backgroundColor: "#16a34a",
              borderRadius: 6
            },
            {
              label: "Value Generated (₹ in Thousands)",
              data: revenueData,
              backgroundColor: "#0284c7",
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }
  },

  renderPricesTable() {
    const tbody = document.getElementById("admin-prices-tbody");
    if (!tbody) return;

    if (this.cropPrices.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No crop prices found.</td></tr>`;
      return;
    }

    tbody.innerHTML = this.cropPrices.map(p => `
      <tr>
        <td><span class="fw-bold text-dark">${p.crop_name}</span></td>
        <td>${p.market_name}</td>
        <td><small class="text-muted"><i class="fa-solid fa-location-dot me-1 text-danger"></i>${p.location}</small></td>
        <td><span class="fw-bold text-success fs-6">₹${p.price_per_kg.toFixed(2)}</span></td>
        <td><span class="badge ${p.trend === 'High' ? 'bg-success' : 'bg-secondary'}">${p.trend}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-danger" onclick="AdminDashboardComponent.deletePrice(${p.id})">
            <i class="fa-solid fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join("");
  },

  openAddPriceModal() {
    const modalBody = document.getElementById("crop-price-modal-body");
    if (!modalBody) return;

    modalBody.innerHTML = `
      <div class="modal-header bg-dark text-white">
        <h5 class="modal-title fw-bold"><i class="fa-solid fa-plus me-2"></i> Add Crop Market Price</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-4">
        <div class="mb-3">
          <label class="form-label small fw-bold">Crop Name</label>
          <input type="text" id="add-crop-name" class="form-control" placeholder="e.g. Rice, Maize, Groundnut" required>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-bold">Market Yard Name</label>
          <input type="text" id="add-market-name" class="form-control" placeholder="e.g. Market D - Tirunelveli APMC" required>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-bold">Location / Town</label>
          <input type="text" id="add-market-loc" class="form-control" placeholder="e.g. Tirunelveli Central Yard" required>
        </div>
        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label small fw-bold">Price / kg (₹)</label>
            <input type="number" id="add-price-val" class="form-control" step="0.5" value="32.0" required>
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold">Price Trend</label>
            <select id="add-trend-val" class="form-select">
              <option value="High">High</option>
              <option value="Medium" selected>Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </div>
      <div class="modal-footer bg-light">
        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-agri" onclick="AdminDashboardComponent.submitAddPrice()">Save Price Record</button>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById("cropPriceModal"));
    bsModal.show();
  },

  async submitAddPrice() {
    const crop = document.getElementById("add-crop-name").value.trim();
    const market = document.getElementById("add-market-name").value.trim();
    const loc = document.getElementById("add-market-loc").value.trim();
    const price = parseFloat(document.getElementById("add-price-val").value);
    const trend = document.getElementById("add-trend-val").value;

    if (!crop || !market || !loc) {
      App.showToast("All fields are required", "danger");
      return;
    }

    try {
      const res = await API.addCropPrice({
        crop_name: crop,
        market_name: market,
        location: loc,
        price_per_kg: price,
        trend: trend
      });
      if (res.success) {
        const modalEl = document.getElementById("cropPriceModal");
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();
        App.showToast("Crop price record added!", "success");
        this.loadAdminData();
      }
    } catch (err) {
      App.showToast(err.message || "Failed to add price", "danger");
    }
  },

  async deletePrice(id) {
    if (!confirm("Are you sure you want to delete this price record?")) return;
    try {
      await API.deleteCropPrice(id);
      App.showToast("Price record deleted", "info");
      this.loadAdminData();
    } catch (err) {
      App.showToast(err.message || "Failed to delete price", "danger");
    }
  }
};
