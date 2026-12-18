import os
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from backend.models import WasteListing, AIAnalysis, PriceEstimate, User, Notification
from backend.database import SessionLocal
from backend.utils.auth_helpers import login_required
from backend.utils.file_helpers import save_uploaded_file, allowed_file
from backend.ai.waste_classifier import analyze_waste_image
from backend.ai.price_predictor import estimate_waste_price

waste_bp = Blueprint("waste", __name__, url_prefix="/api/waste")

@waste_bp.route("", methods=["GET"])
def get_waste_listings():
    db = SessionLocal()
    try:
        query = db.query(WasteListing)
        
        farmer_id = request.args.get("farmer_id")
        if farmer_id:
            query = query.filter(WasteListing.farmer_id == int(farmer_id))
            
        status = request.args.get("status")
        if status:
            query = query.filter(WasteListing.status == status)
            
        waste_type = request.args.get("waste_type")
        if waste_type:
            query = query.filter(WasteListing.waste_type.ilike(f"%{waste_type}%"))
            
        listings = query.order_by(WasteListing.created_at.desc()).all()
        return jsonify({
            "success": True,
            "count": len(listings),
            "listings": [l.to_dict() for l in listings]
        }), 200
    finally:
        db.close()

@waste_bp.route("/<int:listing_id>", methods=["GET"])
def get_single_listing(listing_id):
    db = SessionLocal()
    try:
        listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
        if not listing:
            return jsonify({"error": "Waste listing not found", "success": False}), 404
        return jsonify({"success": True, "listing": listing.to_dict()}), 200
    finally:
        db.close()

@waste_bp.route("", methods=["POST"])
@login_required()
def create_waste_listing():
    user = g.current_user
    db = g.db
    
    # Can be multipart form-data or json
    data = request.form.to_dict() if request.form else (request.get_json(silent=True) or {})
    
    waste_type = data.get("waste_type", "Rice Straw").strip()
    try:
        quantity = float(data.get("quantity", 100))
    except ValueError:
        return jsonify({"error": "Quantity must be a valid number.", "success": False}), 400
        
    unit = data.get("unit", "kg").strip().lower()
    location = data.get("location", user.location).strip()
    lat = float(data.get("latitude", user.latitude or 9.5872)) if data.get("latitude") else user.latitude
    lon = float(data.get("longitude", user.longitude or 77.9575)) if data.get("longitude") else user.longitude
    description = data.get("description", "").strip()
    status = data.get("status", "Available")
    
    harvest_date = None
    if data.get("harvest_date"):
        try:
            harvest_date = datetime.strptime(data["harvest_date"], "%Y-%m-%d").date()
        except Exception:
            pass

    image_path = None
    if "image" in request.files and request.files["image"].filename != "":
        file = request.files["image"]
        try:
            image_path = save_uploaded_file(file, "waste_images")
        except ValueError as ve:
            return jsonify({"error": str(ve), "success": False}), 400
    elif data.get("image_path"):
        image_path = data.get("image_path")
    else:
        # Assign demo asset mapping
        mapping = {
            "Rice Straw": "/uploads/demo_ricestraw.jpg",
            "Coconut Husk": "/uploads/demo_coconuthusk.jpg",
            "Coconut Waste": "/uploads/demo_coconuthusk.jpg",
            "Sugarcane Waste": "/uploads/demo_sugarcane.jpg",
            "Vegetable Waste": "/uploads/demo_vegetable.jpg"
        }
        image_path = mapping.get(waste_type, "/uploads/demo_ricestraw.jpg")

    try:
        listing = WasteListing(
            farmer_id=user.id,
            waste_type=waste_type,
            quantity=quantity,
            unit=unit,
            image_path=image_path,
            location=location,
            latitude=lat,
            longitude=lon,
            description=description,
            harvest_date=harvest_date,
            status=status
        )
        db.add(listing)
        db.commit()
        db.refresh(listing)

        # Run automated AI identification & Suggested uses
        ai_res = analyze_waste_image(image_path=None, user_selected_hint=waste_type)
        ai_record = AIAnalysis(
            waste_listing_id=listing.id,
            detected_type=ai_res["waste_type"],
            confidence=ai_res["confidence"],
            suggested_uses=ai_res["suggested_uses"]
        )
        db.add(ai_record)

        # Run automated ML price prediction
        price_res = estimate_waste_price(waste_type=waste_type, quantity=quantity, unit=unit, location=location)
        price_record = PriceEstimate(
            waste_listing_id=listing.id,
            estimated_price=price_res["estimated_price"],
            minimum_price=price_res["minimum_price"],
            maximum_price=price_res["maximum_price"],
            market_demand=price_res["market_demand"],
            trend=price_res["trend"]
        )
        db.add(price_record)

        # Add notification for farmer
        notif = Notification(
            user_id=user.id,
            title="Waste Listing Created",
            message=f"Your listing for {quantity} {unit} of {waste_type} has been analyzed by AI and listed for buyers."
        )
        db.add(notif)
        db.commit()

        return jsonify({
            "success": True,
            "message": "Waste listing created and analyzed successfully!",
            "listing": listing.to_dict()
        }), 201
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Failed to create listing: {str(e)}", "success": False}), 500

@waste_bp.route("/<int:listing_id>", methods=["PUT"])
@login_required()
def update_listing(listing_id):
    user = g.current_user
    db = g.db
    data = request.get_json(silent=True) or request.form.to_dict()

    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        return jsonify({"error": "Listing not found", "success": False}), 404

    # Allow farmer owner or admin
    if listing.farmer_id != user.id and user.role != "admin":
        return jsonify({"error": "You do not have permission to update this listing.", "success": False}), 403

    try:
        if "quantity" in data:
            listing.quantity = float(data["quantity"])
        if "waste_type" in data:
            listing.waste_type = data["waste_type"]
        if "location" in data:
            listing.location = data["location"]
        if "description" in data:
            listing.description = data["description"]
        if "status" in data:
            valid_statuses = ["Pending", "AI Analyzed", "Available", "Buyer Contacted", "Sold", "Reused"]
            if data["status"] in valid_statuses:
                listing.status = data["status"]

        db.commit()
        return jsonify({"success": True, "message": "Listing updated successfully.", "listing": listing.to_dict()}), 200
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Update failed: {str(e)}", "success": False}), 500

@waste_bp.route("/<int:listing_id>", methods=["DELETE"])
@login_required()
def delete_listing(listing_id):
    user = g.current_user
    db = g.db
    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        return jsonify({"error": "Listing not found", "success": False}), 404

    if listing.farmer_id != user.id and user.role != "admin":
        return jsonify({"error": "Unauthorized to delete this listing", "success": False}), 403

    try:
        db.delete(listing)
        db.commit()
        return jsonify({"success": True, "message": "Listing deleted successfully."}), 200
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Delete failed: {str(e)}", "success": False}), 500
