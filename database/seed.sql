-- ==========================================================
-- AI-Powered Rural Farm-Waste Exchange & Value Recovery Platform
-- Seed Data: database/seed.sql
-- ==========================================================

USE farm_waste_platform;

-- Clear previous data
DELETE FROM notifications;
DELETE FROM crop_prices;
DELETE FROM crop_recommendations;
DELETE FROM land_analysis;
DELETE FROM transactions;
DELETE FROM messages;
DELETE FROM buyers_offers;
DELETE FROM price_estimates;
DELETE FROM ai_analysis;
DELETE FROM waste_listings;
DELETE FROM buyer_profiles;
DELETE FROM farmer_profiles;
DELETE FROM users;

-- 1. Users (Password for farmer: farmer123, buyer: buyer123, admin: admin123)
INSERT INTO users (id, name, email, phone, password_hash, role, location, latitude, longitude) VALUES
(1, 'Ramesh Patel', 'farmer@example.com', '+91 98450 12345', 'scrypt:32768:8:1$Ki19hy8I7KdgZTDX$dfcd23aa9b1a1b3d30c294598fa68ba87872076022b71c553d77315aa31f60a0b2d024adcd0715f598a697a2cc9eed52fe9e6a8bd79c0c9081b056984c67e2b9', 'farmer', 'Virudhunagar, Tamil Nadu', 9.587200, 77.957500),
(2, 'Kumar Sundaram', 'kumar@example.com', '+91 94432 54321', 'scrypt:32768:8:1$Ki19hy8I7KdgZTDX$dfcd23aa9b1a1b3d30c294598fa68ba87872076022b71c553d77315aa31f60a0b2d024adcd0715f598a697a2cc9eed52fe9e6a8bd79c0c9081b056984c67e2b9', 'farmer', 'Madurai, Tamil Nadu', 9.925200, 78.119800),
(3, 'Priya Selvam', 'priya@example.com', '+91 97890 67890', 'scrypt:32768:8:1$Ki19hy8I7KdgZTDX$dfcd23aa9b1a1b3d30c294598fa68ba87872076022b71c553d77315aa31f60a0b2d024adcd0715f598a697a2cc9eed52fe9e6a8bd79c0c9081b056984c67e2b9', 'farmer', 'Theni, Tamil Nadu', 10.010400, 77.476800),

-- Buyers
(4, 'Green Biofuel Industries', 'buyer@example.com', '+91 98840 11223', 'scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1', 'buyer', 'Sivakasi Industrial Estate', 9.453300, 77.796300),
(5, 'ABC Cattle Feed Corp', 'abccattle@example.com', '+91 94441 22334', 'scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1', 'buyer', 'Virudhunagar Agro Hub', 9.578000, 77.962000),
(6, 'Eco Compost Center', 'ecocompost@example.com', '+91 93600 33445', 'scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1', 'buyer', 'Aruppukottai Bypass', 9.510000, 78.098000),
(7, 'Tamil Nadu Coir Products', 'tncoir@example.com', '+91 99430 44556', 'scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1', 'buyer', 'Pollachi Coir Cluster', 10.660900, 77.004800),
(8, 'Green Paper Industries', 'greenpaper@example.com', '+91 91590 55667', 'scrypt:32768:8:1$rtPfYwdglz8Ykzqu$900b333b08512d1dc146ea0282e3f20cc60c595da2596e720af0e719cedd5c2b282d4f180a57a342a926230266250d1dbac9c8e34b829ca63e316bc18455e0c1', 'buyer', 'Rajapalayam Paper Mills', 9.452000, 77.554000),

-- Admin
(9, 'System Administrator', 'admin@example.com', '+91 99999 00000', 'scrypt:32768:8:1$YRgZFYLCyyL66tmT$b308ea6e4705fe848e05aec6ab10e089d0691d7dba99bed341b2917ac6056557af1047e464741a6c73fad8546316f9854639716089ba580cd798db7cc51e088d', 'admin', 'Headquarters Central', 9.587200, 77.957500);

-- 2. Farmer Profiles
INSERT INTO farmer_profiles (user_id, farm_size, soil_type, water_availability) VALUES
(1, '4.5 Acres', 'Loamy Soil', 'Canal Irrigation & Borewell'),
(2, '6 Acres', 'Clay Loam', 'Borewell & Rainfed'),
(3, '3 Acres', 'Red Soil', 'River Canal');

