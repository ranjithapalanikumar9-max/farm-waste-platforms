/**
 * FarmWaste AI - Land Analysis & Crop Recommendation Component
 */
const LandAnalysisComponent = {
  selectedFile: null,
  previewUrl: null,
  analysisData: null,
  recommendedCrops: [],

  render() {
    return `
      <div class="container py-2" style="max-width: 960px;">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <div class="badge bg-success bg-opacity-10 text-success px-3 py-1 rounded-pill mb-1">
              <i class="fa-solid fa-seedling me-1"></i> Agronomic Soil & Crop Intelligence
            </div>
            <h3 class="fw-bold text-dark mb-0">${t('land_title')}</h3>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="Store.setView('dashboard')">
            <i class="fa-solid fa-arrow-left me-1"></i> ${t('nav_dashboard')}
          </button>
        </div>

        <!-- Input & Upload Card -->
        <div class="card card-soft p-4 mb-4">
          <form id="land-analysis-form" onsubmit="LandAnalysisComponent.handleAnalyze(event)">
            
            <div class="row g-4 mb-3">
              <!-- Left: Photo Upload -->
              <div class="col-md-5">
                <label class="form-label fw-bold small text-dark">Farmland / Soil Photo</label>
                <div class="upload-dropzone p-4" onclick="document.getElementById('land-image-input').click()" style="min-height: 180px;">
                  <div id="land-empty-state">
                    <i class="fa-solid fa-mountain-sun text-success fs-1 mb-2"></i>
                    <h6 class="fw-bold text-dark mb-1">Upload Farmland Photo</h6>
                    <small class="text-muted">Analyzes soil color, texture & vegetation</small>
                  </div>
                  <div id="land-preview-state" class="d-none">
                    <img id="land-preview-img" src="" alt="Land Preview" class="preview-image-box mb-2" style="max-height: 160px;">
                    <div><span class="badge bg-success py-1 px-2">Photo Attached</span></div>
                  </div>
                  <input type="file" id="land-image-input" class="d-none" accept="image/jpeg,image/png,image/webp" onchange="LandAnalysisComponent.handleFileSelected(event)">
                </div>
              </div>

              <!-- Right: Soil & Water Parameters -->
              <div class="col-md-7">
                <div class="row g-2 mb-2">
                  <div class="col-6">
                    <label class="form-label small fw-bold">${t('land_soil_type')}</label>
                    <select id="land-soil-type" class="form-select">
                      <option value="Loamy Soil" selected>Loamy Soil</option>
                      <option value="Clay Soil">Clay Soil</option>
                      <option value="Sandy Soil">Sandy Soil</option>
                      <option value="Black Soil">Black Soil</option>
                      <option value="Red Soil">Red Soil</option>
                    </select>
                  </div>
                  <div class="col-6">
                    <label class="form-label small fw-bold">${t('land_moisture')}</label>
                    <select id="land-moisture" class="form-select">
                      <option value="Medium" selected>Medium</option>
                      <option value="High">High</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div class="row g-2 mb-2">
                  <div class="col-6">
                    <label class="form-label small fw-bold">${t('land_water_avail')}</label>
                    <select id="land-water" class="form-select">
                      <option value="Good" selected>Good (Canal / Borewell)</option>
                      <option value="Moderate">Moderate (Seasonal Well)</option>
                      <option value="Scanty">Scanty / Rainfed</option>
                    </select>
                  </div>
                  <div class="col-6">
                    <label class="form-label small fw-bold">Field Location</label>
                    <input type="text" id="land-location" class="form-control" value="Virudhunagar Block, Tamil Nadu">
                  </div>
                </div>

                <div class="row g-2">
                  <div class="col-6">
                    <label class="form-label small">Soil pH (Optional)</label>
                    <input type="number" id="land-ph" class="form-control form-control-sm" value="6.8" step="0.1">
                  </div>
                  <div class="col-6">
                    <label class="form-label small">Avg Temp (Optional)</label>
                    <input type="text" id="land-temp" class="form-control form-control-sm" value="28°C">
                  </div>
                </div>
              </div>
            </div>

            <div class="text-end pt-3 border-top">
              <button type="submit" class="btn btn-agri btn-lg px-4" id="btn-analyze-land">
                <i class="fa-solid fa-wand-magic-sparkles me-2"></i> ${t('land_btn_analyze')}
              </button>
            </div>

          </form>
        </div>

        <!-- Analysis Results Container (Initially populated with benchmark values) -->
        <div id="land-results-container">
          ${this.renderResultsMarkup(this.getDemoBenchmarkResults())}
        </div>

      </div>
    `;
  },

  handleFileSelected(e) {
    const file = e.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (ev) => {
        this.previewUrl = ev.target.result;
        const empty = document.getElementById("land-empty-state");
        const prev = document.getElementById("land-preview-state");
        const img = document.getElementById("land-preview-img");
        if (empty && prev && img) {
          img.src = this.previewUrl;
          empty.classList.add("d-none");
          prev.classList.remove("d-none");
        }
      };
      reader.readAsDataURL(file);
    }
  },

  getDemoBenchmarkResults() {
    return {
      analysis: {
        soil_type: "Loamy Soil",
        moisture: "Medium",
        water_availability: "Good",
        climate_suitability: "Highly fertile, balanced aeration and moisture retention. Suitable for rice, maize, groundnut, and vegetables.",
        soil_ph: 6.8,
        nitrogen_status: "Adequate (280 kg/ha)",
        phosphorus_status: "High (24 kg/ha)",
        potassium_status: "Medium (190 kg/ha)",
        organic_matter: "2.4%"
      },
      crops: [
        {
          crop_name: "Rice",
          expected_yield: "4.5 tons/acre",
          water_requirement: "High",
          harvest_duration: 120,
          market_price: 28.00,
          profit_estimate: 48500.00,
          suitability_score: 96,
          is_top_choice: true,
          description: "High market liquidity and stable MSP support with active government procurement mandis."
        },
        {
          crop_name: "Maize",
          expected_yield: "3.8 tons/acre",
          water_requirement: "Medium",
          harvest_duration: 100,
          market_price: 24.50,
          profit_estimate: 41200.00,
          suitability_score: 92,
          description: "High industrial demand for cattle fodder and starch processing industries."
        },
        {
          crop_name: "Millet",
          expected_yield: "2.2 tons/acre",
          water_requirement: "Low",
          harvest_duration: 80,
          market_price: 34.00,
          profit_estimate: 36000.00,
          suitability_score: 88,
          description: "Drought resilient superfood crop with minimal fertilizer cost and rapid 80-day cycle."
        },
        {
          crop_name: "Groundnut",
          expected_yield: "2.0 tons/acre",
          water_requirement: "Medium",
          harvest_duration: 110,
          market_price: 62.00,
          profit_estimate: 52000.00,
          suitability_score: 90,
          description: "High cash value oilseed that naturally fixes atmospheric nitrogen into soil."
        }
      ]
    };
  },

  renderResultsMarkup(data) {
    const a = data.analysis;
    const crops = data.crops || [];

    return `
      <div class="card card-soft p-4 mb-4 border-2 border-primary-green">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <span class="badge bg-success mb-1">AI Diagnostics Summary</span>
            <h4 class="fw-bold text-dark mb-0">Land Diagnostics & Soil Profile</h4>
          </div>
          <button class="btn btn-outline-primary btn-sm" onclick="Store.setView('crop_prices', { crop: 'Rice' })">
            <i class="fa-solid fa-chart-column me-1"></i> Compare Crop Prices
          </button>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-6 col-md-3">
            <div class="p-3 bg-light rounded-3 border text-center">
              <span class="text-muted small d-block">${t('land_soil_type')}</span>
              <h5 class="fw-bold text-success mb-0">${a.soil_type}</h5>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="p-3 bg-light rounded-3 border text-center">
              <span class="text-muted small d-block">${t('land_moisture')}</span>
              <h5 class="fw-bold text-primary mb-0">${a.moisture}</h5>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="p-3 bg-light rounded-3 border text-center">
              <span class="text-muted small d-block">${t('land_water_avail')}</span>
              <h5 class="fw-bold text-teal mb-0">${a.water_availability}</h5>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="p-3 bg-light rounded-3 border text-center">
              <span class="text-muted small d-block">Soil pH</span>
              <h5 class="fw-bold text-warning mb-0">${a.soil_ph || 6.8}</h5>
            </div>
          </div>
        </div>

        <div class="p-3 bg-white rounded-3 border">
          <span class="fw-bold text-dark small d-block mb-1"><i class="fa-solid fa-cloud-sun text-warning me-1"></i> Climate & Agro-Ecological Suitability:</span>
          <p class="text-muted small mb-0">${a.climate_suitability}</p>
        </div>
      </div>

      <!-- Recommended Crops Grid -->
      <div class="mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h4 class="fw-bold text-dark mb-0">${t('land_rec_crops')}</h4>
            <p class="text-muted small mb-0">Agronomically optimized crops tailored to your soil texture and water capacity</p>
          </div>
        </div>

        <div class="row g-3">
          ${crops.map((c, idx) => `
            <div class="col-md-6 col-lg-3">
              <div class="card card-soft p-3 h-100 ${c.is_top_choice ? 'border-2 border-success bg-success bg-opacity-10' : ''}">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <h5 class="fw-bold text-dark mb-0">${idx + 1}. ${c.crop_name}</h5>
                  ${c.is_top_choice ? '<span class="badge bg-success">Top Choice</span>' : ''}
                </div>

                <div class="p-2 bg-white rounded-2 border mb-3 small">
                  <div class="d-flex justify-content-between py-1 border-bottom">
                    <span class="text-muted">${t('land_exp_yield')}:</span>
                    <span class="fw-bold text-dark">${c.expected_yield}</span>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom">
                    <span class="text-muted">${t('land_water_need')}:</span>
                    <span class="fw-semibold text-primary">${c.water_requirement}</span>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom">
                    <span class="text-muted">${t('land_duration')}:</span>
                    <span class="fw-semibold text-dark">${c.harvest_duration} days</span>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom">
                    <span class="text-muted">${t('land_mkt_price')}:</span>
                    <span class="fw-bold text-success">₹${c.market_price.toFixed(2)}/kg</span>
                  </div>
                  <div class="d-flex justify-content-between py-1">
                    <span class="text-muted">${t('land_est_profit')}:</span>
                    <span class="fw-bold text-success fs-6">₹${c.profit_estimate.toLocaleString()}</span>
                  </div>
                </div>

                <button class="btn btn-sm btn-agri w-100 mt-auto" onclick="Store.setView('crop_prices', { crop: '${c.crop_name}' })">
                  <i class="fa-solid fa-chart-column me-1"></i> Compare Prices
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  async handleAnalyze(e) {
    e.preventDefault();
    const btn = document.getElementById("btn-analyze-land");
    if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Analyzing Land...`;

    try {
      const soilType = document.getElementById("land-soil-type").value;
      const moisture = document.getElementById("land-moisture").value;
      const water = document.getElementById("land-water").value;
      const location = document.getElementById("land-location").value;

      let res;
      if (this.selectedFile) {
        const fd = new FormData();
        fd.append("image", this.selectedFile);
        fd.append("soil_type", soilType);
        fd.append("moisture", moisture);
        fd.append("water_availability", water);
        fd.append("location", location);
        res = await API.analyzeLand(fd);
      } else {
        res = await API.analyzeLand({
          soil_type: soilType,
          moisture: moisture,
          water_availability: water,
          location: location
        });
      }

      if (res.success) {
        App.showToast("Land analysis & crop recommendations ready!", "success");
        const container = document.getElementById("land-results-container");
        if (container) {
          container.innerHTML = this.renderResultsMarkup({
            analysis: res.analysis,
            crops: res.recommended_crops
          });
        }
      }
    } catch (err) {
      App.showToast(err.message || "Failed to analyze land", "danger");
    } finally {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles me-2"></i> Analyze Land`;
    }
  }
};
