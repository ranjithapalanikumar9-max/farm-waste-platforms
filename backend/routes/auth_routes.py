from flask import Blueprint, request, jsonify, g
from backend.models import User, FarmerProfile, BuyerProfile
from backend.database import SessionLocal
from backend.utils.auth_helpers import hash_password, verify_password, create_token, login_required

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or request.form.to_dict()
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone", "").strip()
    password = data.get("password", "")
    role = data.get("role", "farmer").strip().lower()
    location = data.get("location", "").strip()
    lat = float(data.get("latitude", 9.5872)) if data.get("latitude") else 9.5872
    lon = float(data.get("longitude", 77.9575)) if data.get("longitude") else 77.9575

    if not name or not email or not password or not phone or not location:
        return jsonify({"error": "Name, email, phone, location, and password are required.", "success": False}), 400

    if role not in ["farmer", "buyer", "admin"]:
        role = "farmer"

    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            return jsonify({"error": "An account with this email already exists.", "success": False}), 400

        user = User(
            name=name,
            email=email,
            phone=phone,
            password_hash=hash_password(password),
            role=role,
            location=location,
            latitude=lat,
            longitude=lon
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        # Create corresponding role profile
        if role == "farmer":
            farm_size = data.get("farm_size", "2 Acres")
            soil_type = data.get("soil_type", "Loamy")
            water_avail = data.get("water_availability", "Canal Irrigation")
            f_profile = FarmerProfile(
                user_id=user.id,
                farm_size=farm_size,
                soil_type=soil_type,
                water_availability=water_avail
            )
            db.add(f_profile)
        elif role == "buyer":
            biz_name = data.get("business_name", f"{name}'s Enterprises")
            biz_type = data.get("business_type", "Biofuel Industry")
            req_types = data.get("required_waste_types", "Rice Straw, Coconut Husk, Sugarcane Bagasse")
            b_profile = BuyerProfile(
                user_id=user.id,
                business_name=biz_name,
                business_type=biz_type,
                description=data.get("description", "Agricultural biomass procurement and value recovery."),
                latitude=lat,
                longitude=lon,
                rating=4.5,
                required_waste_types=req_types
            )
            db.add(b_profile)

        db.commit()
        token = create_token(user)
        return jsonify({
            "success": True,
            "message": "Registration successful!",
            "token": token,
            "user": user.to_dict()
        }), 201
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Registration failed: {str(e)}", "success": False}), 500
    finally:
        db.close()

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or request.form.to_dict()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required.", "success": False}), 400

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user or not verify_password(password, user.password_hash):
            return jsonify({"error": "Invalid email or password. Please try again.", "success": False}), 401

        token = create_token(user)
        return jsonify({
            "success": True,
            "message": f"Welcome back, {user.name}!",
            "token": token,
            "user": user.to_dict()
        }), 200
    finally:
        db.close()

@auth_bp.route("/logout", methods=["POST"])
def logout():
    return jsonify({"success": True, "message": "Successfully logged out."}), 200

@auth_bp.route("/me", methods=["GET"])
@login_required()
def get_current_user():
    user = g.current_user
    # Compute profile completion percentage
    completion = 60
    if user.role == "farmer" and user.farmer_profile:
        if user.farmer_profile.farm_size: completion += 15
        if user.farmer_profile.soil_type: completion += 15
        if user.farmer_profile.water_availability: completion += 10
    elif user.role == "buyer" and user.buyer_profile:
        if user.buyer_profile.business_name: completion += 15
        if user.buyer_profile.business_type: completion += 15
        if user.buyer_profile.required_waste_types: completion += 10

    user_data = user.to_dict()
    user_data["profile_completion"] = min(100, completion)
    return jsonify({"success": True, "user": user_data}), 200

@auth_bp.route("/profile", methods=["PUT"])
@login_required()
def update_profile():
    data = request.get_json(silent=True) or {}
    user = g.current_user
    db = g.db

    try:
        if "name" in data and data["name"].strip():
            user.name = data["name"].strip()
        if "phone" in data and data["phone"].strip():
            user.phone = data["phone"].strip()
        if "location" in data and data["location"].strip():
            user.location = data["location"].strip()
        if "latitude" in data and data["latitude"]:
            user.latitude = float(data["latitude"])
        if "longitude" in data and data["longitude"]:
            user.longitude = float(data["longitude"])

        if user.role == "farmer":
            if not user.farmer_profile:
                user.farmer_profile = FarmerProfile(user_id=user.id)
                db.add(user.farmer_profile)
            if "farm_size" in data:
                user.farmer_profile.farm_size = data["farm_size"]
            if "soil_type" in data:
                user.farmer_profile.soil_type = data["soil_type"]
            if "water_availability" in data:
                user.farmer_profile.water_availability = data["water_availability"]

        elif user.role == "buyer":
            if not user.buyer_profile:
                user.buyer_profile = BuyerProfile(user_id=user.id, business_name=user.name, business_type="Agro Industry")
                db.add(user.buyer_profile)
            if "business_name" in data:
                user.buyer_profile.business_name = data["business_name"]
            if "business_type" in data:
                user.buyer_profile.business_type = data["business_type"]
            if "required_waste_types" in data:
                user.buyer_profile.required_waste_types = data["required_waste_types"]
            if "description" in data:
                user.buyer_profile.description = data["description"]

        db.commit()
        return jsonify({"success": True, "message": "Profile updated successfully.", "user": user.to_dict()}), 200
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Failed to update profile: {str(e)}", "success": False}), 500
