import os
import uuid
from werkzeug.utils import secure_filename
from PIL import Image, ImageDraw, ImageFont
from backend.config import Config

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}

def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def save_uploaded_file(file_storage, subfolder: str = "") -> str:
    if not file_storage or not allowed_file(file_storage.filename):
        raise ValueError("Invalid file format. Only JPG, PNG, and WebP are supported.")
        
    ext = file_storage.filename.rsplit(".", 1)[1].lower()
    unique_filename = f"{uuid.uuid4().hex[:12]}_{secure_filename(file_storage.filename)}"
    if not unique_filename.endswith(f".{ext}"):
        unique_filename = f"{unique_filename}.{ext}"
        
    target_dir = os.path.join(Config.UPLOAD_FOLDER, subfolder) if subfolder else Config.UPLOAD_FOLDER
    os.makedirs(target_dir, exist_ok=True)
    
    file_path = os.path.join(target_dir, unique_filename)
    file_storage.save(file_path)
    
    # Return URL path suitable for client display
    url_path = f"/uploads/{subfolder}/{unique_filename}" if subfolder else f"/uploads/{unique_filename}"
    return url_path

def generate_demo_images_if_needed():
    """Generate realistic farm demo images for initial listings if they don't exist."""
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    
    demo_files = {
        "demo_ricestraw.jpg": ("Rice Straw", (234, 179, 8), (161, 98, 7), "Golden Paddy Straw Bundles - 500 kg"),
        "demo_coconuthusk.jpg": ("Coconut Husk", (180, 83, 9), (120, 53, 15), "Dry Coconut Husks for Coir & Fuel - 1200 kg"),
        "demo_sugarcane.jpg": ("Sugarcane Waste", (101, 163, 13), (77, 124, 15), "Crushed Bagasse Post-Milling - 2500 kg"),
        "demo_vegetable.jpg": ("Vegetable Waste", (34, 197, 94), (21, 128, 61), "Green Agricultural & Mandi Residue - 350 kg"),
        "demo_land.jpg": ("Farmland Sample", (168, 85, 247), (126, 34, 206), "Loamy Soil Field - Virudhunagar Block")
    }
    
    for filename, (title, color_top, color_bottom, caption) in demo_files.items():
        filepath = os.path.join(Config.UPLOAD_FOLDER, filename)
        if not os.path.exists(filepath):
            img = Image.new("RGB", (640, 400), color=color_bottom)
            draw = ImageDraw.Draw(img)
            
            # Draw subtle gradient / horizon stripes
            for y in range(400):
                ratio = y / 400.0
                r = int(color_top[0] * (1 - ratio) + color_bottom[0] * ratio)
                g = int(color_top[1] * (1 - ratio) + color_bottom[1] * ratio)
                b = int(color_top[2] * (1 - ratio) + color_bottom[2] * ratio)
                draw.line([(0, y), (640, y)], fill=(r, g, b))
                
            # Draw decorative badge box
            draw.rectangle([(40, 60), (600, 340)], fill=(0, 0, 0, 80), outline=(255, 255, 255), width=2)
            
            # Simple text rendering without requiring system ttf fonts
            draw.text((60, 110), f"[ FarmWaste AI Image ]", fill=(255, 255, 255))
            draw.text((60, 160), f"Category: {title}", fill=(255, 255, 255))
            draw.text((60, 210), caption, fill=(240, 240, 240))
            draw.text((60, 270), "Verified Agricultural Sample - High Value Grade", fill=(187, 247, 208))
            
            img.save(filepath, "JPEG", quality=85)
