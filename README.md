# AI-Powered Rural Farm-Waste Exchange & Value Recovery Platform (FarmWaste AI)

[![Python](https://img.shields.io/badge/Python-3.8%2B-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Framework-Flask%203.0-green.svg)](https://flask.palletsprojects.com/)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn-orange.svg)](https://scikit-learn.org/)
[![Database](https://img.shields.io/badge/Database-MySQL%20%7C%20SQLite-blue.svg)](https://www.mysql.com/)
[![UI](https://img.shields.io/badge/Frontend-Bootstrap%205%20%2B%20Leaflet%20%2B%20Chart.js-teal.svg)](https://getbootstrap.com/)

An end-to-end full-stack agricultural circular economy platform designed to eliminate stubble burning and empower rural farmers to monetize crop residue. Built with modular AI image recognition, Scikit-learn price regression, multi-objective buyer matching with Leaflet GIS maps, automated offer negotiations, transaction ledgers, land analysis, and regional crop price comparison.

---

## 1. Key Features

- **AI Farm Waste Identification**: Recognizes 10+ agricultural residue varieties (Rice Straw, Coconut Husk, Sugarcane Bagasse, Cotton Waste, Vegetable Residue) from field images with confidence scoring.
- **Value-Added Reuse Suggestions**: Recommends commercial industrial applications for each waste category (Cattle Feed, Organic Compost, Clean Biofuel Pellets, Mushroom Substrate, Eco Paperboard).
- **ML Fair Market Value Estimation**: Scikit-learn regression model trained on seasonal Mandi pricing trends estimating fair ₹/kg unit prices and gross lot valuations.
- **Intelligent Nearby Buyer Matching & Map**: Multi-factor scoring engine evaluating waste compatibility, distance (Haversine formula), capacity requirements, offered price, and buyer ratings. Visualized on an interactive Leaflet / OpenStreetMap interface with distance filters.
- **Farmer-Buyer Negotiation & In-App Chat**: Submit quotes, negotiate terms, counter-offer, and finalize transactions with real-time in-app notification alerts.
- **Digital Transaction Ledger & Certificates**: Lifecycle state transitions (`Available` &rarr; `Buyer Contacted` &rarr; `Offer Accepted` &rarr; `Sold`) with printable verified trade certificates.
- **Farmland Soil Analysis**: Computer vision and agronomic parameter diagnostics identifying soil texture, moisture level, water availability, and pH status.
- **ML Crop Recommendation Engine**: Recommends optimal crops (Rice, Maize, Millet, Groundnut) with expected yields (tons/acre), water requirements, harvest durations, and net profit projections.
- **Regional Mandi Price Comparison**: Compares real-time commodity spot prices across regional market yards (Market A, Market B, Market C) highlighting the "Best Market to Sell".
- **Buyer & Admin Portals**: Dedicated procurement portal for biomass industries and central KPI analytics dashboard for platform administrators.

---

## 2. Technology Stack

- **Frontend**: Responsive Single-Page Architecture, HTML5, CSS3, ES6 JavaScript, Bootstrap 5.3, FontAwesome 6, Leaflet.js (OpenStreetMap with Google Maps fallback), Chart.js 4.4.
- **Backend**: Python 3.8+, Flask 3.0, Flask-CORS, Werkzeug, SQLAlchemy 2.0.
- **Machine Learning & Vision**: Scikit-Learn (Gradient Boosting & Decision Trees), NumPy, Pandas, Pillow (PIL image processing & feature extraction).
- **Database**: 
  - **Production**: MySQL (DDL schemas in `database/schema.sql` and `database/seed.sql`).
  - **Out-of-the-Box Local Fallback**: SQLite auto-initialization and auto-seeding engine ensuring zero setup hurdles.

---

## 3. Project Directory Structure

```
farm-waste-platform/
│
├── frontend/
│   ├── index.html                     # Main application shell
│   ├── css/
│   │   └── style.css                  # Agricultural theme, cards, maps, badges
│   └── js/
│       ├── api.js                     # REST API client with JWT handling
│       ├── store.js                   # Reactive state management store
│       ├── app.js                     # Main client router, navbar, and toasts
│       └── components/
│           ├── landing.js             # Hero, features, 6-step workflow, stats
│           ├── auth.js                # Login & Registration with demo pills
│           ├── farmer_dashboard.js    # Farmer statistics & listings table
│           ├── waste_upload.js        # File upload, preview, AI triggers
│           ├── ai_results.js          # Identification cards, confidence, ML valuation
│           ├── buyer_matching.js      # Leaflet map, radius filters, buyer cards
│           ├── price_compare.js       # Price comparison table & Chart.js charts
│           ├── land_analysis.js       # Farmland diagnostics & crop suggestions
│           ├── crop_prices.js         # Mandi market price comparison & advice
│           ├── buyer_dashboard.js     # Buyer procurement & offer management
│           ├── admin_dashboard.js     # Analytics KPI overview & crop price editor
│           └── profile_messages.js    # Profile editor, transactions & chat drawer
│
├── backend/
│   ├── app.py                         # Flask application & blueprint registration
│   ├── config.py                      # Environment config & DB resolver
│   ├── database.py                    # SQLAlchemy session & auto-seeding engine
│   ├── models.py                      # SQLAlchemy ORM definitions (13 tables)
│   ├── routes/
│   │   ├── auth_routes.py             # Register, Login, Logout, Profile
│   │   ├── waste_routes.py            # Waste listings CRUD
│   │   ├── ai_routes.py               # Waste identification & price estimation
│   │   ├── buyer_routes.py            # Buyer search & distance matching
│   │   ├── offer_routes.py            # Negotiation & offers
│   │   ├── message_routes.py          # Direct messaging
│   │   ├── transaction_routes.py      # Transactions & ledger
│   │   ├── land_crop_routes.py        # Land analysis & crop recommendation
│   │   ├── admin_routes.py            # Admin statistics & price controls
│   │   └── user_routes.py             # Notifications
│   ├── ai/                            # Modular AI algorithms
│   │   ├── waste_classifier.py        # Image recognition & suggested uses
│   │   ├── price_predictor.py         # Scikit-learn regression pricing model
│   │   ├── buyer_matcher.py           # Multi-criteria scoring & Haversine formula
│   │   ├── land_analyzer.py           # Soil & agronomic diagnostics
│   │   └── crop_recommender.py        # Decision Tree crop recommendation
│   ├── utils/
│   │   ├── auth_helpers.py            # Password hashing & JWT helpers
│   │   └── file_helpers.py            # Upload verification & demo assets
│   └── uploads/                       # Storage for uploaded farm photos
│
├── database/
│   ├── schema.sql                     # Full production MySQL DDL schema
│   └── seed.sql                       # Full production MySQL seed data
│
├── ai/                                # Root AI package aliases
│   ├── waste_classifier.py
│   ├── price_predictor.py
│   ├── buyer_matcher.py
│   ├── land_analyzer.py
│   └── crop_recommender.py
│
├── tests/
│   ├── test_all.py                    # Complete test suite (11 test cases)
│   └── run_tests.py                   # Automated test runner
│
├── requirements.txt                   # Python package dependencies
├── .env.example                       # Environment variables template
├── run.py                             # Root application launcher
└── README.md                          # Documentation
```

---

## 4. Installation & Setup Instructions

### Step 1: Clone or Navigate to the Project

```bash
cd C:\Users\ranji\.gemini\antigravity\scratch\farm-waste-platform
```

### Step 2: Set Up Python Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate on Windows PowerShell:
.\venv\Scripts\Activate.ps1

# (Or on Windows Command Prompt:)
.\venv\Scripts\activate.bat
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Environment Variables (Optional)

Copy `.env.example` to `.env`:

```bash
copy .env.example .env
```

---

## 5. Database Setup

### Out-of-the-Box (Zero-Config SQLite)
By default, FarmWaste AI **automatically creates and seeds** a local database (`backend/farm_waste_platform.db`) on your first run. No MySQL setup is needed to test all features immediately!

### Production MySQL Setup
To run with a dedicated MySQL database:

1. Open MySQL CLI or Workbench:
   ```sql
   CREATE DATABASE farm_waste_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Import Schema & Seed Data:
   ```bash
   mysql -u root -p farm_waste_platform < database/schema.sql
   mysql -u root -p farm_waste_platform < database/seed.sql
   ```

3. Update `.env`:
   ```env
   USE_MYSQL=true
   MYSQL_USER=root
   MYSQL_PASSWORD=your_mysql_password
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_DB=farm_waste_platform
   ```

---

## 6. Running the Application

Start the full-stack server:

```bash
python run.py
```

The server will initialize at:
**[http://127.0.0.1:5000](http://127.0.0.1:5000)**

---

## 7. Preloaded Demo Credentials

Use the fast 1-click login buttons on the landing page or enter these credentials:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Farmer** | `farmer@example.com` | `farmer123` | Ramesh Patel (Virudhunagar Farm Block A) |
| **Buyer** | `buyer@example.com` | `buyer123` | Green Biofuel Industries (Biomass Processor) |
| **Admin** | `admin@example.com` | `admin123` | System Administrator (Full Analytics & Controls) |

---

## 8. Guided Walkthrough Demo Flows

### Demo Flow 1: Farm Waste Recovery & Buyer Connection
1. Open `http://127.0.0.1:5000`.
2. Click **"Get Started"** or select **"Login as Farmer (Ramesh)"** from the top banner.
3. In the sidebar, click **"Upload Waste"**.
4. Select **"Rice Straw"**, quantity = `500 kg`, location = `Virudhunagar Farm Block A`.
5. Click **"Analyze with AI"**:
   - The AI identifies: **Rice Straw (94% Confidence)**.
   - Applications suggested: Cattle Feed, Organic Compost, Biofuel Pellets, Mushroom Cultivation, Paper Production.
   - ML Valuation estimates: **₹3.50/kg** &rarr; Gross Total: **₹1,750**.
6. Click **"Find Nearby Buyers"**:
   - The interactive Leaflet map centers on your farm and shows regional buyers.
   - **ABC Cattle Feed Corp** is highlighted as **"Best Match & Recommended"** (5 km, ₹3.80/kg).
7. Click **"Contact Buyer"** &rarr; **"Submit Offer"**.
8. Click **"Accept Offer & Complete Deal"** in the simulation dialog &rarr; The listing status updates to **Sold** and a verified transaction certificate is logged!

### Demo Flow 2: Farmland Diagnostics & Crop Recommendation
1. Click **"Land Analysis"** in the sidebar.
2. Select Soil Type = **Loamy Soil**, Moisture = **Medium**, Water = **Good**.
3. Click **"Analyze Land"**:
   - AI outputs soil diagnostics: pH 6.8, Adequate Nitrogen, High Phosphorus, Good Water Availability.
   - ML recommendations display 4 ranked crops:
     1. **Rice**: 4.5 tons/acre, 120 days, ₹28.00/kg, **₹48,500 profit**.
     2. **Maize**: 3.8 tons/acre, 100 days, ₹24.50/kg, **₹41,200 profit**.
     3. **Millet**: 2.2 tons/acre, 80 days, ₹34.00/kg, **₹36,000 profit**.
     4. **Groundnut**: 2.0 tons/acre, 110 days, ₹62.00/kg, **₹52,000 profit**.
4. Click **"Compare Prices"** next to Rice:
   - Compares regional Mandis: Market A (₹29/kg), Market B (₹38/kg), Market C (₹32/kg).
   - Highlights **"Best Market to Sell: Market B - Madurai Central APMC"** with interactive Chart.js visualizations!

---

## 9. Automated Testing

Run the automated test suite covering authentication, AI inference, ML pricing, buyer matching, offers, transactions, and crop advice:

```bash
python tests/run_tests.py
```

Expected result:
```
Ran 11 tests in 0.819s

OK
```

---

## 10. REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create farmer or buyer account |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT token |
| `GET` | `/api/auth/me` | Fetch authenticated profile with completion % |
| `POST` | `/api/ai/identify-waste` | AI computer vision residue identification |
| `POST` | `/api/waste/estimate-price`| Scikit-learn fair price regression |
| `GET` | `/api/waste` | Query waste listings |
| `POST` | `/api/waste` | Create waste listing with image upload |
| `GET` | `/api/buyers/match` | Multi-factor intelligent buyer matching |
| `POST` | `/api/offers` | Submit buyer or farmer quote |
| `PUT` | `/api/offers/:id` | Accept, reject, or counter-offer |
| `POST` | `/api/transactions` | Finalize transaction settlement |
| `POST` | `/api/land/analyze` | AI farmland soil diagnostics |
| `POST` | `/api/crop/recommend` | ML crop recommendation |
| `GET` | `/api/crop/price-comparison` | Mandi market comparison for selected crop |
| `GET` | `/api/admin/dashboard` | Admin analytics & distribution KPIs |

---

## 11. Future Roadmap

- **Mobile App Native Wrapper**: Packaging via Capacitor / React Native for offline field support.
- **Multilingual Voice Assistance**: Speech-to-text input in Tamil, Telugu, Hindi, and Kannada.
- **IoT Soil Sensor Integration**: Live telemetry from field moisture and N-P-K probes.
- **Logistics Route Optimization**: Bundled collection routing for rural transport cooperatives.