-- 3. Buyer Profiles
INSERT INTO buyer_profiles (user_id, business_name, business_type, description, latitude, longitude, rating, required_waste_types) VALUES
(4, 'Green Biofuel Industries', 'Biofuel Industry', 'Large scale biomass pelletizer and clean energy briquette producer.', 9.453300, 77.796300, 4.3, 'Rice Straw, Sugarcane Waste, Cotton Waste'),
(5, 'ABC Cattle Feed Corp', 'Cattle Feed Industry', 'Premium livestock nutrition and fodder processor with direct farm procurement.', 9.578000, 77.962000, 4.5, 'Rice Straw, Corn Waste, Vegetable Waste'),
(6, 'Eco Compost Center', 'Compost Producer', 'Organic fertilizer processing plant producing compost and vermicompost.', 9.510000, 78.098000, 4.1, 'Vegetable Waste, Sugarcane Waste, Banana Waste'),
(7, 'Tamil Nadu Coir Products', 'Coir Industry', 'Export grade coir pith, mattress fibers, and organic geo-textiles manufacturer.', 10.660900, 77.004800, 4.6, 'Coconut Waste, Coconut Husk'),
(8, 'Green Paper Industries', 'Paper Industry', 'Recycled pulp and agricultural residue paper board manufacturing.', 9.452000, 77.554000, 4.2, 'Rice Straw, Sugarcane Bagasse, Cotton Waste');

-- 4. Initial Waste Listings
INSERT INTO waste_listings (id, farmer_id, waste_type, quantity, unit, image_path, location, latitude, longitude, description, status) VALUES
(1, 1, 'Rice Straw', 500.00, 'kg', '/uploads/demo_ricestraw.jpg', 'Virudhunagar Farm Block A', 9.587200, 77.957500, 'Freshly harvested golden paddy straw, dry and bundled.', 'Available'),
(2, 1, 'Coconut Husk', 1200.00, 'kg', '/uploads/demo_coconuthusk.jpg', 'Virudhunagar Coconut Grove', 9.589000, 77.961000, 'Sun dried coconut husks ready for fiber extraction or coir pith.', 'Buyer Contacted'),
(3, 2, 'Sugarcane Waste', 2500.00, 'kg', '/uploads/demo_sugarcane.jpg', 'Madurai Sugar Belt', 9.925200, 78.119800, 'Clean crushed sugarcane bagasse post milling.', 'Sold'),
(4, 3, 'Vegetable Waste', 350.00, 'kg', '/uploads/demo_vegetable.jpg', 'Theni Vegetable Mandi', 10.010400, 77.476800, 'Sorted agricultural greens and tomato residue.', 'Available');

-- 5. AI Analysis
INSERT INTO ai_analysis (waste_listing_id, detected_type, confidence, suggested_uses) VALUES
(1, 'Rice Straw', 0.940, '["Cattle Feed", "Compost", "Biofuel", "Mushroom Cultivation", "Paper Production"]'),
(2, 'Coconut Husk', 0.960, '["Coir Fiber", "Organic Compost", "Biofuel Briquettes", "Hydroponic Substrate"]'),
(3, 'Sugarcane Waste', 0.920, '["Bagasse Cogeneration", "Biofuel Pellets", "Organic Compost", "Paper Pulp"]'),
(4, 'Vegetable Waste', 0.890, '["Organic Compost", "Biogas Generation", "Animal Nutrition Mix"]');

-- 6. Price Estimates
INSERT INTO price_estimates (waste_listing_id, estimated_price, minimum_price, maximum_price, market_demand, trend) VALUES
(1, 3.50, 3.20, 4.20, 'High', 'Increasing'),
(2, 4.80, 4.20, 5.50, 'High', 'Increasing'),
(3, 2.75, 2.40, 3.10, 'Medium', 'Stable'),
(4, 1.80, 1.40, 2.20, 'Medium', 'Increasing');

-- 7. Buyer Offers
INSERT INTO buyers_offers (id, waste_listing_id, buyer_id, offered_price, quantity, message, status) VALUES
(1, 1, 5, 3.80, 500.00, 'We can arrange doorstep pickup tomorrow morning.', 'Pending'),
(2, 1, 4, 4.10, 500.00, 'Ready to buy full lot for biomass energy processing.', 'Pending'),
(3, 2, 7, 5.00, 1200.00, 'Excellent quality fiber requirement for coir export.', 'Accepted'),
(4, 3, 4, 2.80, 2500.00, 'Direct delivery to Sivakasi briquette plant.', 'Accepted');

-- 8. Messages
INSERT INTO messages (id, sender_id, receiver_id, listing_id, message, is_read) VALUES
(1, 5, 1, 1, 'Hello Ramesh, we saw your Rice Straw listing of 500 kg. Can we collect by truck on Wednesday?', 1),
(2, 1, 5, 1, 'Yes ABC Cattle Feed, Wednesday 10 AM is perfect. The straw is dry and stacked in bundles.', 1),
(3, 7, 1, 2, 'Hi Ramesh, we accepted your coconut husk offer of 1200 kg at ₹5.00/kg.', 0);

