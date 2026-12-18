-- ==========================================================
-- AI-Powered Rural Farm-Waste Exchange & Value Recovery Platform
-- Database Schema: farm_waste_platform
-- ==========================================================

CREATE DATABASE IF NOT EXISTS farm_waste_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE farm_waste_platform;

-- Drop tables in reverse dependency order if recreating
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS crop_prices;
DROP TABLE IF EXISTS crop_recommendations;
DROP TABLE IF EXISTS land_analysis;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS buyers_offers;
DROP TABLE IF EXISTS price_estimates;
DROP TABLE IF EXISTS ai_analysis;
DROP TABLE IF EXISTS waste_listings;
DROP TABLE IF EXISTS buyer_profiles;
DROP TABLE IF EXISTS farmer_profiles;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('farmer', 'buyer', 'admin') NOT NULL DEFAULT 'farmer',
    location VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role)
) ENGINE=InnoDB;

-- 2. Farmer Profiles
CREATE TABLE farmer_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    farm_size VARCHAR(50) NULL DEFAULT '2 Acres',
    soil_type VARCHAR(80) NULL DEFAULT 'Loamy',
    water_availability VARCHAR(80) NULL DEFAULT 'Canal & Borewell',
    CONSTRAINT fk_farmer_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Buyer Profiles
CREATE TABLE buyer_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    business_name VARCHAR(180) NOT NULL,
    business_type VARCHAR(100) NOT NULL,
    description TEXT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    rating DECIMAL(2, 1) DEFAULT 4.5,
    required_waste_types VARCHAR(255) DEFAULT 'Rice Straw, Coconut Husk, Sugarcane Bagasse',
    CONSTRAINT fk_buyer_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_buyer_type (business_type)
) ENGINE=InnoDB;

-- 4. Waste Listings
CREATE TABLE waste_listings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    waste_type VARCHAR(100) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit ENUM('kg', 'ton') NOT NULL DEFAULT 'kg',
    image_path VARCHAR(255) NULL,
    location VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    description TEXT NULL,
    harvest_date DATE NULL,
    status ENUM('Pending', 'AI Analyzed', 'Available', 'Buyer Contacted', 'Sold', 'Reused') NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_waste_farmer FOREIGN KEY (farmer_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_waste_type (waste_type),
    INDEX idx_waste_status (status)
) ENGINE=InnoDB;

-- 5. AI Analysis
CREATE TABLE ai_analysis (
    id INT AUTO_INCREMENT PRIMARY KEY,
    waste_listing_id INT NOT NULL UNIQUE,
    detected_type VARCHAR(100) NOT NULL,
    confidence DECIMAL(4, 3) NOT NULL,
    suggested_uses JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ai_listing FOREIGN KEY (waste_listing_id) REFERENCES waste_listings (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Price Estimates
CREATE TABLE price_estimates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    waste_listing_id INT NOT NULL UNIQUE,
    estimated_price DECIMAL(8, 2) NOT NULL,
    minimum_price DECIMAL(8, 2) NOT NULL,
    maximum_price DECIMAL(8, 2) NOT NULL,
    market_demand ENUM('High', 'Medium', 'Low') NOT NULL DEFAULT 'High',
    trend ENUM('Increasing', 'Stable', 'Decreasing') NOT NULL DEFAULT 'Increasing',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_price_listing FOREIGN KEY (waste_listing_id) REFERENCES waste_listings (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Buyer Offers
CREATE TABLE buyers_offers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    waste_listing_id INT NOT NULL,
    buyer_id INT NOT NULL,
    offered_price DECIMAL(8, 2) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    message TEXT NULL,
    status ENUM('Pending', 'Accepted', 'Rejected', 'Countered') NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_offer_listing FOREIGN KEY (waste_listing_id) REFERENCES waste_listings (id) ON DELETE CASCADE,
    CONSTRAINT fk_offer_buyer FOREIGN KEY (buyer_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_offer_status (status)
) ENGINE=InnoDB;

-- 8. Messages
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    listing_id INT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_receiver FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_listing FOREIGN KEY (listing_id) REFERENCES waste_listings (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 9. Transactions
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    listing_id INT NOT NULL,
    farmer_id INT NOT NULL,
    buyer_id INT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    price DECIMAL(8, 2) NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    status ENUM('Completed', 'In Progress', 'Cancelled') NOT NULL DEFAULT 'Completed',
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_trans_listing FOREIGN KEY (listing_id) REFERENCES waste_listings (id) ON DELETE CASCADE,
    CONSTRAINT fk_trans_farmer FOREIGN KEY (farmer_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_trans_buyer FOREIGN KEY (buyer_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Land Analysis
CREATE TABLE land_analysis (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    image_path VARCHAR(255) NULL,
    soil_type VARCHAR(80) NOT NULL,
    moisture VARCHAR(50) NOT NULL,
    water_availability VARCHAR(80) NOT NULL,
    weather VARCHAR(120) NULL,
    analysis_result JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_land_farmer FOREIGN KEY (farmer_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Crop Recommendations
CREATE TABLE crop_recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    expected_yield VARCHAR(80) NOT NULL,
    water_requirement VARCHAR(80) NOT NULL,
    harvest_duration INT NOT NULL,
    market_price DECIMAL(8, 2) NOT NULL,
    profit_estimate DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_crop_farmer FOREIGN KEY (farmer_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. Crop Prices (Market Data)
CREATE TABLE crop_prices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    crop_name VARCHAR(100) NOT NULL,
    market_name VARCHAR(120) NOT NULL,
    location VARCHAR(150) NOT NULL,
    price_per_kg DECIMAL(8, 2) NOT NULL,
    trend ENUM('High', 'Medium', 'Low') NOT NULL DEFAULT 'Medium',
    date DATE NOT NULL,
    INDEX idx_crop_name (crop_name),
    INDEX idx_market_name (market_name)
) ENGINE=InnoDB;

-- 13. Notifications
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_notif_read (user_id, is_read)
) ENGINE=InnoDB;
