/**
 * FarmWaste AI - Find Nearby Buyers & Leaflet Map Component
 */
const BuyerMatchingComponent = {
  map: null,
  markers: [],
  buyers: [],
  selectedBuyer: null,

  async initMapAndData() {
    const ctx = Store.currentListingContext || {
      waste_type: "Rice Straw",
      quantity: 500,
      latitude: 9.5872,
      longitude: 77.9575
    };

    try {
      const res = await API.matchBuyers({
        waste_type: ctx.waste_type,
        quantity: ctx.quantity,
        latitude: ctx.latitude,
        longitude: ctx.longitude,
        max_distance: 100
      });

      if (res.success) {
        this.buyers = res.buyers;
        this.renderBuyerCards();
        this.mountLeafletMap(ctx.latitude, ctx.longitude);
      }
    } catch (e) {
      console.error(e);
      App.showToast("Unable to fetch nearby buyers: " + e.message, "danger");
    }
  },

  render() {
    setTimeout(() => this.initMapAndData(), 20);

    const ctx = Store.currentListingContext || {
      waste_type: "Rice Straw",
      quantity: 500,
      unit: "kg",
      location: "Virudhunagar"
    };

    return `
      <div class="container-fluid py-2">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 class="fw-bold text-dark mb-1">${t('buyers_title')}</h3>
            <p class="text-muted small mb-0">
              Matching verified agricultural buyers for 
              <span class="badge bg-success">${ctx.quantity} ${ctx.unit || 'kg'} ${ctx.waste_type}</span>
            </p>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm" onclick="Store.setView('price_compare')">
              <i class="fa-solid fa-chart-column me-1"></i> ${t('nav_price_compare')}
            </button>
            <button class="btn btn-outline-success btn-sm" onclick="Store.setView('dashboard')">
              <i class="fa-solid fa-house me-1"></i> ${t('nav_dashboard')}
            </button>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="card card-soft p-3 mb-3">
          <div class="row g-2 align-items-center">
            <div class="col-md-3">
              <label class="form-label small fw-bold mb-1">Waste Type</label>
              <select id="filter-waste-type" class="form-select form-select-sm" onchange="BuyerMatchingComponent.applyFilters()">
                <option value="Rice Straw" ${ctx.waste_type === 'Rice Straw' ? 'selected' : ''}>Rice Straw</option>
                <option value="Coconut Husk" ${ctx.waste_type === 'Coconut Husk' ? 'selected' : ''}>Coconut Husk</option>
                <option value="Sugarcane Waste" ${ctx.waste_type === 'Sugarcane Waste' ? 'selected' : ''}>Sugarcane Waste</option>
                <option value="Vegetable Waste" ${ctx.waste_type === 'Vegetable Waste' ? 'selected' : ''}>Vegetable Waste</option>
                <option value="All">All Categories</option>
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label small fw-bold mb-1">Max Distance: <span id="dist-val" class="text-primary-green fw-bold">50 km</span></label>
              <input type="range" class="form-range" id="filter-distance" min="5" max="100" value="50" oninput="document.getElementById('dist-val').innerText = this.value + ' km'; BuyerMatchingComponent.applyFilters()">
            </div>

            <div class="col-md-3">
              <label class="form-label small fw-bold mb-1">Min Price Offered</label>
              <select id="filter-min-price" class="form-select form-select-sm" onchange="BuyerMatchingComponent.applyFilters()">
                <option value="0">Any Price</option>
                <option value="3.0">₹3.00/kg & above</option>
                <option value="3.5">₹3.50/kg & above</option>
                <option value="4.0">₹4.00/kg & above</option>
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label small fw-bold mb-1">Buyer Industry</label>
              <select id="filter-buyer-type" class="form-select form-select-sm" onchange="BuyerMatchingComponent.applyFilters()">
                <option value="All">All Industries</option>
                <option value="Biofuel Industry">Biofuel Industry</option>
                <option value="Cattle Feed Industry">Cattle Feed Industry</option>
                <option value="Compost Producer">Compost Producer</option>
                <option value="Coir Industry">Coir Industry</option>
                <option value="Paper Industry">Paper Industry</option>
              </select>
            </div>
          </div>
        </div>

        <div class="row g-3">
          <!-- Left: Interactive Map -->
          <div class="col-lg-7">
            <div class="card card-soft p-2 h-100 position-relative">
              <div id="buyer-map"></div>
              <div class="p-2 small text-muted d-flex justify-content-between align-items-center">
                <span><i class="fa-solid fa-location-dot text-danger me-1"></i> Red: Your Farm | <i class="fa-solid fa-location-dot text-success me-1"></i> Green: Verified Buyers</span>
                <span class="badge bg-light text-dark border">OpenStreetMap / Leaflet</span>
              </div>
            </div>
          </div>

          <!-- Right: Matched Buyer Cards with 'Best Match' Ribbon -->
          <div class="col-lg-5">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h5 class="fw-bold text-dark mb-0">Matched Buyers (<span id="buyer-count">0</span>)</h5>
              <small class="text-muted">Ranked by Matching Score</small>
            </div>
            <div id="buyer-cards-container" style="max-height: 520px; overflow-y: auto; padding-right: 4px;">
              <!-- Dynamically populated -->
            </div>
          </div>
        </div>

        <!-- Contact Buyer Modal Container -->
        <div class="modal fade" id="contactBuyerModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content" id="contact-modal-body">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>

      </div>
    `;
  },

  mountLeafletMap(farmerLat, farmerLon) {
    const mapEl = document.getElementById("buyer-map");
    if (!mapEl) return;

    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    // Centered around farmer
    this.map = L.map("buyer-map").setView([farmerLat || 9.5872, farmerLon || 77.9575], 11);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '© OpenStreetMap contributors | FarmWaste AI'
    }).addTo(this.map);

    // Farmer pin
    const farmerIcon = L.divIcon({
      className: "custom-farmer-icon",
      html: `<div style="background:#dc2626; color:#fff; border-radius:50%; width:34px; height:34px; display:flex; align-items:center; justify-content:center; border:2px solid #fff; box-shadow:0 2px 8px rgba(0,0,0,0.3);"><i class="fa-solid fa-house" style="font-size:14px;"></i></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    L.marker([farmerLat, farmerLon], { icon: farmerIcon })
      .addTo(this.map)
      .bindPopup(`<b>Your Farmland</b><br>Listing Origin<br>Virudhunagar Block`);

    // Buyer markers
    this.markers = [];
    this.buyers.forEach(b => {
      if (b.latitude && b.longitude) {
        const isBest = b.is_best_match;
        const color = isBest ? "#15803d" : "#0284c7";
        const iconHtml = `<div style="background:${color}; color:#fff; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; border:2px solid #fff; box-shadow:0 2px 8px rgba(0,0,0,0.25);"><i class="fa-solid fa-industry" style="font-size:13px;"></i></div>`;
        
        const buyerIcon = L.divIcon({
          className: "custom-buyer-icon",
          html: iconHtml,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const popupContent = `
          <div style="min-width:180px;">
            <b style="color:#15803d; font-size:14px;">${b.business_name}</b><br>
            <small style="color:#64748b;">${b.business_type}</small><br>
            <div style="margin:6px 0; font-size:13px;">
              <b>Offer:</b> <span style="color:#16a34a; font-weight:bold;">${b.offered_price_formatted}</span><br>
              <b>Distance:</b> ${b.distance_formatted}<br>
              <b>Rating:</b> ⭐ ${b.rating}
            </div>
            <button class="btn btn-sm btn-success w-100 mt-1" style="font-size:12px;" onclick="BuyerMatchingComponent.openContactModal(${b.buyer_id})">
              Contact Buyer
            </button>
          </div>
        `;

        const marker = L.marker([b.latitude, b.longitude], { icon: buyerIcon })
          .addTo(this.map)
          .bindPopup(popupContent);

        this.markers.push(marker);
      }
    });

    setTimeout(() => {
      this.map.invalidateSize();
    }, 200);
  },

  renderBuyerCards() {
    const container = document.getElementById("buyer-cards-container");
    const countEl = document.getElementById("buyer-count");
    if (!container) return;

    if (countEl) countEl.innerText = this.buyers.length;

    if (this.buyers.length === 0) {
      container.innerHTML = `
        <div class="text-center py-5 text-muted card card-soft p-4">
          <i class="fa-solid fa-magnifying-glass fs-2 text-secondary mb-2"></i>
          No buyers match the selected filters. Try broadening distance or price.
        </div>
      `;
      return;
    }

    container.innerHTML = this.buyers.map((b, idx) => {
      const isBest = b.is_best_match;
      return `
        <div class="card card-soft p-3 mb-3 ${isBest ? 'buyer-card-recommended' : ''}">
          ${isBest ? `<span class="recommended-ribbon"><i class="fa-solid fa-trophy me-1"></i> ${t('buyers_best_match')}</span>` : ''}

          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h6 class="fw-bold text-dark mb-0">${b.business_name}</h6>
              <small class="text-muted"><i class="fa-solid fa-industry me-1"></i>${b.business_type}</small>
            </div>
            <div class="text-end">
              <h5 class="fw-bold text-success mb-0">${b.offered_price_formatted}</h5>
              <small class="text-muted">⭐ ${b.rating} / 5.0</small>
            </div>
          </div>

          <div class="row g-2 small text-muted mb-3">
            <div class="col-6">
              <i class="fa-solid fa-route me-1 text-primary"></i> <b>${t('buyers_distance')}:</b> ${b.distance_formatted}
            </div>
            <div class="col-6">
              <i class="fa-solid fa-boxes-stacked me-1 text-warning"></i> <b>${t('buyers_capacity')}:</b> ${b.required_quantity} kg
            </div>
            <div class="col-12">
              <i class="fa-solid fa-tags me-1 text-secondary"></i> <b>${t('buyers_needs')}:</b> ${b.required_waste_types}
            </div>
          </div>

          <div class="d-flex align-items-center justify-content-between pt-2 border-top">
            <span class="badge bg-light text-dark border">
              Match Score: <b class="text-success">${b.matching_score} / 100</b>
            </span>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary" onclick="BuyerMatchingComponent.focusOnMap(${b.latitude}, ${b.longitude})">
                <i class="fa-solid fa-crosshairs me-1"></i> View Pin
              </button>
              <button class="btn btn-sm btn-agri" onclick="BuyerMatchingComponent.openContactModal(${b.buyer_id})">
                <i class="fa-solid fa-handshake me-1"></i> ${t('buyers_contact_btn')}
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  focusOnMap(lat, lon) {
    if (this.map && lat && lon) {
      this.map.setView([lat, lon], 13, { animate: true });
    }
  },

  applyFilters() {
    const wasteType = document.getElementById("filter-waste-type").value;
    const maxDist = parseFloat(document.getElementById("filter-distance").value);
    const minPrice = parseFloat(document.getElementById("filter-min-price").value);
    const buyerType = document.getElementById("filter-buyer-type").value;

    const ctx = Store.currentListingContext || { latitude: 9.5872, longitude: 77.9575, quantity: 500 };

    API.matchBuyers({
      waste_type: wasteType === "All" ? "Rice Straw" : wasteType,
      quantity: ctx.quantity,
      latitude: ctx.latitude,
      longitude: ctx.longitude,
      max_distance: maxDist
    }).then(res => {
      if (res.success) {
        let filtered = res.buyers.filter(b => {
          if (b.distance_km > maxDist) return false;
          if (b.offered_price < minPrice) return false;
          if (buyerType !== "All" && b.business_type !== buyerType) return false;
          return true;
        });

        if (filtered.length > 0 && !filtered.some(f => f.is_best_match)) {
          filtered[0].is_best_match = true;
        }
        this.buyers = filtered;
        this.renderBuyerCards();
        this.mountLeafletMap(ctx.latitude, ctx.longitude);
      }
    });
  },

  openContactModal(buyerId) {
    const buyer = this.buyers.find(b => b.buyer_id === buyerId) || this.buyers[0];
    const ctx = Store.currentListingContext || {
      id: 1,
      waste_type: "Rice Straw",
      quantity: 500,
      unit: "kg",
      location: "Virudhunagar"
    };

    const modalBody = document.getElementById("contact-modal-body");
    if (!modalBody) return;

    modalBody.innerHTML = `
      <div class="modal-header bg-success text-white">
        <h5 class="modal-title fw-bold">
          <i class="fa-solid fa-handshake me-2"></i> Contact Buyer: ${buyer.business_name}
        </h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body p-4">
        <div class="p-3 bg-light rounded-3 border mb-3">
          <div class="row g-2 small">
            <div class="col-6"><b>Waste Type:</b> ${ctx.waste_type}</div>
            <div class="col-6"><b>Quantity:</b> ${ctx.quantity} ${ctx.unit || 'kg'}</div>
            <div class="col-6"><b>Distance:</b> ${buyer.distance_formatted}</div>
            <div class="col-6"><b>Offered Price:</b> <span class="text-success fw-bold">${buyer.offered_price_formatted}</span></div>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label fw-bold small">Your Asking / Counter Price (₹/kg)</label>
          <input type="number" id="offer-price-input" class="form-control fw-bold text-success" step="0.05" value="${buyer.offered_price}">
          <small class="text-muted">Suggested price: ₹3.50 - ₹4.10/kg</small>
        </div>

        <div class="mb-3">
          <label class="form-label fw-bold small">Message / Pickup Notes</label>
          <textarea id="offer-message-input" class="form-control" rows="3">Hello ${buyer.business_name}, I have ${ctx.quantity} ${ctx.unit || 'kg'} of dry, bundled ${ctx.waste_type} ready for pickup in ${ctx.location}. Would you like to schedule an inspection?</textarea>
        </div>
      </div>
      <div class="modal-footer bg-light">
        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-agri px-4" onclick="BuyerMatchingComponent.submitOffer(${buyer.buyer_id}, ${ctx.id || 1})">
          <i class="fa-solid fa-paper-plane me-2"></i> Submit Offer
        </button>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById("contactBuyerModal"));
    bsModal.show();
  },

  async submitOffer(buyerId, listingId) {
    const price = parseFloat(document.getElementById("offer-price-input").value) || 3.80;
    const msg = document.getElementById("offer-message-input").value;
    const ctx = Store.currentListingContext || { quantity: 500 };

    try {
      App.showToast("Submitting offer to buyer...", "info");
      const res = await API.createOffer({
        listing_id: listingId,
        buyer_id: buyerId,
        offered_price: price,
        quantity: ctx.quantity,
        message: msg
      });

      if (res.success) {
        const modalEl = document.getElementById("contactBuyerModal");
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();

        App.showToast("Offer submitted successfully to buyer!", "success");
        
        // Show demo simulation prompt to instantly Accept and Complete Deal
        this.showSimulateAcceptPrompt(res.offer.id, buyerId, price, ctx.quantity);
      }
    } catch (err) {
      App.showToast(err.message || "Failed to submit offer", "danger");
    }
  },

  showSimulateAcceptPrompt(offerId, buyerId, price, qty) {
    const total = (price * qty).toFixed(2);
    const modalBody = document.getElementById("contact-modal-body");
    if (!modalBody) return;

    modalBody.innerHTML = `
      <div class="modal-header bg-primary text-white">
        <h5 class="modal-title fw-bold"><i class="fa-solid fa-bolt me-2"></i> Offer Sent & Buyer Simulation</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-4 text-center">
        <div class="stat-icon green mx-auto mb-3"><i class="fa-solid fa-check"></i></div>
        <h5 class="fw-bold text-dark">Offer Dispatched Successfully!</h5>
        <p class="text-muted small mb-3">
          Your quote of <b>₹${price}/kg</b> (Total: <b>₹${Number(total).toLocaleString()}</b>) has been sent to the buyer.
        </p>
        <div class="p-3 bg-light rounded-3 text-start border mb-3">
          <small class="text-muted d-block mb-1"><b>Demo Simulation Helper:</b></small>
          <small>In real life, the buyer logs in and accepts the deal. You can click <b>"Simulate Accept Deal"</b> below to complete the full transaction right now.</small>
        </div>
      </div>
      <div class="modal-footer bg-light justify-content-between">
        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
        <button type="button" class="btn btn-success px-4" onclick="BuyerMatchingComponent.acceptDealNow(${offerId})">
          <i class="fa-solid fa-circle-check me-2"></i> Accept Offer & Complete Deal
        </button>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById("contactBuyerModal"));
    bsModal.show();
  },

  async acceptDealNow(offerId) {
    try {
      App.showToast("Accepting offer & finalizing transaction...", "info");
      const res = await API.updateOffer(offerId, { status: "Accepted" });
      if (res.success) {
        const modalEl = document.getElementById("contactBuyerModal");
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();

        App.showToast("Deal Finalized! Transaction recorded and waste marked Sold.", "success");
        setTimeout(() => {
          Store.setView("transactions");
        }, 600);
      }
    } catch (err) {
      App.showToast(err.message || "Failed to finalize offer", "danger");
    }
  }
};
