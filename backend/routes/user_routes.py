from flask import Blueprint, request, jsonify, g
from backend.models import Notification
from backend.database import SessionLocal
from backend.utils.auth_helpers import login_required

user_bp = Blueprint("user", __name__, url_prefix="/api")

@user_bp.route("/notifications", methods=["GET"])
@login_required()
def get_notifications():
    user = g.current_user
    db = g.db
    notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).all()
    unread_count = sum(1 for n in notifs if not n.is_read)
    return jsonify({
        "success": True,
        "unread_count": unread_count,
        "count": len(notifs),
        "notifications": [n.to_dict() for n in notifs]
    }), 200

@user_bp.route("/notifications/<int:notif_id>/read", methods=["PUT"])
@login_required()
def mark_notification_read(notif_id):
    user = g.current_user
    db = g.db
    notif = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == user.id).first()
    if notif:
        notif.is_read = True
        db.commit()
    return jsonify({"success": True, "message": "Marked as read."}), 200

@user_bp.route("/notifications/read-all", methods=["PUT"])
@login_required()
def mark_all_notifications_read():
    user = g.current_user
    db = g.db
    db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == False).update({"is_read": True})
    db.commit()
    return jsonify({"success": True, "message": "All notifications marked as read."}), 200
