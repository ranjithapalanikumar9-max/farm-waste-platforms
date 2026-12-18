import os
import json
from datetime import datetime, date
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, scoped_session
from backend.config import Config
from backend.models import (
    Base, User, FarmerProfile, BuyerProfile, WasteListing,
    AIAnalysis, PriceEstimate, BuyerOffer, Message, Transaction,
    LandAnalysis, CropRecommendation, CropPrice, Notification
)

engine = create_engine(
    Config.SQLALCHEMY_DATABASE_URI,
    echo=False,
    connect_args={"check_same_thread": False} if "sqlite" in Config.SQLALCHEMY_DATABASE_URI else {}
)

SessionLocal = scoped_session(sessionmaker(autocommit=False, autoflush=False, bind=engine))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    # Ensure upload directory exists
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    
    # Create all tables if they don't exist
    Base.metadata.create_all(bind=engine)
    
    # Check if database is already seeded
    db = SessionLocal()
    try:
        user_count = db.query(User).count()
        if user_count == 0:
            print("[INFO] Database empty. Seeding demo users, buyers, crops, and listings...")
            seed_initial_data(db)
        else:
            print(f"[INFO] Database initialized with {user_count} existing users.")
    finally:
        db.close()

def seed_initial_data(db):
    # Passwords hashed with scrypt/werkzeug:
    # farmer123: scrypt:32768:8:1$Ki19hy8I7KdgZTDX$dfcd23aa9b1a1b3d30c294598fa68ba87872076022b71c553d77315aa31f60a0b2d024adcd0715f598a697a2cc9eed52fe9e6a8bd79c0c9081b056984c67e2b9
    # buyer123:  scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1
    # admin123:  scrypt:32768:8:1$YRgZFYLCyyL66tmT$b308ea6e4705fe848e05aec6ab10e089d0691d7dba99bed341b2917ac6056557af1047e464741a6c73fad8546316f9854639716089ba580cd798db7cc51e088d
    farmer_hash = "scrypt:32768:8:1$Ki19hy8I7KdgZTDX$dfcd23aa9b1a1b3d30c294598fa68ba87872076022b71c553d77315aa31f60a0b2d024adcd0715f598a697a2cc9eed52fe9e6a8bd79c0c9081b056984c67e2b9"
    buyer_hash  = "scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1"
    admin_hash  = "scrypt:32768:8:1$YRgZFYLCyyL66tmT$b308ea6e4705fe848e05aec6ab10e089d0691d7dba99bed341b2917ac6056557af1047e464741a6c73fad8546316f9854639716089ba580cd798db7cc51e088d"

    # 1. Farmers
    u_ramesh = User(name="Ramesh Patel", email="farmer@example.com", phone="+91 98450 12345", password_hash=farmer_hash, role="farmer", location="Virudhunagar, Tamil Nadu", latitude=9.5872, longitude=77.9575)
    u_kumar  = User(name="Kumar Sundaram", email="kumar@example.com", phone="+91 94432 54321", password_hash=farmer_hash, role="farmer", location="Madurai, Tamil Nadu", latitude=9.9252, longitude=78.1198)
    u_priya  = User(name="Priya Selvam", email="priya@example.com", phone="+91 97890 67890", password_hash=farmer_hash, role="farmer", location="Theni, Tamil Nadu", latitude=10.0104, longitude=77.4768)

    # 2. Buyers
    u_biofuel = User(name="Green Biofuel Industries", email="buyer@example.com", phone="+91 98840 11223", password_hash=buyer_hash, role="buyer", location="Sivakasi Industrial Estate", latitude=9.4533, longitude=77.7963)
    u_cattle  = User(name="ABC Cattle Feed Corp", email="abccattle@example.com", phone="+91 94441 22334", password_hash=buyer_hash, role="buyer", location="Virudhunagar Agro Hub", latitude=9.5780, longitude=77.9620)
    u_compost = User(name="Eco Compost Center", email="ecocompost@example.com", phone="+91 93600 33445", password_hash=buyer_hash, role="buyer", location="Aruppukottai Bypass", latitude=9.5100, longitude=78.0980)
    u_coir    = User(name="Tamil Nadu Coir Products", email="tncoir@example.com", phone="+91 99430 44556", password_hash=buyer_hash, role="buyer", location="Pollachi Coir Cluster", latitude=10.6609, longitude=77.0048)
    u_paper   = User(name="Green Paper Industries", email="greenpaper@example.com", phone="+91 91590 55667", password_hash=buyer_hash, role="buyer", location="Rajapalayam Paper Mills", latitude=9.4520, longitude=77.5540)

    # 3. Admin
    u_admin   = User(name="System Administrator", email="admin@example.com", phone="+91 99999 00000", password_hash=admin_hash, role="admin", location="Headquarters Central", latitude=9.5872, longitude=77.9575)

    db.add_all([u_ramesh, u_kumar, u_priya, u_biofuel, u_cattle, u_compost, u_coir, u_paper, u_admin])
    db.commit()

    # Profiles
    p1 = FarmerProfile(user_id=u_ramesh.id, farm_size="4.5 Acres", soil_type="Loamy Soil", water_availability="Canal Irrigation & Borewell")
    p2 = FarmerProfile(user_id=u_kumar.id, farm_size="6 Acres", soil_type="Clay Loam", water_availability="Borewell & Rainfed")
    p3 = FarmerProfile(user_id=u_priya.id, farm_size="3 Acres", soil_type="Red Soil", water_availability="River Canal")

    b1 = BuyerProfile(user_id=u_biofuel.id, business_name="Green Biofuel Industries", business_type="Biofuel Industry", description="Large scale biomass pelletizer and clean energy briquette producer.", latitude=9.4533, longitude=77.7963, rating=4.3, required_waste_types="Rice Straw, Sugarcane Waste, Cotton Waste")
    b2 = BuyerProfile(user_id=u_cattle.id, business_name="ABC Cattle Feed Corp", business_type="Cattle Feed Industry", description="Premium livestock nutrition and fodder processor with direct farm procurement.", latitude=9.5780, longitude=77.9620, rating=4.5, required_waste_types="Rice Straw, Corn Waste, Vegetable Waste")
    b3 = BuyerProfile(user_id=u_compost.id, business_name="Eco Compost Center", business_type="Compost Producer", description="Organic fertilizer processing plant producing compost and vermicompost.", latitude=9.5100, longitude=78.0980, rating=4.1, required_waste_types="Vegetable Waste, Sugarcane Waste, Banana Waste")
    b4 = BuyerProfile(user_id=u_coir.id, business_name="Tamil Nadu Coir Products", business_type="Coir Industry", description="Export grade coir pith, mattress fibers, and organic geo-textiles manufacturer.", latitude=10.6609, longitude=77.0048, rating=4.6, required_waste_types="Coconut Waste, Coconut Husk")
    b5 = BuyerProfile(user_id=u_paper.id, business_name="Green Paper Industries", business_type="Paper Industry", description="Recycled pulp and agricultural residue paper board manufacturing.", latitude=9.4520, longitude=77.5540, rating=4.2, required_waste_types="Rice Straw, Sugarcane Bagasse, Cotton Waste")

    db.add_all([p1, p2, p3, b1, b2, b3, b4, b5])
    db.commit()

    # Listings
    w1 = WasteListing(farmer_id=u_ramesh.id, waste_type="Rice Straw", quantity=500.0, unit="kg", image_path="/uploads/demo_ricestraw.jpg", location="Virudhunagar Farm Block A", latitude=9.5872, longitude=77.9575, description="Freshly harvested golden paddy straw, dry and bundled.", status="Available")
    w2 = WasteListing(farmer_id=u_ramesh.id, waste_type="Coconut Husk", quantity=1200.0, unit="kg", image_path="/uploads/demo_coconuthusk.jpg", location="Virudhunagar Coconut Grove", latitude=9.5890, longitude=77.9610, description="Sun dried coconut husks ready for fiber extraction or coir pith.", status="Buyer Contacted")
    w3 = WasteListing(farmer_id=u_kumar.id, waste_type="Sugarcane Waste", quantity=2500.0, unit="kg", image_path="/uploads/demo_sugarcane.jpg", location="Madurai Sugar Belt", latitude=9.9252, longitude=78.1198, description="Clean crushed sugarcane bagasse post milling.", status="Sold")
    w4 = WasteListing(farmer_id=u_priya.id, waste_type="Vegetable Waste", quantity=350.0, unit="kg", image_path="/uploads/demo_vegetable.jpg", location="Theni Vegetable Mandi", latitude=10.0104, longitude=77.4768, description="Sorted agricultural greens and tomato residue.", status="Available")

    db.add_all([w1, w2, w3, w4])
    db.commit()

    # AI Analysis
    ai1 = AIAnalysis(waste_listing_id=w1.id, detected_type="Rice Straw", confidence=0.94, suggested_uses=["Cattle Feed", "Compost", "Biofuel", "Mushroom Cultivation", "Paper Production"])
    ai2 = AIAnalysis(waste_listing_id=w2.id, detected_type="Coconut Husk", confidence=0.96, suggested_uses=["Coir Fiber", "Organic Compost", "Biofuel Briquettes", "Hydroponic Substrate"])
    ai3 = AIAnalysis(waste_listing_id=w3.id, detected_type="Sugarcane Waste", confidence=0.92, suggested_uses=["Bagasse Cogeneration", "Biofuel Pellets", "Organic Compost", "Paper Pulp"])
    ai4 = AIAnalysis(waste_listing_id=w4.id, detected_type="Vegetable Waste", confidence=0.89, suggested_uses=["Organic Compost", "Biogas Generation", "Animal Nutrition Mix"])

    # Price Estimates
    pe1 = PriceEstimate(waste_listing_id=w1.id, estimated_price=3.50, minimum_price=3.20, maximum_price=4.20, market_demand="High", trend="Increasing")
    pe2 = PriceEstimate(waste_listing_id=w2.id, estimated_price=4.80, minimum_price=4.20, maximum_price=5.50, market_demand="High", trend="Increasing")
    pe3 = PriceEstimate(waste_listing_id=w3.id, estimated_price=2.75, minimum_price=2.40, maximum_price=3.10, market_demand="Medium", trend="Stable")
    pe4 = PriceEstimate(waste_listing_id=w4.id, estimated_price=1.80, minimum_price=1.40, maximum_price=2.20, market_demand="Medium", trend="Increasing")

    # Offers
    o1 = BuyerOffer(waste_listing_id=w1.id, buyer_id=u_cattle.id, offered_price=3.80, quantity=500.0, message="We can arrange doorstep pickup tomorrow morning.", status="Pending")
    o2 = BuyerOffer(waste_listing_id=w1.id, buyer_id=u_biofuel.id, offered_price=4.10, quantity=500.0, message="Ready to buy full lot for biomass energy processing.", status="Pending")
    o3 = BuyerOffer(waste_listing_id=w2.id, buyer_id=u_coir.id, offered_price=5.00, quantity=1200.0, message="Excellent quality fiber requirement for coir export.", status="Accepted")
    o4 = BuyerOffer(waste_listing_id=w3.id, buyer_id=u_biofuel.id, offered_price=2.80, quantity=2500.0, message="Direct delivery to Sivakasi briquette plant.", status="Accepted")

    # Messages
    m1 = Message(sender_id=u_cattle.id, receiver_id=u_ramesh.id, listing_id=w1.id, message="Hello Ramesh, we saw your Rice Straw listing of 500 kg. Can we collect by truck on Wednesday?", is_read=True)
    m2 = Message(sender_id=u_ramesh.id, receiver_id=u_cattle.id, listing_id=w1.id, message="Yes ABC Cattle Feed, Wednesday 10 AM is perfect. The straw is dry and stacked in bundles.", is_read=True)
    m3 = Message(sender_id=u_coir.id, receiver_id=u_ramesh.id, listing_id=w2.id, message="Hi Ramesh, we accepted your coconut husk offer of 1200 kg at ₹5.00/kg.", is_read=False)

    # Transactions
    t1 = Transaction(listing_id=w3.id, farmer_id=u_kumar.id, buyer_id=u_biofuel.id, quantity=2500.0, price=2.80, total_amount=7000.0, status="Completed")

    # Land Analysis
    la1 = LandAnalysis(farmer_id=u_ramesh.id, soil_type="Loamy Soil", moisture="Medium", water_availability="Good", weather="Warm Temperate 28°C", analysis_result={"soil_ph": 6.8, "nitrogen": "Adequate", "phosphorus": "High", "potassium": "Medium", "organic_matter": "2.4%"})

    # Crop recommendations
    cr1 = CropRecommendation(farmer_id=u_ramesh.id, crop_name="Rice", expected_yield="4.5 tons/acre", water_requirement="High", harvest_duration=120, market_price=28.0, profit_estimate=48500.0)
    cr2 = CropRecommendation(farmer_id=u_ramesh.id, crop_name="Maize", expected_yield="3.8 tons/acre", water_requirement="Medium", harvest_duration=100, market_price=24.5, profit_estimate=41200.0)
    cr3 = CropRecommendation(farmer_id=u_ramesh.id, crop_name="Millet", expected_yield="2.2 tons/acre", water_requirement="Low", harvest_duration=80, market_price=34.0, profit_estimate=36000.0)
    cr4 = CropRecommendation(farmer_id=u_ramesh.id, crop_name="Groundnut", expected_yield="2.0 tons/acre", water_requirement="Medium", harvest_duration=110, market_price=62.0, profit_estimate=52000.0)

    # Crop Prices
    crops_data = [
        ("Rice", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 29.00, "Low"),
        ("Rice", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 38.00, "High"),
        ("Rice", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 32.00, "Medium"),

        ("Maize", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 22.00, "Medium"),
        ("Maize", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 26.50, "High"),
        ("Maize", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 24.00, "Medium"),

        ("Millet", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 31.00, "Low"),
        ("Millet", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 37.00, "High"),
        ("Millet", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 33.50, "Medium"),

        ("Groundnut", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 58.00, "Medium"),
        ("Groundnut", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 66.00, "High"),
        ("Groundnut", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 61.00, "Medium"),

        ("Cotton", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 72.00, "Medium"),
        ("Cotton", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 84.00, "High"),
        ("Cotton", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 77.00, "Medium"),

        ("Sugarcane", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 3.10, "Low"),
        ("Sugarcane", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 3.80, "High"),
        ("Sugarcane", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 3.40, "Medium"),

        ("Vegetables", "Market A - Virudhunagar Mandi", "Virudhunagar Market Yard", 24.00, "Low"),
        ("Vegetables", "Market B - Madurai Central APMC", "Madurai Agri Trade Center", 32.00, "High"),
        ("Vegetables", "Market C - Sivakasi Regulated Market", "Sivakasi Grain Yard", 28.00, "Medium"),
    ]
    crop_price_objs = [
        CropPrice(crop_name=c[0], market_name=c[1], location=c[2], price_per_kg=c[3], trend=c[4], date=date.today())
        for c in crops_data
    ]

    # Notifications
    n1 = Notification(user_id=u_ramesh.id, title="New Buyer Matched", message="Green Biofuel Industries matched your Rice Straw listing (500 kg).", is_read=False)
    n2 = Notification(user_id=u_ramesh.id, title="Offer Received", message="ABC Cattle Feed Corp submitted an offer of ₹3.80/kg for your Rice Straw listing.", is_read=False)
    n3 = Notification(user_id=u_ramesh.id, title="Market Price Surge Alert", message="Market B currently offers the highest price for Maize (₹26.50/kg).", is_read=True)
    n4 = Notification(user_id=u_ramesh.id, title="Crop Advice Ready", message="Your land analysis report for Loamy Soil has been completed.", is_read=True)
    n5 = Notification(user_id=u_biofuel.id, title="New Waste Listed Nearby", message="Ramesh Patel listed 500 kg of Rice Straw 12 km from your facility.", is_read=False)

    db.add_all([ai1, ai2, ai3, ai4, pe1, pe2, pe3, pe4, o1, o2, o3, o4, m1, m2, m3, t1, la1, cr1, cr2, cr3, cr4, n1, n2, n3, n4, n5])
    db.add_all(crop_price_objs)
    db.commit()
    print("[SUCCESS] Seed data loaded successfully!")
