/**
 * FarmWaste AI - Buyer Portal & Industrial Sourcing Dashboard
 */
const BuyerDashboardComponent = {
  listings: [],
  offers: [],

  async loadData() {
    try {
      const [listingsRes, offersRes] = await Promise.all([
        API.getWasteListings(),
        API.getOffers()
      ]);
      if (listingsRes.success) this.listings = listingsRes.listings;
      if (offersRes.success) this.offers = offersRes.offers;
      this.renderTables();
    } catch (e) {
      console.error(e);
    }
  },

  render() {
    setTimeout(() => this.loadData(), 20);

    const user = Store.user || { name: "Green Biofuel Industries", email: "buyer@example.com" };

    return `
      <div class="container-fluid py-2">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 class="fw-bold text-dark mb-1">Industrial Buyer Portal</h3>
            <p class="text-muted small mb-0">Logged in as <b>${user.name}</b>. Source biomass, review farmer offers, and track delivery transactions.</p>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-success btn-sm" onclick="BuyerDashboardComponent.loadData()">
              <i class="fa-solid fa-rotate me-1"></i> Refresh Data
            </button>
            <button class="btn btn-outline-primary btn-sm" onclick="Store.setView('transactions')">
              <i class="fa-solid fa-receipt me-1"></i> Transactions
            </button>
          </div>
        </div>

        <!-- Buyer Metrics -->
        <div class="row g-3 mb-4">
          <div class="col-sm-6 col-lg-3">
            <div class="stat-card">
              <div class="stat-icon green"><i class="fa-solid fa-boxes-stacked"></i></div>
              <div>
                <span class="text-muted small d-block">Available Listings</span>
                <h4 class="fw-bold mb-0 text-dark" id="buyer-stat-listings">4 Active</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-3">
            <div class="stat-card">
              <div class="stat-icon blue"><i class="fa-solid fa-handshake"></i></div>
              <div>
                <span class="text-muted small d-block">Active Inquiries / Offers</span>
                <h4 class="fw-bold mb-0 text-primary" id="buyer-stat-offers">2 Pending</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-3">
            <div class="stat-card">
              <div class="stat-icon amber"><i class="fa-solid fa-truck"></i></div>
              <div>
                <span class="text-muted small d-block">Biomass Procured</span>
                <h4 class="fw-bold mb-0 text-dark">2.5 Tons</h4>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-3">
            <div class="stat-card">
              <div class="stat-icon teal"><i class="fa-solid fa-leaf"></i></div>
              <div>
                <span class="text-muted small d-block">CO2 Emissions Saved</span>
                <h4 class="fw-bold mb-0 text-success">3.8 Tons</h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Active Negotiations / Offers Table -->
        <div class="card card-soft mb-4">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="fw-bold mb-0 text-dark">
              <i class="fa-solid fa-comments-dollar text-primary me-2"></i> Offers & Farmer Negotiations
            </h5>
            <span class="badge bg-light text-muted border">Direct Procurement Thread</span>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Farmer</th>
                  <th>Waste Type</th>
                  <th>Quantity</th>
                  <th>Offered Price</th>
                  <th>Total Value</th>
                  <th>Status</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>
              <tbody id="buyer-offers-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Available Farm Waste Marketplace -->
        <div class="card card-soft">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="fw-bold mb-0 text-dark">
              <i class="fa-solid fa-store text-success me-2"></i> Browse Farm Waste Marketplace
            </h5>
            <span class="badge bg-success bg-opacity-10 text-success">Verified Farmers</span>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 70px;">Photo</th>
                  <th>Waste Type</th>
                  <th>Farmer / Origin</th>
                  <th>Available Quantity</th>
                  <th>Estimated Price</th>
                  <th>Status</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>
              <tbody id="buyer-listings-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Offer Response Modal -->
        <div class="modal fade" id="respondOfferModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content" id="respond-modal-body"></div>
          </div>
        </div>

      </div>
    `;
  },

  renderTables() {
    // 1. Render Offers
    const offersTbody = document.getElementById("buyer-offers-tbody");
    if (offersTbody) {
      if (this.offers.length === 0) {
        offersTbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No pending offers currently.</td></tr>`;
      } else {
        offersTbody.innerHTML = this.offers.map(o => `
          <tr>
            <td><span class="fw-bold text-dark">${o.farmer_name}</span></td>
            <td><span class="badge bg-light text-dark border">${o.waste_type}</span></td>
            <td>${o.quantity} kg</td>
            <td><span class="fw-bold text-success">₹${o.offered_price.toFixed(2)}/kg</span></td>
            <td><span class="fw-bold text-dark">₹${o.total_value.toLocaleString()}</span></td>
            <td>
              <span class="badge ${o.status === 'Accepted' ? 'bg-success' : 'bg-warning text-dark'}">${o.status}</span>
            </td>
            <td class="text-end">
              ${o.status === 'Pending' ? `
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-success" onclick="BuyerDashboardComponent.acceptOffer(${o.id})">
                    <i class="fa-solid fa-check me-1"></i> Accept
                  </button>
                  <button class="btn btn-outline-danger" onclick="BuyerDashboardComponent.rejectOffer(${o.id})">
                    Reject
                  </button>
                </div>
              ` : `
                <span class="text-success small fw-semibold"><i class="fa-solid fa-circle-check me-1"></i> Deal Closed</span>
              `}
            </td>
          </tr>
        `).join("");
      }
    }

    // 2. Render Marketplace Listings
    const listingsTbody = document.getElementById("buyer-listings-tbody");
    if (listingsTbody) {
      listingsTbody.innerHTML = this.listings.map(l => `
        <tr>
          <td>
            <img src="${l.image_path || '/uploads/demo_ricestraw.jpg'}" alt="${l.waste_type}" class="rounded" style="width: 48px; height: 48px; object-fit: cover;">
          </td>
          <td>
            <span class="fw-bold text-dark d-block">${l.waste_type}</span>
            <small class="text-muted">${l.description || 'Dry biomass'}</small>
          </td>
          <td>
            <span class="fw-semibold d-block">${l.farmer_name}</span>
            <small class="text-muted"><i class="fa-solid fa-location-dot me-1 text-danger"></i>${l.location}</small>
          </td>
          <td><span class="fw-bold">${l.quantity} ${l.unit}</span></td>
          <td><span class="fw-bold text-success">₹${l.price_estimate ? l.price_estimate.estimated_price.toFixed(2) : '3.50'}/kg</span></td>
          <td><span class="badge ${l.status === 'Sold' ? 'bg-secondary' : 'bg-success'}">${l.status}</span></td>
          <td class="text-end">
            ${l.status !== 'Sold' ? `
              <button class="btn btn-sm btn-agri" onclick="BuyerDashboardComponent.makeOfferForListing(${l.id})">
                <i class="fa-solid fa-paper-plane me-1"></i> Make Offer
              </button>
            ` : `
              <button class="btn btn-sm btn-light border" disabled>Sold Out</button>
            `}
          </td>
        </tr>
      `).join("");
    }
  },

  makeOfferForListing(listingId) {
    const listing = this.listings.find(l => l.id === listingId);
    if (!listing) return;

    Store.setListingContext(listing);
    BuyerMatchingComponent.openContactModal(Store.user ? Store.user.id : 4);
  },

  async acceptOffer(offerId) {
    try {
      App.showToast("Accepting offer and recording transaction...", "info");
      const res = await API.updateOffer(offerId, { status: "Accepted" });
      if (res.success) {
        App.showToast("Offer accepted! Transaction created.", "success");
        this.loadData();
      }
    } catch (err) {
      App.showToast(err.message || "Failed to accept offer", "danger");
    }
  },

  async rejectOffer(offerId) {
    try {
      await API.updateOffer(offerId, { status: "Rejected" });
      App.showToast("Offer rejected.", "info");
      this.loadData();
    } catch (err) {
      App.showToast(err.message || "Failed to reject offer", "danger");
    }
  }
};
