from flask import Blueprint, request, jsonify, g
from backend.models import BuyerOffer, WasteListing, User, Transaction, Notification
from backend.database import SessionLocal
from backend.utils.auth_helpers import login_required

offer_bp = Blueprint("offers", __name__, url_prefix="/api/offers")

@offer_bp.route("", methods=["GET"])
@login_required()
def get_offers():
    user = g.current_user
    db = g.db
    listing_id = request.args.get("listing_id")
    
    query = db.query(BuyerOffer)
    if listing_id:
        query = query.filter(BuyerOffer.waste_listing_id == int(listing_id))
    elif user.role == "farmer":
        # Offers for this farmer's listings
        query = query.join(WasteListing).filter(WasteListing.farmer_id == user.id)
    elif user.role == "buyer":
        # Offers made by this buyer
        query = query.filter(BuyerOffer.buyer_id == user.id)
        
    offers = query.order_by(BuyerOffer.created_at.desc()).all()
    return jsonify({
        "success": True,
        "count": len(offers),
        "offers": [o.to_dict() for o in offers]
    }), 200

@offer_bp.route("", methods=["POST"])
@login_required()
def create_offer():
    user = g.current_user
    db = g.db
    data = request.get_json(silent=True) or request.form.to_dict()

    listing_id = data.get("listing_id") or data.get("waste_listing_id")
    if not listing_id:
        return jsonify({"error": "Listing ID is required", "success": False}), 400

    listing = db.query(WasteListing).filter(WasteListing.id == int(listing_id)).first()
    if not listing:
        return jsonify({"error": "Waste listing not found", "success": False}), 404

    # Offer can be initiated by buyer to farmer, OR by farmer contacting a buyer
    buyer_id = None
    if user.role == "buyer":
        buyer_id = user.id
    else:
        # Farmer contacting a specific buyer
        buyer_id = data.get("buyer_id")
        if not buyer_id:
            # Pick first available buyer
            first_b = db.query(User).filter(User.role == "buyer").first()
            buyer_id = first_b.id if first_b else user.id

    offered_price = float(data.get("offered_price", 3.80))
    quantity = float(data.get("quantity", listing.quantity))
    message = data.get("message", f"Interested in procuring {quantity} {listing.unit} of {listing.waste_type} at ₹{offered_price}/kg.")

    try:
        offer = BuyerOffer(
            waste_listing_id=listing.id,
            buyer_id=int(buyer_id),
            offered_price=offered_price,
            quantity=quantity,
            message=message,
            status="Pending"
        )
        db.add(offer)

        # Update listing status to Buyer Contacted
        if listing.status == "Available":
            listing.status = "Buyer Contacted"

        # Dispatch notification to recipient
        recipient_id = listing.farmer_id if user.id == buyer_id else buyer_id
        notif = Notification(
            user_id=int(recipient_id),
            title="New Offer / Inquiry Received",
            message=f"{user.name} submitted an offer of ₹{offered_price:.2f}/kg for {listing.waste_type} ({quantity} {listing.unit})."
        )
        db.add(notif)
        db.commit()

        return jsonify({
            "success": True,
            "message": "Offer sent successfully!",
            "offer": offer.to_dict()
        }), 201
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Failed to create offer: {str(e)}", "success": False}), 500

@offer_bp.route("/<int:offer_id>", methods=["PUT"])
@login_required()
def update_offer_status(offer_id):
    user = g.current_user
    db = g.db
    data = request.get_json(silent=True) or {}
    new_status = data.get("status") # Accepted, Rejected, Countered

    offer = db.query(BuyerOffer).filter(BuyerOffer.id == offer_id).first()
    if not offer:
        return jsonify({"error": "Offer not found", "success": False}), 404

    listing = offer.waste_listing

    try:
        if new_status:
            offer.status = new_status
            
        if "offered_price" in data:
            offer.offered_price = float(data["offered_price"])
        if "message" in data:
            offer.message = data["message"]

        # When an offer is Accepted, transition listing to Sold and generate Transaction automatically
        if new_status == "Accepted":
            listing.status = "Sold"
            total_amt = round(offer.offered_price * offer.quantity, 2)
            
            existing_trans = db.query(Transaction).filter(Transaction.listing_id == listing.id).first()
            if not existing_trans:
                trans = Transaction(
                    listing_id=listing.id,
                    farmer_id=listing.farmer_id,
                    buyer_id=offer.buyer_id,
                    quantity=offer.quantity,
                    price=offer.offered_price,
                    total_amount=total_amt,
                    status="Completed"
                )
                db.add(trans)

            # Notifications
            n_farmer = Notification(
                user_id=listing.farmer_id,
                title="Deal Accepted & Finalized!",
                message=f"Deal for {listing.waste_type} ({offer.quantity} {listing.unit}) accepted at ₹{offer.offered_price}/kg. Total: ₹{total_amt:,.2f}."
            )
            n_buyer = Notification(
                user_id=offer.buyer_id,
                title="Offer Accepted by Farmer!",
                message=f"Offer for {listing.waste_type} was accepted. Delivery / pickup can now proceed."
            )
            db.add_all([n_farmer, n_buyer])

        db.commit()
        return jsonify({
            "success": True,
            "message": f"Offer {new_status or 'updated'} successfully!",
            "offer": offer.to_dict()
        }), 200
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Failed to update offer: {str(e)}", "success": False}), 500
