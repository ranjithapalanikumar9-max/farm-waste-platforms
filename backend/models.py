import json
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Float, Numeric, Boolean,
    DateTime, Date, ForeignKey, JSON
)
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(120), nullable=False)
    email = Column(String(120), nullable=False, unique=True, index=True)
    phone = Column(String(20), nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="farmer", index=True)  # farmer, buyer, admin
    location = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    farmer_profile = relationship("FarmerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    buyer_profile = relationship("BuyerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    waste_listings = relationship("WasteListing", back_populates="farmer", foreign_keys="WasteListing.farmer_id", cascade="all, delete-orphan")
    offers_made = relationship("BuyerOffer", back_populates="buyer", foreign_keys="BuyerOffer.buyer_id", cascade="all, delete-orphan")
    sent_messages = relationship("Message", back_populates="sender", foreign_keys="Message.sender_id", cascade="all, delete-orphan")
    received_messages = relationship("Message", back_populates="receiver", foreign_keys="Message.receiver_id", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")

    def to_dict(self):
        profile_data = {}
        if self.role == "farmer" and self.farmer_profile:
            profile_data = self.farmer_profile.to_dict()
        elif self.role == "buyer" and self.buyer_profile:
            profile_data = self.buyer_profile.to_dict()
            
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "role": self.role,
            "location": self.location,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "profile": profile_data
        }


class FarmerProfile(Base):
    __tablename__ = "farmer_profiles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    farm_size = Column(String(50), default="2 Acres")
    soil_type = Column(String(80), default="Loamy")
    water_availability = Column(String(80), default="Canal & Borewell")

    user = relationship("User", back_populates="farmer_profile")

    def to_dict(self):
        return {
            "id": self.id,
            "farm_size": self.farm_size,
            "soil_type": self.soil_type,
            "water_availability": self.water_availability
        }


class BuyerProfile(Base):
    __tablename__ = "buyer_profiles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    business_name = Column(String(180), nullable=False)
    business_type = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    rating = Column(Float, default=4.5)
    required_waste_types = Column(String(255), default="Rice Straw, Coconut Husk, Sugarcane Bagasse")

    user = relationship("User", back_populates="buyer_profile")

    def to_dict(self):
        return {
            "id": self.id,
            "business_name": self.business_name,
            "business_type": self.business_type,
            "description": self.description,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "rating": self.rating,
            "required_waste_types": self.required_waste_types
        }


class WasteListing(Base):
    __tablename__ = "waste_listings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    waste_type = Column(String(100), nullable=False, index=True)
    quantity = Column(Float, nullable=False)
    unit = Column(String(20), nullable=False, default="kg")
    image_path = Column(String(255), nullable=True)
    location = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    description = Column(Text, nullable=True)
    harvest_date = Column(Date, nullable=True)
    status = Column(String(50), nullable=False, default="Available", index=True) # Pending, AI Analyzed, Available, Buyer Contacted, Sold, Reused
    created_at = Column(DateTime, default=datetime.utcnow)

    farmer = relationship("User", back_populates="waste_listings", foreign_keys=[farmer_id])
    ai_analysis = relationship("AIAnalysis", back_populates="waste_listing", uselist=False, cascade="all, delete-orphan")
    price_estimate = relationship("PriceEstimate", back_populates="waste_listing", uselist=False, cascade="all, delete-orphan")
    offers = relationship("BuyerOffer", back_populates="waste_listing", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="waste_listing", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "farmer_id": self.farmer_id,
            "farmer_name": self.farmer.name if self.farmer else "Farmer",
            "farmer_phone": self.farmer.phone if self.farmer else "",
            "waste_type": self.waste_type,
            "quantity": self.quantity,
            "unit": self.unit,
            "image_path": self.image_path,
            "location": self.location,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "description": self.description,
            "harvest_date": self.harvest_date.isoformat() if self.harvest_date else None,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "ai_analysis": self.ai_analysis.to_dict() if self.ai_analysis else None,
            "price_estimate": self.price_estimate.to_dict() if self.price_estimate else None,
            "offers_count": len(self.offers) if self.offers else 0
        }


class AIAnalysis(Base):
    __tablename__ = "ai_analysis"

    id = Column(Integer, primary_key=True, autoincrement=True)
    waste_listing_id = Column(Integer, ForeignKey("waste_listings.id", ondelete="CASCADE"), nullable=False, unique=True)
    detected_type = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    suggested_uses = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    waste_listing = relationship("WasteListing", back_populates="ai_analysis")

    def to_dict(self):
        uses = self.suggested_uses
        if isinstance(uses, str):
            try:
                uses = json.loads(uses)
            except Exception:
                uses = [uses]
        return {
            "id": self.id,
            "waste_listing_id": self.waste_listing_id,
            "detected_type": self.detected_type,
            "confidence": round(self.confidence, 3),
            "confidence_percent": f"{round(self.confidence * 100, 1)}%",
            "suggested_uses": uses,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class PriceEstimate(Base):
    __tablename__ = "price_estimates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    waste_listing_id = Column(Integer, ForeignKey("waste_listings.id", ondelete="CASCADE"), nullable=False, unique=True)
    estimated_price = Column(Float, nullable=False)
    minimum_price = Column(Float, nullable=False)
    maximum_price = Column(Float, nullable=False)
    market_demand = Column(String(50), nullable=False, default="High")
    trend = Column(String(50), nullable=False, default="Increasing")
    created_at = Column(DateTime, default=datetime.utcnow)

    waste_listing = relationship("WasteListing", back_populates="price_estimate")

    def to_dict(self):
        return {
            "id": self.id,
            "waste_listing_id": self.waste_listing_id,
            "estimated_price": round(self.estimated_price, 2),
            "minimum_price": round(self.minimum_price, 2),
            "maximum_price": round(self.maximum_price, 2),
            "market_demand": self.market_demand,
            "trend": self.trend,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class BuyerOffer(Base):
    __tablename__ = "buyers_offers"

    id = Column(Integer, primary_key=True, autoincrement=True)
    waste_listing_id = Column(Integer, ForeignKey("waste_listings.id", ondelete="CASCADE"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    offered_price = Column(Float, nullable=False)
    quantity = Column(Float, nullable=False)
    message = Column(Text, nullable=True)
    status = Column(String(50), nullable=False, default="Pending") # Pending, Accepted, Rejected, Countered
    created_at = Column(DateTime, default=datetime.utcnow)

    waste_listing = relationship("WasteListing", back_populates="offers")
    buyer = relationship("User", back_populates="offers_made", foreign_keys=[buyer_id])

    def to_dict(self):
        buyer_biz = self.buyer.buyer_profile.business_name if (self.buyer and self.buyer.buyer_profile) else (self.buyer.name if self.buyer else "Buyer")
        return {
            "id": self.id,
            "waste_listing_id": self.waste_listing_id,
            "waste_type": self.waste_listing.waste_type if self.waste_listing else "Waste",
            "farmer_id": self.waste_listing.farmer_id if self.waste_listing else None,
            "farmer_name": self.waste_listing.farmer.name if (self.waste_listing and self.waste_listing.farmer) else "Farmer",
            "buyer_id": self.buyer_id,
            "buyer_name": buyer_biz,
            "buyer_email": self.buyer.email if self.buyer else "",
            "buyer_phone": self.buyer.phone if self.buyer else "",
            "offered_price": round(self.offered_price, 2),
            "quantity": round(self.quantity, 2),
            "total_value": round(self.offered_price * self.quantity, 2),
            "message": self.message,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    sender_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    listing_id = Column(Integer, ForeignKey("waste_listings.id", ondelete="SET NULL"), nullable=True)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    sender = relationship("User", back_populates="sent_messages", foreign_keys=[sender_id])
    receiver = relationship("User", back_populates="received_messages", foreign_keys=[receiver_id])

    def to_dict(self):
        return {
            "id": self.id,
            "sender_id": self.sender_id,
            "sender_name": self.sender.name if self.sender else "User",
            "receiver_id": self.receiver_id,
            "receiver_name": self.receiver.name if self.receiver else "User",
            "listing_id": self.listing_id,
            "message": self.message,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    listing_id = Column(Integer, ForeignKey("waste_listings.id", ondelete="CASCADE"), nullable=False)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(String(50), nullable=False, default="Completed") # Completed, In Progress, Cancelled
    transaction_date = Column(DateTime, default=datetime.utcnow)

    waste_listing = relationship("WasteListing", back_populates="transactions")
    farmer = relationship("User", foreign_keys=[farmer_id])
    buyer = relationship("User", foreign_keys=[buyer_id])

    def to_dict(self):
        buyer_biz = self.buyer.buyer_profile.business_name if (self.buyer and self.buyer.buyer_profile) else (self.buyer.name if self.buyer else "Buyer")
        return {
            "id": self.id,
            "listing_id": self.listing_id,
            "farmer_id": self.farmer_id,
            "farmer_name": self.farmer.name if self.farmer else "Farmer",
            "buyer_id": self.buyer_id,
            "buyer_name": buyer_biz,
            "waste_type": self.waste_listing.waste_type if self.waste_listing else "Agricultural Waste",
            "quantity": self.quantity,
            "price": self.price,
            "total_amount": self.total_amount,
            "status": self.status,
            "transaction_date": self.transaction_date.isoformat() if self.transaction_date else None
        }


class LandAnalysis(Base):
    __tablename__ = "land_analysis"

    id = Column(Integer, primary_key=True, autoincrement=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    image_path = Column(String(255), nullable=True)
    soil_type = Column(String(80), nullable=False)
    moisture = Column(String(50), nullable=False)
    water_availability = Column(String(80), nullable=False)
    weather = Column(String(120), nullable=True)
    analysis_result = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    farmer = relationship("User", foreign_keys=[farmer_id])

    def to_dict(self):
        res = self.analysis_result
        if isinstance(res, str):
            try:
                res = json.loads(res)
            except Exception:
                pass
        return {
            "id": self.id,
            "farmer_id": self.farmer_id,
            "image_path": self.image_path,
            "soil_type": self.soil_type,
            "moisture": self.moisture,
            "water_availability": self.water_availability,
            "weather": self.weather,
            "analysis_result": res,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class CropRecommendation(Base):
    __tablename__ = "crop_recommendations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    crop_name = Column(String(100), nullable=False)
    expected_yield = Column(String(80), nullable=False)
    water_requirement = Column(String(80), nullable=False)
    harvest_duration = Column(Integer, nullable=False) # Days
    market_price = Column(Float, nullable=False)
    profit_estimate = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    farmer = relationship("User", foreign_keys=[farmer_id])

    def to_dict(self):
        return {
            "id": self.id,
            "farmer_id": self.farmer_id,
            "crop_name": self.crop_name,
            "expected_yield": self.expected_yield,
            "water_requirement": self.water_requirement,
            "harvest_duration": self.harvest_duration,
            "market_price": round(self.market_price, 2),
            "profit_estimate": round(self.profit_estimate, 2),
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class CropPrice(Base):
    __tablename__ = "crop_prices"

    id = Column(Integer, primary_key=True, autoincrement=True)
    crop_name = Column(String(100), nullable=False, index=True)
    market_name = Column(String(120), nullable=False, index=True)
    location = Column(String(150), nullable=False)
    price_per_kg = Column(Float, nullable=False)
    trend = Column(String(50), nullable=False, default="Medium") # High, Medium, Low
    date = Column(Date, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "crop_name": self.crop_name,
            "market_name": self.market_name,
            "location": self.location,
            "price_per_kg": round(self.price_per_kg, 2),
            "trend": self.trend,
            "date": self.date.isoformat() if self.date else None
        }


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "message": self.message,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