-- 9. Transactions
INSERT INTO transactions (id, listing_id, farmer_id, buyer_id, quantity, price, total_amount, status) VALUES
(1, 3, 2, 4, 2500.00, 2.80, 7000.00, 'Completed');

-- 10. Land Analysis & Crop Recommendations Sample
INSERT INTO land_analysis (id, farmer_id, soil_type, moisture, water_availability, weather, analysis_result) VALUES
(1, 1, 'Loamy Soil', 'Medium', 'Good', 'Warm Temperate 28°C', '{"soil_ph": 6.8, "nitrogen": "Adequate", "phosphorus": "High", "potassium": "Medium", "organic_matter": "2.4%"}');

INSERT INTO crop_recommendations (id, farmer_id, crop_name, expected_yield, water_requirement, harvest_duration, market_price, profit_estimate) VALUES
(1, 1, 'Rice', '4.5 tons/acre', 'High', 120, 28.00, 48500.00),
(2, 1, 'Maize', '3.8 tons/acre', 'Medium', 100, 24.50, 41200.00),
(3, 1, 'Millet', '2.2 tons/acre', 'Low', 80, 34.00, 36000.00),
(4, 1, 'Groundnut', '2.0 tons/acre', 'Medium', 110, 62.00, 52000.00);

-- 11. Crop Prices (Regional Markets)
INSERT INTO crop_prices (crop_name, market_name, location, price_per_kg, trend, date) VALUES
('Rice', 'Market A - Virudhunagar Mandi', 'Virudhunagar Market Yard', 29.00, 'Low', '2026-09-07'),
('Rice', 'Market B - Madurai Central APMC', 'Madurai Agri Trade Center', 38.00, 'High', '2026-09-08'),
('Rice', 'Market C - Sivakasi Regulated Market', 'Sivakasi Grain Yard', 32.00, 'Medium', '2026-09-08'),

('Maize', 'Market A - Virudhunagar Mandi', 'Virudhunagar Market Yard', 22.00, 'Medium', '2026-09-08'),
('Maize', 'Market B - Madurai Central APMC', 'Madurai Agri Trade Center', 26.50, 'High', '2026-09-08'),
('Maize', 'Market C - Sivakasi Regulated Market', 'Sivakasi Grain Yard', 24.00, 'Medium', '2026-09-08'),

('Millet', 'Market A - Virudhunagar Mandi', 'Virudhunagar Market Yard', 31.00, 'Low', '2026-09-08'),
('Millet', 'Market B - Madurai Central APMC', 'Madurai Agri Trade Center', 37.00, 'High', '2026-09-08'),
('Millet', 'Market C - Sivakasi Regulated Market', 'Sivakasi Grain Yard', 33.50, 'Medium', '2026-09-08'),

('Groundnut', 'Market A - Virudhunagar Mandi', 'Virudhunagar Market Yard', 58.00, 'Medium', '2026-09-08'),
('Groundnut', 'Market B - Madurai Central APMC', 'Madurai Agri Trade Center', 66.00, 'High', '2026-09-08'),
('Groundnut', 'Market C - Sivakasi Regulated Market', 'Sivakasi Grain Yard', 61.00, 'Medium', '2026-09-08'),

('Cotton', 'Market A - Virudhunagar Mandi', 'Virudhunagar Market Yard', 72.00, 'Medium', '2026-09-08'),
('Cotton', 'Market B - Madurai Central APMC', 'Madurai Agri Trade Center', 84.00, 'High', '2026-09-08'),
('Cotton', 'Market C - Sivakasi Regulated Market', 'Sivakasi Grain Yard', 77.00, 'Medium', '2026-09-08'),

('Sugarcane', 'Market A - Virudhunagar Mandi', 'Virudhunagar Market Yard', 3.10, 'Low', '2026-09-08'),
('Sugarcane', 'Market B - Madurai Central APMC', 'Madurai Agri Trade Center', 3.80, 'High', '2026-09-08'),
('Sugarcane', 'Market C - Sivakasi Regulated Market', 'Sivakasi Grain Yard', 3.40, 'Medium', '2026-09-08');

-- 12. Notifications
INSERT INTO notifications (user_id, title, message, is_read) VALUES
(1, 'New Buyer Matched', 'Green Biofuel Industries matched your Rice Straw listing (500 kg).', 0),
(1, 'Offer Received', 'ABC Cattle Feed Corp submitted an offer of ₹3.80/kg for your Rice Straw listing.', 0),
(1, 'Market Price Surge Alert', 'Market B currently offers the highest price for Maize (₹26.50/kg).', 1),
(1, 'Crop Advice Ready', 'Your land analysis report for Loamy Soil has been completed.', 1),
(4, 'New Waste Listed Nearby', 'Ramesh Patel listed 500 kg of Rice Straw 12 km from your facility.', 0);
