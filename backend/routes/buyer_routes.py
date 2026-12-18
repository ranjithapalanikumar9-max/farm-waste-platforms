from flask import Blueprint, request, jsonify
from backend.models import User, BuyerProfile, WasteListing
from backend.database import SessionLocal
from backend.ai.buyer_matcher import match_buyers_for_listing, haversine_distance

buyer_bp = Blueprint("buyers", __name__, url_prefix="/api/buyers")

@buyer_bp.route("", methods=["GET"])
def get_all_buyers():
    db = SessionLocal()
    try:
        buyers = db.query(BuyerProfile).all()
        result = []
        for b in buyers:
            u = b.user
            result.append({
                "user_id": b.user_id,
                "name": u.name if u else "Buyer",
                "email": u.email if u else "",
                "phone": u.phone if u else "",
                "business_name": b.business_name,
                "business_type": b.business_type,
                "description": b.description,
                "latitude": b.latitude,
                "longitude": b.longitude,
                "rating": b.rating,
                "required_waste_types": b.required_waste_types
            })
        return jsonify({"success": True, "count": len(result), "buyers": result}), 200
    finally:
        db.close()

@buyer_bp.route("/nearby", methods=["GET"])
@buyer_bp.route("/match", methods=["GET"])
def match_nearby_buyers():
    """
    Intelligent Buyer Matching & Nearby Map Search.
    Query parameters:
    - waste_type (default: 'Rice Straw')
    - quantity (default: 500)
    - latitude (default: 9.5872 - Virudhunagar)
    - longitude (default: 77.9575)
    - max_distance (default: 100 km)
    - listing_id (optional: pull directly from listing)
    """
    waste_type = request.args.get("waste_type", "Rice Straw")
    try:
        quantity = float(request.args.get("quantity", 500))
    except ValueError:
        quantity = 500.0
        
    lat = float(request.args.get("latitude", 9.5872)) if request.args.get("latitude") else 9.5872
    lon = float(request.args.get("longitude", 77.9575)) if request.args.get("longitude") else 77.9575
    max_dist = float(request.args.get("max_distance", 150))

    listing_id = request.args.get("listing_id")
    db = SessionLocal()
    try:
        if listing_id:
            listing = db.query(WasteListing).filter(WasteListing.id == int(listing_id)).first()
            if listing:
                waste_type = listing.waste_type
                quantity = listing.quantity
                if listing.latitude: lat = listing.latitude
                if listing.longitude: lon = listing.longitude

        buyer_profiles = db.query(BuyerProfile).all()
        buyers_list = []
        for b in buyer_profiles:
            buyers_list.append({
                "user_id": b.user_id,
                "business_name": b.business_name,
                "business_type": b.business_type,
                "required_waste_types": b.required_waste_types,
                "latitude": b.latitude,
                "longitude": b.longitude,
                "rating": b.rating or 4.2
            })

        matched_buyers = match_buyers_for_listing(
            farmer_lat=lat,
            farmer_lon=lon,
            waste_type=waste_type,
            quantity=quantity,
            buyers_list=buyers_list,
            max_distance_km=max_dist
        )

        return jsonify({
            "success": True,
            "farmer_location": {"latitude": lat, "longitude": lon},
            "waste_type": waste_type,
            "quantity": quantity,
            "count": len(matched_buyers),
            "buyers": matched_buyers
        }), 200
    finally:
        db.close()
