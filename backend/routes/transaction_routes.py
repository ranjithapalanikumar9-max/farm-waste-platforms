from flask import Blueprint, request, jsonify, g
from sqlalchemy import or_
from backend.models import Transaction, WasteListing, User, Notification
from backend.database import SessionLocal
from backend.utils.auth_helpers import login_required

trans_bp = Blueprint("transactions", __name__, url_prefix="/api/transactions")

@trans_bp.route("", methods=["GET"])
@login_required()
def get_transactions():
    user = g.current_user
    db = g.db
    
    query = db.query(Transaction)
    if user.role == "admin":
        pass # All transactions
    elif user.role == "farmer":
        query = query.filter(Transaction.farmer_id == user.id)
    elif user.role == "buyer":
        query = query.filter(Transaction.buyer_id == user.id)
        
    transactions = query.order_by(Transaction.transaction_date.desc()).all()
    
    # Calculate summary metrics
    total_val = sum(t.total_amount for t in transactions)
    total_vol = sum(t.quantity for t in transactions)
    
    return jsonify({
        "success": True,
        "count": len(transactions),
        "total_value_inr": round(total_val, 2),
        "total_volume_kg": round(total_vol, 2),
        "transactions": [t.to_dict() for t in transactions]
    }), 200

@trans_bp.route("", methods=["POST"])
@login_required()
def create_transaction():
    user = g.current_user
    db = g.db
    data = request.get_json(silent=True) or request.form.to_dict()

    listing_id = data.get("listing_id")
    if not listing_id:
        return jsonify({"error": "Listing ID is required", "success": False}), 400

    listing = db.query(WasteListing).filter(WasteListing.id == int(listing_id)).first()
    if not listing:
        return jsonify({"error": "Listing not found", "success": False}), 404

    buyer_id = int(data.get("buyer_id", user.id if user.role == "buyer" else 4))
    quantity = float(data.get("quantity", listing.quantity))
    price = float(data.get("price", 3.50))
    total_amount = round(quantity * price, 2)
    status = data.get("status", "Completed")

    try:
        trans = Transaction(
            listing_id=listing.id,
            farmer_id=listing.farmer_id,
            buyer_id=buyer_id,
            quantity=quantity,
            price=price,
            total_amount=total_amount,
            status=status
        )
        listing.status = "Sold"
        db.add(trans)

        # Notify both parties
        n1 = Notification(
            user_id=listing.farmer_id,
            title="Transaction Finalized",
            message=f"Sale of {quantity} {listing.unit} of {listing.waste_type} completed for ₹{total_amount:,.2f}."
        )
        n2 = Notification(
            user_id=buyer_id,
            title="Waste Purchase Confirmed",
            message=f"Procurement of {quantity} {listing.unit} {listing.waste_type} confirmed at ₹{price}/kg."
        )
        db.add_all([n1, n2])
        db.commit()

        return jsonify({
            "success": True,
            "message": "Transaction completed successfully!",
            "transaction": trans.to_dict()
        }), 201
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Failed to record transaction: {str(e)}", "success": False}), 500
