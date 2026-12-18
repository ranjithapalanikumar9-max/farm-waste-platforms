/**
 * FarmWaste AI - AI Waste Identification & Value Estimation View
 */
const AIResultsComponent = {
  render() {
    const ctx = Store.currentListingContext || {
      waste_type: "Rice Straw",
      confidence: 0.94,
      confidence_percent: "94%",
      quantity: 500,
      unit: "kg",
      location: "Virudhunagar Farm Block A",
      latitude: 9.5872,
      longitude: 77.9575,
      estimated_price: 3.50,
      estimated_total: 1750,
      minimum_price: 3.20,
      maximum_price: 4.20,
      market_demand: "High",
      trend: "Increasing",
      suggested_uses: ["Cattle Feed", "Compost", "Biofuel", "Mushroom Cultivation", "Paper Production"],
      image_preview: "/uploads/demo_ricestraw.jpg"
    };

    const apps = ctx.detailed_applications && ctx.detailed_applications.length > 0 
      ? ctx.detailed_applications 
      : [
          {
            application: "Cattle Feed",
            description: "Nutritious fodder supplement for dairy cattle and ruminant livestock.",
            value_potential: "₹3.50 - ₹4.50 / kg",
            suitable_industries: ["Dairy Cooperatives", "Cattle Feed Mills"]
          },
          {
            application: "Compost & Vermiculture",
            description: "High carbon bio-substrate transforming into premium organic fertilizer.",
            value_potential: "₹2.50 - ₹3.20 / kg",
            suitable_industries: ["Organic Compost Centers", "Nurseries"]
          },
          {
            application: "Biofuel Pellets & Briquettes",
            description: "Densified clean burning biomass replacing coal in thermal energy boilers.",
            value_potential: "₹3.80 - ₹4.60 / kg",
            suitable_industries: ["Biofuel Plants", "Biomass Briquette Units"]
          },
          {
            application: "Mushroom Cultivation",
            description: "Sterilized growing substrate for commercial oyster & button mushrooms.",
            value_potential: "₹4.00 - ₹5.50 / kg",
            suitable_industries: ["Agri-biotech Mushroom Farms"]
          }
        ];

    return `
      <div class="container py-2" style="max-width: 960px;">
        <!-- Breadcrumb / Header -->
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <div class="badge bg-success bg-opacity-10 text-success px-3 py-1 rounded-pill mb-1">
              <i class="fa-solid fa-microchip me-1"></i> AI Neural Analysis Complete
            </div>
            <h3 class="fw-bold text-dark mb-0">${t('ai_results_title')}</h3>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary" onclick="Store.setView('waste_upload')">
              <i class="fa-solid fa-cloud-arrow-up me-1"></i> ${t('nav_upload_waste')}
            </button>
            <button class="btn btn-agri" onclick="Store.setView('buyer_matching', ${JSON.stringify(ctx).replace(/"/g, '&quot;')})">
              <i class="fa-solid fa-map-location-dot me-1"></i> ${t('ai_find_buyers')}
            </button>
          </div>
        </div>

        <div class="row g-4 mb-4">
          <!-- Left: AI Identification Hero Card -->
          <div class="col-lg-6">
            <div class="ai-detected-hero h-100 shadow-sm">
              <div class="d-flex align-items-center justify-content-between mb-3">
                <span class="badge bg-success text-white px-3 py-2 fs-6">
                  <i class="fa-solid fa-circle-check me-1"></i> ${t('ai_detected_waste')}
                </span>
                <span class="badge bg-white text-dark border px-3 py-2 fw-bold">
                  ${t('ai_confidence')}: <span class="text-success">${ctx.confidence_percent || (ctx.confidence * 100).toFixed(0) + '%'}</span>
                </span>
              </div>

              <h2 class="display-6 fw-bold text-dark mb-1">${ctx.waste_type}</h2>
              <p class="text-muted mb-3">
                <i class="fa-solid fa-scale-balanced me-1 text-primary"></i> ${ctx.quantity} ${ctx.unit} | 
                <i class="fa-solid fa-location-dot me-1 text-danger"></i> ${ctx.location}
              </p>

              <!-- Confidence Progress Bar -->
              <div class="mb-4">
                <div class="d-flex justify-content-between small text-muted mb-1">
                  <span>${t('ai_confidence')} Reliability</span>
                  <span class="fw-bold text-success">${ctx.confidence_percent || (ctx.confidence * 100).toFixed(0) + '%'}</span>
                </div>
                <div class="confidence-meter">
                  <div class="confidence-bar" style="width: ${ctx.confidence_percent || (ctx.confidence * 100).toFixed(0) + '%'};"></div>
                </div>
              </div>

              ${ctx.image_preview ? `
                <div class="text-center bg-white p-2 rounded-3 border">
                  <img src="${ctx.image_preview}" alt="${ctx.waste_type}" class="rounded w-100" style="max-height: 200px; object-fit: cover;">
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Right: ML Price & Value Estimation -->
          <div class="col-lg-6">
            <div class="card card-soft p-4 h-100 border-2 border-primary-green">
              <div class="d-flex align-items-center justify-content-between mb-3">
                <h5 class="fw-bold text-dark mb-0">
                  <i class="fa-solid fa-chart-line text-success me-2"></i> ML Price & Value Recovery
                </h5>
                <span class="badge bg-warning text-dark px-2 py-1">Scikit-Learn ML</span>
              </div>

              <div class="p-3 bg-light rounded-3 mb-3 border">
                <div class="row text-center g-2">
                  <div class="col-6 border-end">
                    <small class="text-muted d-block">${t('ai_fair_price')}</small>
                    <h3 class="fw-bold text-success mb-0">₹${typeof ctx.estimated_price === 'number' ? ctx.estimated_price.toFixed(2) : ctx.estimated_price}/kg</h3>
                    <small class="text-muted">Range: ₹${ctx.minimum_price} - ₹${ctx.maximum_price}</small>
                  </div>
                  <div class="col-6">
                    <small class="text-muted d-block">${t('ai_total_income')}</small>
                    <h3 class="fw-bold text-dark mb-0">₹${Math.round(ctx.estimated_total).toLocaleString()}</h3>
                    <small class="text-muted">for ${ctx.quantity} ${ctx.unit}</small>
                  </div>
                </div>
              </div>

              <div class="row g-2 mb-4">
                <div class="col-6">
                  <div class="p-2 border rounded bg-white">
                    <span class="text-muted small d-block">${t('ai_market_demand')}</span>
                    <span class="badge bg-success bg-opacity-10 text-success fw-bold">
                      <i class="fa-solid fa-arrow-trend-up me-1"></i> ${ctx.market_demand || 'High'}
                    </span>
                  </div>
                </div>
                <div class="col-6">
                  <div class="p-2 border rounded bg-white">
                    <span class="text-muted small d-block">${t('ai_price_trend')}</span>
                    <span class="badge bg-primary bg-opacity-10 text-primary fw-bold">
                      <i class="fa-solid fa-arrow-up-right-dots me-1"></i> ${ctx.trend || 'Increasing'}
                    </span>
                  </div>
                </div>
              </div>

              <div class="d-grid gap-2">
                <button class="btn btn-agri btn-lg py-2" onclick="Store.setView('buyer_matching', ${JSON.stringify(ctx).replace(/"/g, '&quot;')})">
                  <i class="fa-solid fa-map-location-dot me-2"></i> ${t('ai_find_buyers')}
                </button>
                <button class="btn btn-outline-secondary" onclick="Store.setView('price_compare', ${JSON.stringify(ctx).replace(/"/g, '&quot;')})">
                  <i class="fa-solid fa-chart-column me-2"></i> ${t('ai_compare_quotes')}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Suggested Value-Added Applications -->
        <div class="card card-soft p-4 mb-4">
          <div class="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div>
              <h5 class="fw-bold text-dark mb-1">
                <i class="fa-solid fa-recycle text-success me-2"></i> ${t('ai_recommended_apps')}
              </h5>
              <p class="text-muted small mb-0">AI identified the following commercial reuse pathways suited for ${ctx.waste_type}:</p>
            </div>
            <span class="badge bg-light text-muted border">${apps.length} Applications Suggested</span>
          </div>

          <div class="row g-3">
            ${apps.map((app, idx) => `
              <div class="col-md-6">
                <div class="app-use-card h-100">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <h6 class="fw-bold text-dark mb-0">
                      <span class="badge bg-success me-2">${idx + 1}</span>${app.application}
                    </h6>
                    <span class="badge bg-success bg-opacity-10 text-success fw-bold small">${app.value_potential || 'High Value'}</span>
                  </div>
                  <p class="text-muted small mb-2">${app.description}</p>
                  <div class="d-flex flex-wrap gap-1">
                    <small class="text-muted fw-semibold me-1">Target Industries:</small>
                    ${(app.suitable_industries || []).map(ind => `
                      <span class="badge bg-light text-dark border small">${ind}</span>
                    `).join('')}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  }
};
