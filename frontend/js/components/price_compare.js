/**
 * FarmWaste AI - Waste Price Comparison & Charts Component
 */
const PriceCompareComponent = {
  barChart: null,
  trendChart: null,
  selectedWasteType: "Rice Straw",

  render() {
    setTimeout(() => this.initChartsAndData(), 20);

    const ctx = Store.currentListingContext || { waste_type: "Rice Straw" };
    this.selectedWasteType = ctx.waste_type || "Rice Straw";

    return `
      <div class="container py-2">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 class="fw-bold text-dark mb-1">Waste Price Comparison</h3>
            <p class="text-muted small mb-0">Compare competitive pricing offered by regional industrial processors for agricultural biomass.</p>
          </div>
          <div class="d-flex align-items-center gap-2">
            <label class="small fw-bold text-dark">Waste Type:</label>
            <select id="compare-waste-type" class="form-select form-select-sm" style="width: 180px;" onchange="PriceCompareComponent.onWasteChange(this.value)">
              <option value="Rice Straw" ${this.selectedWasteType === 'Rice Straw' ? 'selected' : ''}>Rice Straw</option>
              <option value="Coconut Husk" ${this.selectedWasteType === 'Coconut Husk' ? 'selected' : ''}>Coconut Husk</option>
              <option value="Sugarcane Waste" ${this.selectedWasteType === 'Sugarcane Waste' ? 'selected' : ''}>Sugarcane Waste</option>
              <option value="Vegetable Waste" ${this.selectedWasteType === 'Vegetable Waste' ? 'selected' : ''}>Vegetable Waste</option>
              <option value="Corn Waste" ${this.selectedWasteType === 'Corn Waste' ? 'selected' : ''}>Corn Waste</option>
              <option value="Cotton Waste" ${this.selectedWasteType === 'Cotton Waste' ? 'selected' : ''}>Cotton Waste</option>
            </select>
          </div>
        </div>

        <!-- Summary Highlights -->
        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <div class="stat-card border-success">
              <div class="stat-icon green"><i class="fa-solid fa-arrow-up-right-dots"></i></div>
              <div>
                <span class="text-muted small d-block">Highest Quote</span>
                <h4 class="fw-bold text-success mb-0" id="high-price-val">₹4.10/kg</h4>
                <small class="text-muted" id="high-buyer-name">Green Biofuel Industries</small>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="stat-card border-warning">
              <div class="stat-icon amber"><i class="fa-solid fa-award"></i></div>
              <div>
                <span class="text-muted small d-block">Recommended Buyer</span>
                <h4 class="fw-bold text-dark mb-0" id="rec-buyer-val">₹3.80/kg</h4>
                <small class="text-success fw-semibold" id="rec-buyer-name">ABC Cattle Feed (Optimal 5km Distance)</small>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="stat-card border-secondary">
              <div class="stat-icon blue"><i class="fa-solid fa-scale-balanced"></i></div>
              <div>
                <span class="text-muted small d-block">Market Average</span>
                <h4 class="fw-bold text-primary mb-0" id="avg-price-val">₹3.70/kg</h4>
                <small class="text-muted" id="low-price-val">Lowest: ₹3.20/kg</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Comparison Table -->
        <div class="card card-soft mb-4">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="fw-bold mb-0 text-dark"><i class="fa-solid fa-table-list text-primary me-2"></i> Buyer Quotes & Procurement Details</h5>
            <span class="badge bg-light text-muted border">Live Market Quotes</span>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Buyer Name</th>
                  <th>Industry Category</th>
                  <th>Distance</th>
                  <th>Offered Price</th>
                  <th>Market Demand</th>
                  <th>Price Trend</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>
              <tbody id="compare-table-body">
                <!-- Dynamically rendered -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Chart Visualizations -->
        <div class="row g-4">
          <div class="col-lg-7">
            <div class="card card-soft p-4 h-100">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-dark mb-0"><i class="fa-solid fa-chart-simple text-success me-2"></i> Price Comparison by Buyer (₹/kg)</h6>
                <span class="badge bg-success bg-opacity-10 text-success">Bar Chart</span>
              </div>
              <div style="height: 280px; position: relative;">
                <canvas id="priceBarChart"></canvas>
              </div>
            </div>
          </div>

          <div class="col-lg-5">
            <div class="card card-soft p-4 h-100">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold text-dark mb-0"><i class="fa-solid fa-chart-line text-primary me-2"></i> 6-Month Price Trend</h6>
                <span class="badge bg-primary bg-opacity-10 text-primary">Monthly Trend</span>
              </div>
              <div style="height: 280px; position: relative;">
                <canvas id="priceTrendChart"></canvas>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;
  },

  getQuotesForWaste(wasteType) {
    const dataCatalog = {
      "Rice Straw": [
        { name: "ABC Cattle Feed Corp", cat: "Cattle Feed Industry", dist: "5 km", price: 3.80, demand: "High", trend: "Increasing", isRec: true, buyerId: 5 },
        { name: "Green Biofuel Industries", cat: "Biofuel Industry", dist: "12 km", price: 4.10, demand: "High", trend: "Increasing", isHigh: true, buyerId: 4 },
        { name: "Eco Compost Center", cat: "Compost Producer", dist: "18 km", price: 3.20, demand: "Medium", trend: "Stable", isLow: true, buyerId: 6 },
        { name: "Green Paper Industries", cat: "Paper Industry", dist: "28 km", price: 3.70, demand: "Medium", trend: "Increasing", buyerId: 8 }
      ],
      "Coconut Husk": [
        { name: "Tamil Nadu Coir Products", cat: "Coir Industry", dist: "25 km", price: 5.20, demand: "High", trend: "Increasing", isRec: true, isHigh: true, buyerId: 7 },
        { name: "Eco Compost Center", cat: "Compost Producer", dist: "18 km", price: 4.50, demand: "Medium", trend: "Stable", buyerId: 6 },
        { name: "Green Biofuel Industries", cat: "Biofuel Industry", dist: "12 km", price: 4.80, demand: "High", trend: "Increasing", buyerId: 4 }
      ],
      "Sugarcane Waste": [
        { name: "Green Biofuel Industries", cat: "Biofuel Industry", dist: "12 km", price: 2.80, demand: "High", trend: "Stable", isRec: true, isHigh: true, buyerId: 4 },
        { name: "Eco Compost Center", cat: "Compost Producer", dist: "18 km", price: 2.50, demand: "Medium", trend: "Stable", isLow: true, buyerId: 6 },
        { name: "Green Paper Industries", cat: "Paper Industry", dist: "28 km", price: 2.70, demand: "Medium", trend: "Stable", buyerId: 8 }
      ],
      "Vegetable Waste": [
        { name: "Eco Compost Center", cat: "Compost Producer", dist: "18 km", price: 2.20, demand: "High", trend: "Increasing", isRec: true, isHigh: true, buyerId: 6 },
        { name: "ABC Cattle Feed Corp", cat: "Cattle Feed Industry", dist: "5 km", price: 2.10, demand: "Medium", trend: "Stable", buyerId: 5 },
        { name: "Local Biogas Cooperative", cat: "Biogas Plant", dist: "14 km", price: 1.80, demand: "Medium", trend: "Stable", isLow: true, buyerId: 4 }
      ]
    };

    return dataCatalog[wasteType] || dataCatalog["Rice Straw"];
  },

  onWasteChange(newType) {
    this.selectedWasteType = newType;
    this.initChartsAndData();
  },

  initChartsAndData() {
    const quotes = this.getQuotesForWaste(this.selectedWasteType);

    // Update Summary Values
    const prices = quotes.map(q => q.price);
    const maxP = Math.max(...prices);
    const minP = Math.min(...prices);
    const avgP = (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2);
    const highBuyer = quotes.find(q => q.price === maxP);
    const recBuyer = quotes.find(q => q.isRec) || highBuyer;

    const highEl = document.getElementById("high-price-val");
    const highBEl = document.getElementById("high-buyer-name");
    const recEl = document.getElementById("rec-buyer-val");
    const recBEl = document.getElementById("rec-buyer-name");
    const avgEl = document.getElementById("avg-price-val");
    const lowEl = document.getElementById("low-price-val");

    if (highEl) highEl.innerText = `₹${maxP.toFixed(2)}/kg`;
    if (highBEl) highBEl.innerText = highBuyer ? highBuyer.name : "";
    if (recEl) recEl.innerText = `₹${recBuyer.price.toFixed(2)}/kg`;
    if (recBEl) recBEl.innerText = `${recBuyer.name} (Recommended)`;
    if (avgEl) avgEl.innerText = `₹${avgP}/kg`;
    if (lowEl) lowEl.innerText = `Lowest: ₹${minP.toFixed(2)}/kg`;

    // Render Table
    const tbody = document.getElementById("compare-table-body");
    if (tbody) {
      tbody.innerHTML = quotes.map(q => {
        let badge = "";
        if (q.isRec) badge = `<span class="badge bg-success ms-2">Recommended</span>`;
        else if (q.price === maxP) badge = `<span class="badge bg-primary ms-2">Highest Price</span>`;
        else if (q.price === minP) badge = `<span class="badge bg-secondary ms-2">Lowest Price</span>`;

        return `
          <tr class="${q.isRec ? 'table-success bg-opacity-25' : ''}">
            <td>
              <span class="fw-bold text-dark">${q.name}</span>
              ${badge}
            </td>
            <td><span class="text-muted">${q.cat}</span></td>
            <td><span class="badge bg-light text-dark border"><i class="fa-solid fa-route me-1"></i>${q.dist}</span></td>
            <td><span class="fw-bold text-success fs-6">₹${q.price.toFixed(2)}/kg</span></td>
            <td><span class="badge ${q.demand === 'High' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'}">${q.demand}</span></td>
            <td><small class="text-muted"><i class="fa-solid fa-arrow-trend-up text-primary me-1"></i>${q.trend}</small></td>
            <td class="text-end">
              <button class="btn btn-sm btn-agri" onclick="Store.setView('buyer_matching')">
                <i class="fa-solid fa-handshake me-1"></i> Connect
              </button>
            </td>
          </tr>
        `;
      }).join("");
    }

    // Render Chart.js Bar Chart
    const barCtx = document.getElementById("priceBarChart");
    if (barCtx) {
      if (this.barChart) this.barChart.destroy();
      this.barChart = new Chart(barCtx, {
        type: "bar",
        data: {
          labels: quotes.map(q => q.name.split(" ")[0] + " " + (q.name.split(" ")[1] || "")),
          datasets: [{
            label: "Price (₹/kg)",
            data: quotes.map(q => q.price),
            backgroundColor: quotes.map(q => q.isRec ? "#16a34a" : (q.price === maxP ? "#0284c7" : "#94a3b8")),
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

    // Render Chart.js Trend Chart
    const trendCtx = document.getElementById("priceTrendChart");
    if (trendCtx) {
      if (this.trendChart) this.trendChart.destroy();
      this.trendChart = new Chart(trendCtx, {
        type: "line",
        data: {
          labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep"],
          datasets: [{
            label: `${this.selectedWasteType} (₹/kg)`,
            data: [3.10, 3.25, 3.30, 3.45, 3.60, 3.80],
            borderColor: "#16a34a",
            backgroundColor: "rgba(22, 163, 74, 0.1)",
            fill: true,
            tension: 0.35,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              ticks: { callback: v => '₹' + v }
            }
          }
        }
      });
    }
  }
};
