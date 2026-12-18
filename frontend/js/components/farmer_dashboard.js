/**
 * FarmWaste AI - Farmer Dashboard Component
 */
const FarmerDashboardComponent = {
  listings: [],
  isLoading: false,

  async loadData() {
    this.isLoading = true;
    try {
      const user = Store.user;
      const res = await API.getWasteListings({ farmer_id: user ? user.id : 1 });
      if (res.success) {
        this.listings = res.listings;
      }
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading = false;
      this.updateView();
    }
  },

  render() {
    setTimeout(() => this.loadData(), 10);
    return `
      <div id="farmer-dashboard-view">
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h3 class="fw-bold text-dark mb-1">${t('dash_title')}</h3>
            <p class="text-muted small mb-0">${t('dash_welcome')}</p>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            <button class="btn btn-agri" onclick="Store.setView('waste_upload')">
              <i class="fa-solid fa-cloud-arrow-up me-2"></i> ${t('dash_upload_btn')}
            </button>
            <button class="btn btn-agri-outline" onclick="Store.setView('land_analysis')">
              <i class="fa-solid fa-seedling me-2"></i> ${t('nav_land_analysis')}
            </button>
            <button class="btn btn-success d-flex align-items-center gap-2 shadow-sm" onclick="ChatboxComponent.open()" title="Ask Moothy's Pet AI">
              <span>🐾</span> ${t('bot_name')}
            </button>
          </div>
        </div>

        <!-- Metric Stat Cards -->
        <div class="row g-3 mb-4">
          <div class="col-sm-6 col-lg-2-4">
            <div class="stat-card">
              <div class="stat-icon green">
                <i class="fa-solid fa-wheat-awn"></i>
              </div>
              <div>
                <span class="text-muted small d-block">${t('dash_total_waste')}</span>
                <h4 class="fw-bold mb-0 text-dark" id="stat-total-waste">1,700 kg</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-2-4">
            <div class="stat-card">
              <div class="stat-icon amber">
                <i class="fa-solid fa-coins"></i>
              </div>
              <div>
                <span class="text-muted small d-block">${t('dash_est_val')}</span>
                <h4 class="fw-bold mb-0 text-dark" id="stat-est-val">₹7,510</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-2-4">
            <div class="stat-card">
              <div class="stat-icon blue">
                <i class="fa-solid fa-industry"></i>
              </div>
              <div>
                <span class="text-muted small d-block">${t('dash_avail_buyers')}</span>
                <h4 class="fw-bold mb-0 text-dark">5 Active</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-2-4">
            <div class="stat-card">
              <div class="stat-icon teal">
                <i class="fa-solid fa-circle-check"></i>
              </div>
              <div>
                <span class="text-muted small d-block">${t('dash_completed_deals')}</span>
                <h4 class="fw-bold mb-0 text-dark" id="stat-sales">2.4 Tons CO₂</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-12 col-lg-2-4">
            <div class="stat-card" style="cursor: pointer;" onclick="ChatboxComponent.open()" title="Click to chat with Moothy's Pet AI">
              <div class="stat-icon green" style="background-color: #dcfce7; color: #15803d; font-size: 1.3rem;">
                🐾
              </div>
              <div>
                <span class="text-muted small d-block">AI Companion</span>
                <h6 class="fw-bold mb-0 text-success">${t('bot_name')}</h6>
                <small class="text-primary" style="font-size: 11px;">Click to Chat &rarr;</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Workflow Action Banner -->
        <div class="card card-soft p-3 mb-4 bg-white border-start border-4 border-success">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div>
              <span class="fw-bold text-success"><i class="fa-solid fa-circle-info me-1"></i> Quick Action Recommended:</span>
              <p class="text-muted small mb-0">Have fresh paddy or crop stalks? Run AI Identification or ask Moothy's Pet for spot rates.</p>
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-sm btn-success" onclick="ChatboxComponent.open()">
                <span class="me-1">🐾</span> ${t('bot_name')}
              </button>
              <button class="btn btn-sm btn-outline-success" onclick="Store.setView('buyer_matching')">
                <i class="fa-solid fa-map-location-dot me-1"></i> ${t('nav_find_buyers')}
              </button>
              <button class="btn btn-sm btn-outline-primary" onclick="Store.setView('crop_prices')">
                <i class="fa-solid fa-chart-column me-1"></i> ${t('nav_crop_prices')}
              </button>
            </div>
          </div>
        </div>

        <!-- Recent Waste Listings Table -->
        <div class="card card-soft">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 class="fw-bold mb-0 text-dark">${t('dash_my_listings')}</h5>
              <small class="text-muted">Review AI estimations, buyer inquiries, and transaction state</small>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-secondary" onclick="FarmerDashboardComponent.loadData()">
                <i class="fa-solid fa-rotate me-1"></i> Refresh
              </button>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th scope="col" style="width: 70px;">${t('dash_col_image')}</th>
                  <th scope="col">${t('dash_col_waste')}</th>
                  <th scope="col">${t('dash_col_qty')}</th>
                  <th scope="col">${t('dash_col_loc')}</th>
                  <th scope="col">${t('dash_col_est_price')}</th>
                  <th scope="col">${t('dash_col_status')}</th>
                  <th scope="col" class="text-end">${t('dash_col_actions')}</th>
                </tr>
              </thead>
              <tbody id="listings-table-body">
                ${this.renderTableRows()}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  },

  renderTableRows() {
    if (this.isLoading) {
      return `<tr><td colspan="7" class="text-center py-4 text-muted"><i class="fa-solid fa-spinner fa-spin me-2"></i> Loading farm waste listings...</td></tr>`;
    }

    if (!this.listings || this.listings.length === 0) {
      return `
        <tr>
          <td colspan="7" class="text-center py-5 text-muted">
            <i class="fa-solid fa-wheat-awn fs-2 d-block mb-2 text-secondary"></i>
            No farm waste listings created yet. Click "Upload New Waste" to begin!
          </td>
        </tr>
      `;
    }

    return this.listings.map(l => {
      const statusBadge = this.getStatusBadge(l.status);
      const estPrice = l.price_estimate ? `₹${l.price_estimate.estimated_price.toFixed(2)}/kg` : "₹3.50/kg";
      const totalVal = l.price_estimate ? `₹${(l.price_estimate.estimated_price * l.quantity).toLocaleString()}` : "";
      const imgUrl = l.image_path || "/uploads/demo_ricestraw.jpg";

      return `
        <tr>
          <td>
            <img src="${imgUrl}" alt="${l.waste_type}" class="rounded" style="width: 50px; height: 50px; object-fit: cover; border: 1px solid #e2e8f0;">
          </td>
          <td>
            <span class="fw-bold text-dark d-block">${l.waste_type}</span>
            <small class="text-muted">${l.offers_count || 0} active offers</small>
          </td>
          <td>
            <span class="fw-semibold">${l.quantity} ${l.unit}</span>
          </td>
          <td>
            <span class="text-muted small"><i class="fa-solid fa-location-dot me-1 text-danger"></i>${l.location}</span>
          </td>
          <td>
            <span class="fw-bold text-success">${estPrice}</span>
            ${totalVal ? `<small class="text-muted d-block">${totalVal}</small>` : ''}
          </td>
          <td>
            <span class="badge ${statusBadge} px-2 py-1">${l.status}</span>
          </td>
          <td class="text-end">
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-success" title="View AI Identification & Uses" onclick="FarmerDashboardComponent.viewAIAnalysis(${l.id})">
                <i class="fa-solid fa-brain me-1"></i> AI Analysis
              </button>
              <button class="btn btn-outline-primary" title="Find Matched Buyers" onclick="FarmerDashboardComponent.findBuyersForListing(${l.id})">
                <i class="fa-solid fa-map-location-dot me-1"></i> Find Buyers
              </button>
              <button class="btn btn-outline-secondary" title="Compare Prices" onclick="FarmerDashboardComponent.comparePricesForListing(${l.id})">
                <i class="fa-solid fa-chart-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  getStatusBadge(status) {
    switch (status) {
      case "Available": return "badge-status-available";
      case "Buyer Contacted": return "badge-status-contacted";
      case "Sold": return "badge-status-sold";
      case "Pending": return "badge-status-pending";
      case "AI Analyzed": return "badge-status-ai";
      default: return "bg-light text-dark border";
    }
  },

  updateView() {
    const tbody = document.getElementById("listings-table-body");
    if (tbody) {
      tbody.innerHTML = this.renderTableRows();
    }
    // Update stats
    if (this.listings && this.listings.length > 0) {
      let totalKg = 0;
      let totalVal = 0;
      let soldCount = 0;

      this.listings.forEach(l => {
        totalKg += l.quantity;
        const p = l.price_estimate ? l.price_estimate.estimated_price : 3.5;
        totalVal += (p * l.quantity);
        if (l.status === "Sold") soldCount++;
      });

      const statWaste = document.getElementById("stat-total-waste");
      const statVal = document.getElementById("stat-est-val");
      const statSales = document.getElementById("stat-sales");
      const statPot = document.getElementById("stat-potential");

      if (statWaste) statWaste.innerText = `${totalKg.toLocaleString()} kg`;
      if (statVal) statVal.innerText = `₹${Math.round(totalVal).toLocaleString()}`;
      if (statSales) statSales.innerText = `${soldCount} Done`;
      if (statPot) statPot.innerText = `₹${Math.round(totalVal * 1.15).toLocaleString()}`;
    }
  },

  viewAIAnalysis(listingId) {
    const listing = this.listings.find(l => l.id === listingId);
    Store.setView("ai_results", listing);
  },

  findBuyersForListing(listingId) {
    const listing = this.listings.find(l => l.id === listingId);
    Store.setView("buyer_matching", listing);
  },

  comparePricesForListing(listingId) {
    const listing = this.listings.find(l => l.id === listingId);
    Store.setView("price_compare", listing);
  }
};
