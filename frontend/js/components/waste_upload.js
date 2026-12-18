/**
 * FarmWaste AI - Upload Farm Waste Component
 */
const WasteUploadComponent = {
  selectedFile: null,
  previewDataUrl: null,

  render() {
    this.selectedFile = null;
    this.previewDataUrl = null;

    return `
      <div class="container py-2" style="max-width: 880px;">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h3 class="fw-bold text-dark mb-1">${t('upload_title')}</h3>
            <p class="text-muted small mb-0">${t('upload_subtitle')}</p>
          </div>
          <button class="btn btn-sm btn-outline-secondary" onclick="Store.setView('dashboard')">
            <i class="fa-solid fa-arrow-left me-1"></i> ${t('nav_dashboard')}
          </button>
        </div>

        <div class="card card-soft p-4">
          <form id="upload-waste-form" onsubmit="WasteUploadComponent.handleFormSubmit(event)">
            
            <!-- Image Upload Section with Drag/Drop & Live Preview -->
            <div class="mb-4">
              <label class="form-label fw-bold text-dark mb-1">${t('upload_photo_label')}</label>
              <div class="upload-dropzone position-relative" id="waste-dropzone" onclick="document.getElementById('waste-image-input').click()">
                <div id="dropzone-empty-state">
                  <i class="fa-solid fa-cloud-arrow-up text-success fs-1 mb-2"></i>
                  <h6 class="fw-bold text-dark mb-1">${t('upload_photo_prompt')}</h6>
                  <p class="text-muted small mb-0">${t('upload_photo_formats')}</p>
                </div>
                
                <div id="dropzone-preview-state" class="d-none">
                  <img id="image-preview-img" src="" alt="Waste Preview" class="preview-image-box mb-2">
                  <div>
                    <span class="badge bg-success py-1 px-2"><i class="fa-solid fa-check me-1"></i> Image Ready</span>
                    <button type="button" class="btn btn-sm btn-link text-danger text-decoration-none" onclick="WasteUploadComponent.clearImage(event)">
                      <i class="fa-solid fa-trash me-1"></i> Change Image
                    </button>
                  </div>
                </div>
                
                <input type="file" id="waste-image-input" class="d-none" accept="image/jpeg,image/png,image/webp" onchange="WasteUploadComponent.handleFileSelected(event)">
              </div>
            </div>

            <!-- Waste Attributes -->
            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label fw-bold small text-dark">${t('upload_waste_type')}</label>
                <select id="waste-type-select" class="form-select py-2 fw-semibold" required onchange="WasteUploadComponent.onTypeChange(event)">
                  <option value="Rice Straw" selected>Rice Straw</option>
                  <option value="Straw">Straw</option>
                  <option value="Coconut Husk">Coconut Husk</option>
                  <option value="Coconut Waste">Coconut Waste</option>
                  <option value="Sugarcane Waste">Sugarcane Waste</option>
                  <option value="Vegetable Waste">Vegetable Waste</option>
                  <option value="Banana Waste">Banana Waste</option>
                  <option value="Corn Waste">Corn Waste</option>
                  <option value="Cotton Waste">Cotton Waste</option>
                  <option value="Other">Other Agricultural Biomass</option>
                </select>
                <small class="text-muted">Or let the AI identify it automatically from your photo</small>
              </div>

              <div class="col-md-4 col-sm-8">
                <label class="form-label fw-bold small text-dark">${t('upload_quantity')}</label>
                <div class="input-group">
                  <input type="number" id="waste-quantity" class="form-control py-2 fw-semibold" value="500" min="1" step="any" required>
                  <select id="waste-unit" class="form-select py-2" style="max-width: 100px;">
                    <option value="kg" selected>kg</option>
                    <option value="ton">ton</option>
                  </select>
                </div>
              </div>

              <div class="col-md-2 col-sm-4">
                <label class="form-label fw-bold small text-dark">${t('upload_quality')}</label>
                <select id="waste-quality" class="form-select py-2">
                  <option value="Standard" selected>Standard</option>
                  <option value="High">Premium / Dry</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>
            </div>

            <!-- Location & Harvest Info -->
            <div class="row g-3 mb-4">
              <div class="col-md-8">
                <label class="form-label fw-bold small text-dark">${t('upload_location')}</label>
                <div class="input-group">
                  <span class="input-group-text bg-white"><i class="fa-solid fa-location-dot text-danger"></i></span>
                  <input type="text" id="waste-location" class="form-control py-2" value="${Store.user ? Store.user.location : 'Virudhunagar Farm Block A, Tamil Nadu'}" required>
                  <button class="btn btn-outline-secondary" type="button" onclick="WasteUploadComponent.detectLocation()">
                    <i class="fa-solid fa-crosshairs me-1"></i> ${t('upload_detect_loc')}
                  </button>
                </div>
                <input type="hidden" id="waste-lat" value="9.5872">
                <input type="hidden" id="waste-lon" value="77.9575">
              </div>

              <div class="col-md-4">
                <label class="form-label fw-bold small text-dark">${t('upload_harvest_date')}</label>
                <input type="date" id="waste-harvest-date" class="form-control py-2" value="${new Date().toISOString().split('T')[0]}">
              </div>
            </div>

            <div class="mb-4">
              <label class="form-label fw-bold small text-dark">${t('upload_desc')}</label>
              <textarea id="waste-description" class="form-control" rows="2" placeholder="e.g. Freshly bundled paddy straw, stored dry under shelter, moisture content < 12%."></textarea>
            </div>

            <!-- Action Buttons -->
            <div class="d-flex gap-3 flex-wrap justify-content-between pt-3 border-top">
              <button type="button" class="btn btn-agri btn-lg px-4" id="btn-analyze-ai" onclick="WasteUploadComponent.analyzeWithAI()">
                <i class="fa-solid fa-wand-magic-sparkles me-2"></i> ${t('btn_analyze_ai')}
              </button>

              <div class="d-flex gap-2">
                <button type="button" class="btn btn-outline-secondary" onclick="Store.setView('dashboard')">
                  Cancel
                </button>
                <button type="submit" class="btn btn-agri-accent btn-lg px-4" id="btn-save-listing">
                  <i class="fa-solid fa-floppy-disk me-2"></i> ${t('btn_save_listing')}
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    `;
  },

  handleFileSelected(e) {
    const file = e.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (event) => {
        this.previewDataUrl = event.target.result;
        const emptyState = document.getElementById("dropzone-empty-state");
        const previewState = document.getElementById("dropzone-preview-state");
        const previewImg = document.getElementById("image-preview-img");
        
        if (emptyState && previewState && previewImg) {
          previewImg.src = this.previewDataUrl;
          emptyState.classList.add("d-none");
          previewState.classList.remove("d-none");
        }
      };
      reader.readAsDataURL(file);
    }
  },

  clearImage(e) {
    e.stopPropagation();
    this.selectedFile = null;
    this.previewDataUrl = null;
    const input = document.getElementById("waste-image-input");
    if (input) input.value = "";
    
    const emptyState = document.getElementById("dropzone-empty-state");
    const previewState = document.getElementById("dropzone-preview-state");
    if (emptyState && previewState) {
      emptyState.classList.remove("d-none");
      previewState.classList.add("d-none");
    }
  },

  onTypeChange(e) {
    // If no user photo uploaded, set demo preview
    if (!this.selectedFile) {
      const type = e.target.value;
      const mapping = {
        "Rice Straw": "/uploads/demo_ricestraw.jpg",
        "Coconut Husk": "/uploads/demo_coconuthusk.jpg",
        "Coconut Waste": "/uploads/demo_coconuthusk.jpg",
        "Sugarcane Waste": "/uploads/demo_sugarcane.jpg",
        "Vegetable Waste": "/uploads/demo_vegetable.jpg"
      };
      const img = mapping[type];
      if (img) {
        const previewState = document.getElementById("dropzone-preview-state");
        const emptyState = document.getElementById("dropzone-empty-state");
        const previewImg = document.getElementById("image-preview-img");
        if (previewImg && previewState && emptyState) {
          previewImg.src = img;
          emptyState.classList.add("d-none");
          previewState.classList.remove("d-none");
        }
      }
    }
  },

  detectLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          document.getElementById("waste-lat").value = pos.coords.latitude;
          document.getElementById("waste-lon").value = pos.coords.longitude;
          App.showToast("GPS coordinates detected successfully!", "success");
        },
        () => {
          App.showToast("Using default agricultural coordinates (Virudhunagar)", "info");
        }
      );
    }
  },

  async analyzeWithAI() {
    const btn = document.getElementById("btn-analyze-ai");
    if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Analyzing with AI...`;

    try {
      const wasteType = document.getElementById("waste-type-select").value;
      const quantity = parseFloat(document.getElementById("waste-quantity").value) || 500;
      const unit = document.getElementById("waste-unit").value;
      const location = document.getElementById("waste-location").value;
      const quality = document.getElementById("waste-quality").value;

      // 1. Identify waste
      let identifyRes;
      if (this.selectedFile) {
        const fd = new FormData();
        fd.append("image", this.selectedFile);
        fd.append("waste_hint", wasteType);
        identifyRes = await API.identifyWaste(fd);
      } else {
        identifyRes = await API.identifyWaste({ waste_type: wasteType });
      }

      // 2. Estimate Price
      const priceRes = await API.estimateWastePrice({
        waste_type: identifyRes.waste_type || wasteType,
        quantity: quantity,
        unit: unit,
        location: location,
        quality: quality,
        demand: "High"
      });

      const fullContext = {
        waste_type: identifyRes.waste_type || wasteType,
        confidence: identifyRes.confidence || 0.94,
        confidence_percent: identifyRes.confidence_percent || "94%",
        suggested_uses: identifyRes.suggested_uses || ["Cattle Feed", "Compost", "Biofuel"],
        detailed_applications: identifyRes.detailed_applications || [],
        quantity: quantity,
        unit: unit,
        location: location,
        latitude: parseFloat(document.getElementById("waste-lat").value) || 9.5872,
        longitude: parseFloat(document.getElementById("waste-lon").value) || 77.9575,
        estimated_price: priceRes.estimated_price || 3.50,
        estimated_total: priceRes.estimated_total || (3.50 * quantity),
        minimum_price: priceRes.minimum_price || 3.20,
        maximum_price: priceRes.maximum_price || 4.20,
        market_demand: priceRes.market_demand || "High",
        trend: priceRes.trend || "Increasing",
        image_preview: this.previewDataUrl || (document.getElementById("image-preview-img") ? document.getElementById("image-preview-img").src : "/uploads/demo_ricestraw.jpg")
      };

      Store.setListingContext(fullContext);
      Store.setAIResult(fullContext);
      App.showToast("AI analysis complete!", "success");
      Store.setView("ai_results", fullContext);

    } catch (err) {
      console.error(err);
      App.showToast(err.message || "AI Analysis failed", "danger");
    } finally {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles me-2"></i> Analyze with AI`;
    }
  },

  async handleFormSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById("btn-save-listing");
    if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Saving...`;

    try {
      const fd = new FormData();
      if (this.selectedFile) {
        fd.append("image", this.selectedFile);
      }
      fd.append("waste_type", document.getElementById("waste-type-select").value);
      fd.append("quantity", document.getElementById("waste-quantity").value);
      fd.append("unit", document.getElementById("waste-unit").value);
      fd.append("location", document.getElementById("waste-location").value);
      fd.append("latitude", document.getElementById("waste-lat").value);
      fd.append("longitude", document.getElementById("waste-lon").value);
      fd.append("description", document.getElementById("waste-description").value);
      fd.append("harvest_date", document.getElementById("waste-harvest-date").value);

      const res = await API.createWasteListing(fd);
      if (res.success) {
        App.showToast("Listing created and AI analysis generated!", "success");
        Store.setListingContext(res.listing);
        Store.setView("dashboard");
      }
    } catch (err) {
      App.showToast(err.message || "Failed to save listing", "danger");
    } finally {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-floppy-disk me-2"></i> Save Listing`;
    }
  }
};
