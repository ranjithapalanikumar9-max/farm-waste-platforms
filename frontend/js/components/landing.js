/**
 * FarmWaste AI - Landing Page Component
 */
const LandingComponent = {
  render() {
    return `
      <!-- Hero Section -->
      <section class="py-5 text-center bg-white border-bottom position-relative overflow-hidden">
        <div class="container py-4 position-relative" style="z-index: 2;">
          <div class="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill mb-3 fw-semibold">
            <i class="fa-solid fa-leaf me-1"></i> ${t('app_subtitle')}
          </div>
          <h1 class="display-4 fw-bold text-dark mb-3">
            ${t('tagline')}
          </h1>
          <p class="lead text-muted mx-auto mb-4" style="max-width: 760px;">
            ${t('hero_sub')}
          </p>
          <div class="d-flex justify-content-center gap-3 flex-wrap">
            <button class="btn btn-agri btn-lg px-4" onclick="App.handleGetStarted()">
              <i class="fa-solid fa-rocket me-2"></i> ${t('get_started')}
            </button>
            <button class="btn btn-agri-outline btn-lg px-4" onclick="App.scrollToSection('how-it-works')">
              <i class="fa-solid fa-compass me-2"></i> ${t('explore_platform')}
            </button>
            <button class="btn btn-success btn-lg px-4 d-flex align-items-center gap-2 shadow-sm" onclick="ChatboxComponent.open()">
              <span style="font-size: 1.25rem;">🐾</span> ${t('bot_name')}
            </button>
          </div>

          <!-- Meet Moothy's Pet AI Companion Feature Box -->
          <div class="card card-soft p-3 mx-auto mt-4 text-start shadow-sm" style="max-width: 760px; background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border: 2px solid #86efac; border-radius: 16px;">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
              <div class="d-flex align-items-center gap-2">
                <div class="bg-success text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style="width: 38px; height: 38px; font-size: 1.3rem;">
                  🐾
                </div>
                <div>
                  <h6 class="fw-bold text-dark mb-0">${t('bot_name')} — ${t('bot_subtitle')}</h6>
                  <small class="text-success fw-semibold">● 8 Languages Supported • Multilingual Agricultural Advisor</small>
                </div>
              </div>
              <button class="btn btn-sm btn-success px-3 py-1 fw-bold rounded-pill shadow-sm" onclick="ChatboxComponent.open()">
                <i class="fa-solid fa-comments me-1"></i> Chat Now
              </button>
            </div>
            <p class="text-muted small mb-2">
              Ask Moothy's Pet about agricultural residue values, composting recipes, mandi prices, or verified buyers:
            </p>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-sm btn-outline-success bg-white py-1 px-2" style="font-size: 11.5px;" onclick="ChatboxComponent.open('${t('bot_chip_straw')}')">
                ${t('bot_chip_straw')}
              </button>
              <button class="btn btn-sm btn-outline-success bg-white py-1 px-2" style="font-size: 11.5px;" onclick="ChatboxComponent.open('${t('bot_chip_coconut')}')">
                ${t('bot_chip_coconut')}
              </button>
              <button class="btn btn-sm btn-outline-success bg-white py-1 px-2" style="font-size: 11.5px;" onclick="ChatboxComponent.open('${t('bot_chip_soil')}')">
                ${t('bot_chip_soil')}
              </button>
              <button class="btn btn-sm btn-outline-success bg-white py-1 px-2" style="font-size: 11.5px;" onclick="ChatboxComponent.open('${t('bot_chip_buyers')}')">
                ${t('bot_chip_buyers')}
              </button>
            </div>
          </div>

          <!-- Quick 1-Click Demo Login Pills -->
          <div class="card card-soft p-3 mx-auto mt-5 text-start" style="max-width: 720px; background: #f0fdf4; border-color: #86efac;">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
              <span class="fw-bold text-success"><i class="fa-solid fa-bolt me-1"></i> ${t('quick_demo_logins')}</span>
              <small class="text-muted">${t('demo_subtitle')}</small>
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-sm btn-outline-success bg-white" onclick="App.quickDemoLogin('farmer@example.com', 'farmer123')">
                <i class="fa-solid fa-user-gear me-1"></i> ${t('demo_farmer')}
              </button>
              <button class="btn btn-sm btn-outline-primary bg-white" onclick="App.quickDemoLogin('buyer@example.com', 'buyer123')">
                <i class="fa-solid fa-building me-1"></i> ${t('demo_buyer')}
              </button>
              <button class="btn btn-sm btn-outline-dark bg-white" onclick="App.quickDemoLogin('admin@example.com', 'admin123')">
                <i class="fa-solid fa-shield-halved me-1"></i> ${t('demo_admin')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Statistics Banner -->
      <section class="py-4 bg-light border-bottom">
        <div class="container">
          <div class="row g-3 text-center">
            <div class="col-6 col-md-4 col-lg-2-4">
              <div class="p-3 bg-white rounded-3 shadow-sm border">
                <h3 class="fw-bold text-primary-green mb-0">150+</h3>
                <small class="text-muted fw-semibold">Waste Listings</small>
              </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2-4">
              <div class="p-3 bg-white rounded-3 shadow-sm border">
                <h3 class="fw-bold text-primary-sky mb-0">420+</h3>
                <small class="text-muted fw-semibold">Farmers Connected</small>
              </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2-4">
              <div class="p-3 bg-white rounded-3 shadow-sm border">
                <h3 class="fw-bold text-primary-teal mb-0">65+</h3>
                <small class="text-muted fw-semibold">Verified Buyers</small>
              </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2-4">
              <div class="p-3 bg-white rounded-3 shadow-sm border">
                <h3 class="fw-bold text-warning mb-0">1,240</h3>
                <small class="text-muted fw-semibold">Tons Recovered</small>
              </div>
            </div>
            <div class="col-12 col-md-4 col-lg-2-4">
              <div class="p-3 bg-white rounded-3 shadow-sm border">
                <h3 class="fw-bold text-success mb-0">₹48.6 L</h3>
                <small class="text-muted fw-semibold">Income Generated</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- How It Works Section (6 Steps) -->
      <section id="how-it-works" class="py-5">
        <div class="container">
          <div class="text-center mb-5">
            <span class="text-primary-green fw-bold text-uppercase small">Simple & Transparent</span>
            <h2 class="fw-bold text-dark">How FarmWaste AI Works</h2>
            <p class="text-muted">Turn your residue into recurring agricultural income in six simple steps</p>
          </div>

          <div class="row g-4">
            <div class="col-md-4">
              <div class="stat-card h-100 flex-column text-center p-4">
                <div class="stat-icon green mb-3">
                  <i class="fa-solid fa-cloud-arrow-up"></i>
                </div>
                <h5 class="fw-bold">Step 1: Upload Waste</h5>
                <p class="text-muted small mb-0">Upload a photo of your field residue, enter approximate quantity, and pinpoint your village location.</p>
              </div>
            </div>

            <div class="col-md-4">
              <div class="stat-card h-100 flex-column text-center p-4">
                <div class="stat-icon blue mb-3">
                  <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>
                <h5 class="fw-bold">Step 2: AI Identifies Waste</h5>
                <p class="text-muted small mb-0">Our computer vision engine recognizes straw, husk, bagasse, or stalks with over 90% confidence.</p>
              </div>
            </div>

            <div class="col-md-4">
              <div class="stat-card h-100 flex-column text-center p-4">
                <div class="stat-icon purple mb-3">
                  <i class="fa-solid fa-lightbulb"></i>
                </div>
                <h5 class="fw-bold">Step 3: Get Reuse Suggestions</h5>
                <p class="text-muted small mb-0">Discover high-value commercial uses such as cattle feed, organic compost, biofuel pellets, and paper board.</p>
              </div>
            </div>

            <div class="col-md-4">
              <div class="stat-card h-100 flex-column text-center p-4">
                <div class="stat-icon amber mb-3">
                  <i class="fa-solid fa-chart-line"></i>
                </div>
                <h5 class="fw-bold">Step 4: Estimate Market Value</h5>
                <p class="text-muted small mb-0">Our Scikit-learn pricing model calculates real-time fair market price per kg and projected total earnings.</p>
              </div>
            </div>

            <div class="col-md-4">
              <div class="stat-card h-100 flex-column text-center p-4">
                <div class="stat-icon teal mb-3">
                  <i class="fa-solid fa-map-location-dot"></i>
                </div>
                <h5 class="fw-bold">Step 5: Find Nearby Buyers</h5>
                <p class="text-muted small mb-0">View verified industries on an interactive map, compare quotes, and discover the "Best Match" buyer.</p>
              </div>
            </div>

            <div class="col-md-4">
              <div class="stat-card h-100 flex-column text-center p-4">
                <div class="stat-icon green mb-3">
                  <i class="fa-solid fa-handshake"></i>
                </div>
                <h5 class="fw-bold">Step 6: Sell or Reuse</h5>
                <p class="text-muted small mb-0">Connect directly, finalize transaction terms, arrange pickup, and collect extra income while stopping burning.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Key Features Section (6 Cards) -->
      <section id="features" class="py-5 bg-white border-top border-bottom">
        <div class="container">
          <div class="text-center mb-5">
            <span class="text-primary-green fw-bold text-uppercase small">Platform Capabilities</span>
            <h2 class="fw-bold text-dark">Comprehensive Agricultural Intelligence</h2>
            <p class="text-muted">Built specially for rural farmers, agricultural cooperatives, and circular economy industries</p>
          </div>

          <div class="row g-4">
            <div class="col-md-6 col-lg-4">
              <div class="card card-soft p-4 h-100">
                <div class="text-primary-green fs-2 mb-3"><i class="fa-solid fa-brain"></i></div>
                <h5 class="fw-bold mb-2">1. AI Waste Identification</h5>
                <p class="text-muted small mb-3">Upload field photos to identify rice straw, coconut husks, sugarcane bagasse, and vegetable waste with confidence metrics.</p>
                <a href="javascript:void(0)" onclick="App.navigateToUpload()" class="text-primary-green fw-semibold small text-decoration-none">
                  Try Waste Analysis <i class="fa-solid fa-arrow-right ms-1"></i>
                </a>
              </div>
            </div>

            <div class="col-md-6 col-lg-4">
              <div class="card card-soft p-4 h-100">
                <div class="text-primary-teal fs-2 mb-3"><i class="fa-solid fa-indian-rupee-sign"></i></div>
                <h5 class="fw-bold mb-2">2. Waste Value Estimation</h5>
                <p class="text-muted small mb-3">ML regression trained on seasonal mandi prices calculates fair minimum, maximum, and expected ₹/kg earnings.</p>
                <a href="javascript:void(0)" onclick="App.navigateToUpload()" class="text-primary-teal fw-semibold small text-decoration-none">
                  Check Residue Value <i class="fa-solid fa-arrow-right ms-1"></i>
                </a>
              </div>
            </div>

            <div class="col-md-6 col-lg-4">
              <div class="card card-soft p-4 h-100">
                <div class="text-primary-sky fs-2 mb-3"><i class="fa-solid fa-location-crosshairs"></i></div>
                <h5 class="fw-bold mb-2">3. Nearby Buyer Matching</h5>
                <p class="text-muted small mb-3">Multi-objective scoring engine matches buyers by distance, quantity needs, offered price, and rating with Leaflet maps.</p>
                <a href="javascript:void(0)" onclick="App.navigateToView('buyer_matching')" class="text-primary-sky fw-semibold small text-decoration-none">
                  Explore Buyer Map <i class="fa-solid fa-arrow-right ms-1"></i>
                </a>
              </div>
            </div>

            <div class="col-md-6 col-lg-4">
              <div class="card card-soft p-4 h-100">
                <div class="text-success fs-2 mb-3"><i class="fa-solid fa-seedling"></i></div>
                <h5 class="fw-bold mb-2">4. Land & Crop Recommendation</h5>
                <p class="text-muted small mb-3">Analyze farmland soil texture, moisture, and water availability to receive ML-powered crop choices with profit projections.</p>
                <a href="javascript:void(0)" onclick="App.navigateToView('land_analysis')" class="text-success fw-semibold small text-decoration-none">
                  Start Land Analysis <i class="fa-solid fa-arrow-right ms-1"></i>
                </a>
              </div>
            </div>

            <div class="col-md-6 col-lg-4">
              <div class="card card-soft p-4 h-100">
                <div class="text-warning fs-2 mb-3"><i class="fa-solid fa-chart-column"></i></div>
                <h5 class="fw-bold mb-2">5. Crop Price Comparison</h5>
                <p class="text-muted small mb-3">Compare real-time mandi prices across regional markets and automatically identify the "Best Market to Sell".</p>
                <a href="javascript:void(0)" onclick="App.navigateToView('crop_prices')" class="text-warning fw-semibold small text-decoration-none">
                  Compare Mandi Prices <i class="fa-solid fa-arrow-right ms-1"></i>
                </a>
              </div>
            </div>

            <div class="col-md-6 col-lg-4">
              <div class="card card-soft p-4 h-100">
                <div class="text-primary fs-2 mb-3"><i class="fa-solid fa-recycle"></i></div>
                <h5 class="fw-bold mb-2">6. Sustainable Farming</h5>
                <p class="text-muted small mb-3">Eliminate harmful stubble burning, prevent air pollution, and generate circular wealth for rural communities.</p>
                <a href="javascript:void(0)" onclick="App.handleGetStarted()" class="text-primary fw-semibold small text-decoration-none">
                  Join The Movement <i class="fa-solid fa-arrow-right ms-1"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Bottom Call to Action -->
      <section class="py-5 bg-light text-center">
        <div class="container py-3">
          <h2 class="fw-bold mb-3">Ready to Convert Your Farm Residue into Cash?</h2>
          <p class="text-muted mx-auto mb-4" style="max-width: 600px;">
            Join hundreds of progressive farmers and industrial buyers recovering value from agricultural waste today.
          </p>
          <button class="btn btn-agri btn-lg px-5" onclick="App.handleGetStarted()">
            <i class="fa-solid fa-user-plus me-2"></i> Get Started Free
          </button>
        </div>
      </section>
    `;
  }
};
