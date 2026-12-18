from flask import Blueprint, request, jsonify, g
from sqlalchemy import or_, and_
from backend.models import Message, User
from backend.database import SessionLocal
from backend.utils.auth_helpers import login_required

message_bp = Blueprint("messages", __name__, url_prefix="/api/messages")

@message_bp.route("", methods=["GET"])
@login_required()
def get_messages():
    user = g.current_user
    db = g.db
    other_user_id = request.args.get("user_id")
    listing_id = request.args.get("listing_id")

    query = db.query(Message)
    if other_user_id:
        other_id = int(other_user_id)
        query = query.filter(
            or_(
                and_(Message.sender_id == user.id, Message.receiver_id == other_id),
                and_(Message.sender_id == other_id, Message.receiver_id == user.id)
            )
        )
    else:
        query = query.filter(or_(Message.sender_id == user.id, Message.receiver_id == user.id))

    if listing_id:
        query = query.filter(Message.listing_id == int(listing_id))

    messages = query.order_by(Message.created_at.asc()).all()

    # Mark received as read
    for m in messages:
        if m.receiver_id == user.id and not m.is_read:
            m.is_read = True
    db.commit()

    return jsonify({
        "success": True,
        "count": len(messages),
        "messages": [m.to_dict() for m in messages]
    }), 200

@message_bp.route("", methods=["POST"])
@login_required()
def send_message():
    user = g.current_user
    db = g.db
    data = request.get_json(silent=True) or request.form.to_dict()

    receiver_id = data.get("receiver_id")
    msg_text = data.get("message", "").strip()
    listing_id = data.get("listing_id")

    if not receiver_id or not msg_text:
        return jsonify({"error": "Receiver ID and message content are required", "success": False}), 400

    receiver = db.query(User).filter(User.id == int(receiver_id)).first()
    if not receiver:
        return jsonify({"error": "Receiver not found", "success": False}), 404

    try:
        msg = Message(
            sender_id=user.id,
            receiver_id=receiver.id,
            listing_id=int(listing_id) if listing_id else None,
            message=msg_text,
            is_read=False
        )
        db.add(msg)
        db.commit()

        # In demo mode, if farmer messages a buyer, auto-generate a realistic response after receipt
        reply_msg = None
        if user.role == "farmer" and receiver.role == "buyer":
            buyer_biz = receiver.buyer_profile.business_name if receiver.buyer_profile else receiver.name
            auto_replies = [
                f"Thank you for contacting {buyer_biz}! We received your inquiry regarding agricultural biomass. We can arrange collection and will inspect the lot.",
                f"Hello {user.name}! {buyer_biz} is interested. Is the waste bundled and moisture-controlled? We can send a transport truck this week.",
                f"Greetings! We have verified your inquiry at {buyer_biz}. Our procurement team will review the price and coordinate delivery."
            ]
            import random
            simulated_text = random.choice(auto_replies)
            sim_msg = Message(
                sender_id=receiver.id,
                receiver_id=user.id,
                listing_id=int(listing_id) if listing_id else None,
                message=simulated_text,
                is_read=False
            )
            db.add(sim_msg)
            db.commit()
            reply_msg = sim_msg.to_dict()

        return jsonify({
            "success": True,
            "message": "Message sent successfully!",
            "data": msg.to_dict(),
            "auto_reply": reply_msg
        }), 201
    except Exception as e:
        db.rollback()
        return jsonify({"error": f"Failed to send message: {str(e)}", "success": False}), 500

@message_bp.route("/assistant", methods=["POST"])
def chat_with_ai_assistant():
    """
    AI Agricultural Knowledge Assistant Chat Endpoint.
    Open for both logged-in users and visitors.
    """
    from backend.ai.chat_assistant import get_ai_assistant_response
    data = request.get_json(silent=True) or request.form.to_dict()
    query = data.get("query", "").strip()
    lang = data.get("lang", "en")

    if not query:
        return jsonify({"error": "Query message is required", "success": False}), 400

    user_ctx = None
    if hasattr(g, "current_user") and g.current_user:
        user_ctx = {"name": g.current_user.name, "role": g.current_user.role}

    response = get_ai_assistant_response(query, user_ctx, lang=lang)
    return jsonify({
        "success": True,
        "query": query,
        "lang": response.get("lang", lang),
        "bot_name": response.get("bot_name", "Moothy's Pet 🐾"),
        "reply": response["reply"],
        "suggested_actions": response.get("suggested_actions", [])
    }), 200

