import os
from flask import Blueprint, request, jsonify
from backend.ai.waste_classifier import analyze_waste_image
from backend.ai.price_predictor import estimate_waste_price
from backend.utils.file_helpers import save_uploaded_file, allowed_file

ai_bp = Blueprint("ai", __name__, url_prefix="/api")

@ai_bp.route("/ai/identify-waste", methods=["POST"])
def identify_waste():
    """
    AI Identification endpoint.
    Accepts image file or JSON body with waste_hint.
    Returns detected waste, confidence score, and suggested applications.
    """
    saved_path = None
    user_hint = None

    if "image" in request.files and request.files["image"].filename != "":
        try:
            saved_path = save_uploaded_file(request.files["image"], "waste_uploads")
        except Exception as e:
            pass
            
    if request.form and "waste_hint" in request.form:
        user_hint = request.form.get("waste_hint")
    elif request.is_json:
        data = request.get_json(silent=True) or {}
        user_hint = data.get("waste_type") or data.get("waste_hint")
        saved_path = data.get("image_path")

    # Run AI inference
    result = analyze_waste_image(image_path=saved_path, user_selected_hint=user_hint)
    
    response = {
        "success": True,
        "waste_type": result["waste_type"],
        "confidence": result["confidence"],
        "confidence_percent": result["confidence_percent"],
        "suggested_uses": result["suggested_uses"],
        "detailed_applications": result["detailed_applications"]
    }
    return jsonify(response), 200

@ai_bp.route("/waste/estimate-price", methods=["POST"])
@ai_bp.route("/ai/estimate-price", methods=["POST"])
def estimate_price():
    """
    ML Value & Price Estimation endpoint.
    Takes waste type, quantity, unit, location, quality, and demand.
    Returns estimated price/kg, estimated total, min/max price, demand, and trend.
    """
    data = request.get_json(silent=True) or request.form.to_dict()
    waste_type = data.get("waste_type", "Rice Straw")
    try:
        quantity = float(data.get("quantity", 500))
    except ValueError:
        quantity = 500.0
        
    unit = data.get("unit", "kg")
    location = data.get("location", "Virudhunagar")
    quality = data.get("quality", "Standard")
    demand = data.get("demand", "High")

    prediction = estimate_waste_price(
        waste_type=waste_type,
        quantity=quantity,
        unit=unit,
        location=location,
        quality=quality,
        demand=demand
    )

    return jsonify({
        "success": True,
        **prediction
    }), 200
