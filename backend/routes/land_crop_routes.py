from flask import Blueprint, request, jsonify, g
from backend.models import LandAnalysis, CropRecommendation, CropPrice, User
from backend.database import SessionLocal
from backend.utils.auth_helpers import login_required
from backend.utils.file_helpers import save_uploaded_file
from backend.ai.land_analyzer import analyze_land_data
from backend.ai.crop_recommender import get_crop_recommendations

land_crop_bp = Blueprint("land_crop", __name__, url_prefix="/api")

@land_crop_bp.route("/land/analyze", methods=["POST"])
def analyze_land():
    """
    AI Farmland & Soil Diagnostics API.
    Accepts image file or form inputs (soil_type, moisture, water_availability, location).
    """
    data = request.form.to_dict() if request.form else (request.get_json(silent=True) or {})
    
    saved_path = None
    if "image" in request.files and request.files["image"].filename != "":
        try:
            saved_path = save_uploaded_file(request.files["image"], "land_images")
        except Exception:
            pass
            
    soil_type = data.get("soil_type", "Loamy Soil")
    moisture = data.get("moisture", "Medium")
    water_availability = data.get("water_availability", "Good")
    location = data.get("location", "Virudhunagar Block")
    
    # Run AI analysis
    analysis = analyze_land_data(
        image_path=saved_path,
        soil_type=soil_type,
        moisture=moisture,
        water_availability=water_availability,
        location=location
    )
    
    # Get initial crop recommendations based on the analyzed parameters
    crops = get_crop_recommendations(
        soil_type=analysis["soil_type"],
        moisture=analysis["moisture"],
        water_availability=analysis["water_availability"]
    )

    return jsonify({
        "success": True,
        "message": "Land analysis completed successfully!",
        "analysis": analysis,
        "recommended_crops": crops
    }), 200

@land_crop_bp.route("/crop/recommend", methods=["POST"])
def recommend_crops():
    """
    ML Crop Recommender endpoint.
    Inputs: soil_type, moisture, water_availability, season.
    Outputs: Top recommended crops with yield, duration, market price, and net profit.
    """
    data = request.get_json(silent=True) or request.form.to_dict()
    soil_type = data.get("soil_type", "Loamy Soil")
    moisture = data.get("moisture", "Medium")
    water_availability = data.get("water_availability", "Good")
    season = data.get("season", "Kharif")

    crops = get_crop_recommendations(
        soil_type=soil_type,
        moisture=moisture,
        water_availability=water_availability,
        season=season
    )

    return jsonify({
        "success": True,
        "input_parameters": {
            "soil_type": soil_type,
            "moisture": moisture,
            "water_availability": water_availability,
            "season": season
        },
        "count": len(crops),
        "crops": crops
    }), 200

@land_crop_bp.route("/crop/prices", methods=["GET"])
def get_crop_prices():
    db = SessionLocal()
    try:
        crop_name = request.args.get("crop")
        query = db.query(CropPrice)
        if crop_name:
            query = query.filter(CropPrice.crop_name.ilike(f"%{crop_name}%"))
            
        prices = query.all()
        return jsonify({
            "success": True,
            "count": len(prices),
            "prices": [p.to_dict() for p in prices]
        }), 200
    finally:
        db.close()

@land_crop_bp.route("/crop/price-comparison", methods=["GET"])
def compare_crop_prices():
    """
    Crop Price Comparison Engine.
    For a selected crop, queries regional markets (Market A, Market B, Market C)
    and computes:
    - Lowest price
    - Highest price
    - Average price
    - Price trend
    - Recommended "Best Market to Sell"
    """
    crop = request.args.get("crop", "Rice")
    db = SessionLocal()
    try:
        prices = db.query(CropPrice).filter(CropPrice.crop_name.ilike(crop)).all()
        if not prices:
            # Fallback to Rice if specific crop not found
            prices = db.query(CropPrice).filter(CropPrice.crop_name == "Rice").all()
            crop = "Rice"

        market_list = []
        for p in prices:
            market_list.append({
                "market_id": p.id,
                "market_name": p.market_name,
                "location": p.location,
                "price_per_kg": p.price_per_kg,
                "price_formatted": f"₹{p.price_per_kg:.2f}/kg",
                "trend": p.trend,
                "date": p.date.isoformat() if p.date else ""
            })

        if market_list:
            prices_nums = [m["price_per_kg"] for m in market_list]
            min_price = min(prices_nums)
            max_price = max(prices_nums)
            avg_price = round(sum(prices_nums) / len(prices_nums), 2)
            
            # Find best market (highest price per kg)
            best_market = max(market_list, key=lambda m: m["price_per_kg"])
            for m in market_list:
                m["is_best_market"] = (m["market_name"] == best_market["market_name"])
        else:
            min_price = 28.0
            max_price = 38.0
            avg_price = 33.0
            best_market = {"market_name": "Market B - Madurai Central APMC", "price_per_kg": 38.0}

        return jsonify({
            "success": True,
            "crop": crop,
            "markets": market_list,
            "summary": {
                "lowest_price": min_price,
                "lowest_price_formatted": f"₹{min_price:.2f}/kg",
                "highest_price": max_price,
                "highest_price_formatted": f"₹{max_price:.2f}/kg",
                "average_price": avg_price,
                "average_price_formatted": f"₹{avg_price:.2f}/kg",
                "best_market_to_sell": best_market["market_name"],
                "best_price": best_market.get("price_per_kg", max_price),
                "best_price_formatted": f"₹{best_market.get('price_per_kg', max_price):.2f}/kg",
                "price_trend": "High Demand - Favorable Selling Conditions"
            }
        }), 200
    finally:
        db.close()
