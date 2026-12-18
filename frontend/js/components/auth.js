/**
 * FarmWaste AI - Authentication Component (Login / Register)
 */
const AuthComponent = {
  activeTab: "login", // "login" or "register"
  selectedRole: "farmer", // "farmer" or "buyer"

  render(tab = "login") {
    this.activeTab = tab;
    return `
      <div class="container py-5">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-6">
            <div class="card card-soft p-4 shadow-sm border">
              
              <!-- Tab Toggle -->
              <ul class="nav nav-pills nav-fill mb-4 p-1 bg-light rounded-3">
                <li class="nav-item">
                  <button class="nav-link ${this.activeTab === 'login' ? 'active bg-primary-green text-white' : 'text-muted'}" 
                          onclick="AuthComponent.switchTab('login')">
                    <i class="fa-solid fa-arrow-right-to-bracket me-1"></i> Sign In
                  </button>
                </li>
                <li class="nav-item">
                  <button class="nav-link ${this.activeTab === 'register' ? 'active bg-primary-green text-white' : 'text-muted'}" 
                          onclick="AuthComponent.switchTab('register')">
                    <i class="fa-solid fa-user-plus me-1"></i> Register New Account
                  </button>
                </li>
              </ul>

              ${this.activeTab === 'login' ? this.renderLoginForm() : this.renderRegisterForm()}

              <!-- 1-Click Demo Credentials Helper -->
              <div class="mt-4 pt-3 border-top text-center">
                <small class="text-muted d-block mb-2">Need quick test access? Choose a demo role below:</small>
                <div class="d-flex justify-content-center gap-2 flex-wrap">
                  <button type="button" class="btn btn-sm btn-outline-success" onclick="AuthComponent.fillDemo('farmer')">
                    <i class="fa-solid fa-tractor me-1"></i> Demo Farmer
                  </button>
                  <button type="button" class="btn btn-sm btn-outline-primary" onclick="AuthComponent.fillDemo('buyer')">
                    <i class="fa-solid fa-industry me-1"></i> Demo Buyer
                  </button>
                  <button type="button" class="btn btn-sm btn-outline-dark" onclick="AuthComponent.fillDemo('admin')">
                    <i class="fa-solid fa-shield me-1"></i> Demo Admin
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderLoginForm() {
    return `
      <form id="login-form" onsubmit="AuthComponent.handleLogin(event)">
        <h4 class="fw-bold mb-3 text-dark">Welcome Back</h4>
        <p class="text-muted small mb-4">Log in to manage your farm waste listings, buyer inquiries, or crop advice.</p>

        <div class="mb-3">
          <label class="form-label fw-semibold small">Email Address</label>
          <div class="input-group">
            <span class="input-group-text bg-white"><i class="fa-solid fa-envelope text-muted"></i></span>
            <input type="email" id="login-email" class="form-control" placeholder="name@example.com" required value="farmer@example.com">
          </div>
        </div>

        <div class="mb-4">
          <label class="form-label fw-semibold small">Password</label>
          <div class="input-group">
            <span class="input-group-text bg-white"><i class="fa-solid fa-lock text-muted"></i></span>
            <input type="password" id="login-password" class="form-control" placeholder="••••••••" required value="farmer123">
          </div>
        </div>

        <button type="submit" class="btn btn-agri w-100 py-2 fs-6">
          <i class="fa-solid fa-arrow-right-to-bracket me-2"></i> Log In to Dashboard
        </button>
      </form>
    `;
  },

  renderRegisterForm() {
    return `
      <form id="register-form" onsubmit="AuthComponent.handleRegister(event)">
        <h4 class="fw-bold mb-3 text-dark">Create Your Account</h4>
        <p class="text-muted small mb-3">Join the agricultural recovery platform as a farmer or buyer.</p>

        <!-- Role Selector -->
        <div class="mb-3">
          <label class="form-label fw-semibold small">I am registering as a:</label>
          <div class="row g-2">
            <div class="col-6">
              <div class="form-check card p-2 text-center h-100 ${this.selectedRole === 'farmer' ? 'border-success bg-success bg-opacity-10' : ''}" style="cursor:pointer" onclick="AuthComponent.selectRole('farmer')">
                <input class="form-check-input d-none" type="radio" name="reg-role" id="role-farmer" value="farmer" ${this.selectedRole === 'farmer' ? 'checked' : ''}>
                <label class="form-check-label w-100 cursor-pointer" for="role-farmer">
                  <i class="fa-solid fa-wheat-awn text-success fs-4 d-block mb-1"></i>
                  <span class="fw-bold text-dark d-block">Farmer</span>
                  <small class="text-muted">Sell / Reuse waste</small>
                </label>
              </div>
            </div>
            <div class="col-6">
              <div class="form-check card p-2 text-center h-100 ${this.selectedRole === 'buyer' ? 'border-primary bg-primary bg-opacity-10' : ''}" style="cursor:pointer" onclick="AuthComponent.selectRole('buyer')">
                <input class="form-check-input d-none" type="radio" name="reg-role" id="role-buyer" value="buyer" ${this.selectedRole === 'buyer' ? 'checked' : ''}>
                <label class="form-check-label w-100 cursor-pointer" for="role-buyer">
                  <i class="fa-solid fa-industry text-primary fs-4 d-block mb-1"></i>
                  <span class="fw-bold text-dark d-block">Buyer / Industry</span>
                  <small class="text-muted">Procure biomass</small>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="row g-2 mb-3">
          <div class="col-md-6">
            <label class="form-label fw-semibold small">Full Name</label>
            <input type="text" id="reg-name" class="form-control" placeholder="Ramesh Patel" required>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold small">Phone Number</label>
            <input type="tel" id="reg-phone" class="form-control" placeholder="+91 98450 12345" required>
          </div>
        </div>

        <div class="row g-2 mb-3">
          <div class="col-md-6">
            <label class="form-label fw-semibold small">Email Address</label>
            <input type="email" id="reg-email" class="form-control" placeholder="farmer@example.com" required>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold small">Password</label>
            <input type="password" id="reg-password" class="form-control" placeholder="••••••••" required>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label fw-semibold small">Location (Village / City / District)</label>
          <input type="text" id="reg-location" class="form-control" placeholder="Virudhunagar, Tamil Nadu" required>
        </div>

        <!-- Conditional Farmer Fields -->
        ${this.selectedRole === 'farmer' ? `
          <div class="p-3 bg-light rounded-3 border mb-3">
            <span class="fw-bold small text-success d-block mb-2"><i class="fa-solid fa-tractor me-1"></i> Farmer Details (Optional)</span>
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small">Farm Size</label>
                <input type="text" id="reg-farm-size" class="form-control form-control-sm" placeholder="e.g. 4 Acres">
              </div>
              <div class="col-6">
                <label class="form-label small">Soil Type</label>
                <select id="reg-soil-type" class="form-select form-select-sm">
                  <option value="Loamy Soil">Loamy Soil</option>
                  <option value="Clay Soil">Clay Soil</option>
                  <option value="Sandy Soil">Sandy Soil</option>
                  <option value="Black Soil">Black Soil</option>
                  <option value="Red Soil">Red Soil</option>
                </select>
              </div>
            </div>
          </div>
        ` : `
          <!-- Conditional Buyer Fields -->
          <div class="p-3 bg-light rounded-3 border mb-3">
            <span class="fw-bold small text-primary d-block mb-2"><i class="fa-solid fa-building me-1"></i> Buyer & Business Profile</span>
            <div class="mb-2">
              <label class="form-label small">Business / Enterprise Name</label>
              <input type="text" id="reg-biz-name" class="form-control form-control-sm" placeholder="e.g. Green Biofuel Industries" required>
            </div>
            <div class="row g-2 mb-2">
              <div class="col-6">
                <label class="form-label small">Business Type</label>
                <select id="reg-biz-type" class="form-select form-select-sm">
                  <option value="Biofuel Industry">Biofuel Industry</option>
                  <option value="Cattle Feed Industry">Cattle Feed Industry</option>
                  <option value="Compost Producer">Compost Producer</option>
                  <option value="Coir Industry">Coir Industry</option>
                  <option value="Paper Industry">Paper Industry</option>
                  <option value="Biogas Plant">Biogas Plant</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small">Waste Types Needed</label>
                <input type="text" id="reg-req-waste" class="form-control form-control-sm" placeholder="Rice Straw, Bagasse, Husks">
              </div>
            </div>
          </div>
        `}

        <button type="submit" class="btn btn-agri w-100 py-2 fs-6">
          <i class="fa-solid fa-check me-2"></i> Complete Registration
        </button>
      </form>
    `;
  },

  switchTab(tab) {
    this.activeTab = tab;
    App.render();
  },

  selectRole(role) {
    this.selectedRole = role;
    App.render();
  },

  fillDemo(role) {
    if (this.activeTab !== "login") {
      this.activeTab = "login";
      App.render();
    }
    setTimeout(() => {
      const emailInput = document.getElementById("login-email");
      const passInput = document.getElementById("login-password");
      if (role === "farmer") {
        emailInput.value = "farmer@example.com";
        passInput.value = "farmer123";
      } else if (role === "buyer") {
        emailInput.value = "buyer@example.com";
        passInput.value = "buyer123";
      } else if (role === "admin") {
        emailInput.value = "admin@example.com";
        passInput.value = "admin123";
      }
    }, 50);
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {
      App.showToast("Authenticating credentials...", "info");
      const res = await API.login(email, password);
      if (res.success) {
        API.setToken(res.token);
        Store.setUser(res.user);
        App.showToast(res.message || "Logged in successfully!", "success");
        
        if (res.user.role === "buyer") {
          Store.setView("buyer_dashboard");
        } else if (res.user.role === "admin") {
          Store.setView("admin_dashboard");
        } else {
          Store.setView("dashboard");
        }
      }
    } catch (err) {
      App.showToast(err.message || "Login failed. Check credentials.", "danger");
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById("reg-name").value.trim();
    const phone = document.getElementById("reg-phone").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const location = document.getElementById("reg-location").value.trim();

    const payload = {
      name, phone, email, password, location,
      role: this.selectedRole,
      latitude: 9.5872,
      longitude: 77.9575
    };

    if (this.selectedRole === "farmer") {
      const farmSize = document.getElementById("reg-farm-size");
      const soilType = document.getElementById("reg-soil-type");
      if (farmSize) payload.farm_size = farmSize.value;
      if (soilType) payload.soil_type = soilType.value;
    } else {
      const bizName = document.getElementById("reg-biz-name");
      const bizType = document.getElementById("reg-biz-type");
      const reqWaste = document.getElementById("reg-req-waste");
      if (bizName) payload.business_name = bizName.value;
      if (bizType) payload.business_type = bizType.value;
      if (reqWaste) payload.required_waste_types = reqWaste.value;
    }

    try {
      App.showToast("Creating account...", "info");
      const res = await API.register(payload);
      if (res.success) {
        API.setToken(res.token);
        Store.setUser(res.user);
        App.showToast("Registration completed! Welcome to FarmWaste AI.", "success");
        if (res.user.role === "buyer") {
          Store.setView("buyer_dashboard");
        } else {
          Store.setView("dashboard");
        }
      }
    } catch (err) {
      App.showToast(err.message || "Registration failed.", "danger");
    }
  }
};
