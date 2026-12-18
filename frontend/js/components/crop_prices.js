/**
 * FarmWaste AI - Crop Price Comparison & Mandi Market Analysis Component
 */
const CropPricesComponent = {
  selectedCrop: "Rice",
  chart: null,

  async loadMarketData() {
    try {
      const res = await API.compareCropPrices(this.selectedCrop);
      if (res.success) {
        this.renderMarketView(res);
      }
    } catch (e) {
      console.error(e);
      App.showToast("Failed to fetch mandi crop prices: " + e.message, "danger");
    }
  },

  render() {
    const ctx = Store.currentLandResult || {};
    this.selectedCrop = ctx.crop || "Rice";

    setTimeout(() => this.loadMarketData(), 20);

    return `
      <div class="container py-2" style="max-width: 960px;">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 class="fw-bold text-dark mb-1">${t('mandi_title')}</h3>
            <p class="text-muted small mb-0">${t('mandi_subtitle')}</p>
          </div>
          <div class="d-flex align-items-center gap-2">
            <label class="small fw-bold text-dark">Crop:</label>
            <select id="crop-selector" class="form-select form-select-sm" style="width: 170px;" onchange="CropPricesComponent.onCropChange(this.value)">
              <option value="Rice" ${this.selectedCrop === 'Rice' ? 'selected' : ''}>Rice / Paddy</option>
              <option value="Maize" ${this.selectedCrop === 'Maize' ? 'selected' : ''}>Maize</option>
              <option value="Millet" ${this.selectedCrop === 'Millet' ? 'selected' : ''}>Millet</option>
              <option value="Groundnut" ${this.selectedCrop === 'Groundnut' ? 'selected' : ''}>Groundnut</option>
              <option value="Cotton" ${this.selectedCrop === 'Cotton' ? 'selected' : ''}>Cotton</option>
              <option value="Sugarcane" ${this.selectedCrop === 'Sugarcane' ? 'selected' : ''}>Sugarcane</option>
              <option value="Vegetables" ${this.selectedCrop === 'Vegetables' ? 'selected' : ''}>Vegetables</option>
            </select>
          </div>
        </div>

        <div id="crop-market-content">
          <div class="text-center py-5 text-muted">
            <i class="fa-solid fa-spinner fa-spin me-2"></i> Loading regional mandi price trends...
          </div>
        </div>

      </div>
    `;
  },

  onCropChange(crop) {
    this.selectedCrop = crop;
    this.loadMarketData();
  },

  renderMarketView(data) {
    const container = document.getElementById("crop-market-content");
    if (!container) return;

    const s = data.summary;
    const markets = data.markets || [];

    container.innerHTML = `
      <!-- Highlight Cards -->
      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="card card-soft p-3 best-market-card h-100">
            <span class="best-market-badge"><i class="fa-solid fa-crown me-1"></i> ${t('mandi_best_market')}</span>
            <span class="text-muted small d-block">${t('mandi_best_market')}</span>
            <h4 class="fw-bold text-primary mb-1">${s.best_market_to_sell.split(" - ")[0]}</h4>
            <div class="d-flex align-items-baseline gap-2">
              <h3 class="fw-bold text-success mb-0">${s.highest_price_formatted}</h3>
              <small class="text-muted">(${s.best_market_to_sell.split(" - ")[1] || ''})</small>
            </div>
            <small class="text-success mt-2 d-block"><i class="fa-solid fa-circle-check me-1"></i> Highest net profitability for farmers</small>
          </div>
        </div>

        <div class="col-md-4">
          <div class="card card-soft p-3 h-100">
            <div class="stat-icon blue mb-2"><i class="fa-solid fa-scale-balanced"></i></div>
            <span class="text-muted small d-block">${t('mandi_avg_rate')}</span>
            <h3 class="fw-bold text-dark mb-1">${s.average_price_formatted}</h3>
            <small class="text-muted">Lowest recorded: <b class="text-danger">${s.lowest_price_formatted}</b></small>
          </div>
        </div>

        <div class="col-md-4">
          <div class="card card-soft p-3 h-100">
            <div class="stat-icon green mb-2"><i class="fa-solid fa-arrow-trend-up"></i></div>
            <span class="text-muted small d-block">Market Trend & Demand</span>
            <h4 class="fw-bold text-success mb-1">${t('mandi_demand_high')}</h4>
            <small class="text-muted">Favorable selling window with rising spot arrivals</small>
          </div>
        </div>
      </div>

      <!-- Regional Markets Table -->
      <div class="card card-soft mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="fa-solid fa-building-wheat text-success me-2"></i> Mandi Spot Rates for ${data.crop}
          </h5>
          <span class="badge bg-light text-dark border">Updated Daily</span>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Market Name</th>
                <th>Location / Yard</th>
                <th>Price / kg</th>
                <th>Price Trend</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              ${markets.map(m => {
                const isBest = m.is_best_market;
                return `
                  <tr class="${isBest ? 'table-success bg-opacity-25' : ''}">
                    <td>
                      <span class="fw-bold text-dark">${m.market_name}</span>
                      ${isBest ? '<span class="badge bg-primary ms-2">Best Market to Sell</span>' : ''}
                    </td>
                    <td><small class="text-muted"><i class="fa-solid fa-location-dot me-1 text-danger"></i>${m.location}</small></td>
                    <td><span class="fw-bold fs-6 ${isBest ? 'text-success' : 'text-dark'}">${m.price_formatted}</span></td>
                    <td>
                      <span class="badge ${m.trend === 'High' ? 'bg-success' : (m.trend === 'Medium' ? 'bg-warning text-dark' : 'bg-secondary')} px-2 py-1">
                        ${m.trend}
                      </span>
                    </td>
                    <td>
                      ${isBest 
                        ? '<span class="fw-bold text-success small"><i class="fa-solid fa-check-double me-1"></i> Recommended to Sell</span>' 
                        : '<span class="text-muted small">Alternate mandi option</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Chart Visualization -->
      <div class="card card-soft p-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold text-dark mb-0">
            <i class="fa-solid fa-chart-column text-primary me-2"></i> Market Price Comparison Chart (₹/kg)
          </h6>
          <span class="badge bg-primary bg-opacity-10 text-primary">Live Mandi Comparison</span>
        </div>
        <div style="height: 280px; position: relative;">
          <canvas id="cropMandiChart"></canvas>
        </div>
      </div>
    `;

    // Render Chart.js
    const canvas = document.getElementById("cropMandiChart");
    if (canvas) {
      if (this.chart) this.chart.destroy();
      this.chart = new Chart(canvas, {
        type: "bar",
        data: {
          labels: markets.map(m => m.market_name.split(" - ")[0]),
          datasets: [{
            label: `${data.crop} Price (₹/kg)`,
            data: markets.map(m => m.price_per_kg),
            backgroundColor: markets.map(m => m.is_best_market ? "#15803d" : "#0284c7"),
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: v => '₹' + v }
            }
          }
        }
      });
    }
  }
};
