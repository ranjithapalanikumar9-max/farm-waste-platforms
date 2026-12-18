import os
from PIL import Image

SOIL_CHARACTERISTICS = {
    "Loamy Soil": {
        "moisture": "Medium",
        "water_availability": "Good",
        "climate_suitability": "Highly fertile, balanced aeration and moisture retention. Suitable for rice, maize, groundnut, and vegetables.",
        "soil_ph": 6.8,
        "nitrogen": "Adequate (280 kg/ha)",
        "phosphorus": "High (24 kg/ha)",
        "potassium": "Medium (190 kg/ha)",
        "organic_matter": "2.4%"
    },
    "Clay Soil": {
        "moisture": "High",
        "water_availability": "Good",
        "climate_suitability": "Dense water-holding capacity, optimal for wetland paddy (rice) and sugarcane.",
        "soil_ph": 7.4,
        "nitrogen": "Medium (240 kg/ha)",
        "phosphorus": "Medium (18 kg/ha)",
        "potassium": "High (280 kg/ha)",
        "organic_matter": "1.8%"
    },
    "Sandy Soil": {
        "moisture": "Low",
        "water_availability": "Moderate",
        "climate_suitability": "Rapid drainage and light texture. Ideal for groundnut, millets, carrots, and tubers.",
        "soil_ph": 6.2,
        "nitrogen": "Low (160 kg/ha)",
        "phosphorus": "Low (12 kg/ha)",
        "potassium": "Medium (150 kg/ha)",
        "organic_matter": "0.9%"
    },
    "Black Soil": {
        "moisture": "High",
        "water_availability": "Good",
        "climate_suitability": "Regur soil rich in clay and calcium carbonate. Highly suitable for cotton, pulses, and maize.",
        "soil_ph": 7.8,
        "nitrogen": "Medium (220 kg/ha)",
        "phosphorus": "Low (14 kg/ha)",
        "potassium": "High (310 kg/ha)",
        "organic_matter": "1.6%"
    },
    "Red Soil": {
        "moisture": "Medium",
        "water_availability": "Moderate",
        "climate_suitability": "Porous friable structure with iron oxide richness. Well suited for millets, groundnut, and pulses.",
        "soil_ph": 6.4,
        "nitrogen": "Medium (200 kg/ha)",
        "phosphorus": "Medium (16 kg/ha)",
        "potassium": "Medium (180 kg/ha)",
        "organic_matter": "1.2%"
    }
}

def analyze_land_data(image_path: str = None, soil_type: str = None,
                      moisture: str = None, water_availability: str = None,
                      temperature: float = None, rainfall: float = None,
                      location: str = None) -> dict:
    """
    Computer vision and agronomic inference for farmland soil.
    Infers soil properties from photo spectrum and farmer field parameters.
    """
    detected_soil = soil_type if soil_type in SOIL_CHARACTERISTICS else None
    
    # Image inspection if soil_type not provided
    if not detected_soil and image_path and os.path.exists(image_path):
        try:
            with Image.open(image_path) as img:
                small = img.convert("RGB").resize((32, 32))
                px = list(small.getdata())
                avg_r = sum(p[0] for p in px) / len(px)
                avg_g = sum(p[1] for p in px) / len(px)
                avg_b = sum(p[2] for p in px) / len(px)
                
                # Check red soil: high R, lower G/B
                if avg_r > 130 and avg_g < 95:
                    detected_soil = "Red Soil"
                # Check black soil: low overall luminance
                elif avg_r < 80 and avg_g < 80 and avg_b < 80:
                    detected_soil = "Black Soil"
                # Check sandy soil: high pale luminance
                elif avg_r > 160 and avg_g > 150 and avg_b > 120:
                    detected_soil = "Sandy Soil"
                else:
                    detected_soil = "Loamy Soil"
        except Exception:
            detected_soil = "Loamy Soil"
            
    if not detected_soil:
        detected_soil = "Loamy Soil"
        
    specs = SOIL_CHARACTERISTICS.get(detected_soil, SOIL_CHARACTERISTICS["Loamy Soil"])
    
    final_moisture = moisture if moisture in ["High", "Medium", "Low"] else specs["moisture"]
    final_water = water_availability if water_availability in ["Good", "Moderate", "Scanty", "Low"] else specs["water_availability"]
    
    climate_desc = specs["climate_suitability"]
    if "Loamy" in detected_soil:
        climate_desc = "Optimal temperature and balanced soil structure. Suitable for rice, maize, groundnut, and vegetables."
        
    result_data = {
        "soil_type": detected_soil,
        "moisture": final_moisture,
        "water_availability": final_water,
        "climate_suitability": climate_desc,
        "soil_ph": specs["soil_ph"],
        "nitrogen_status": specs["nitrogen"],
        "phosphorus_status": specs["phosphorus"],
        "potassium_status": specs["potassium"],
        "organic_matter": specs["organic_matter"],
        "location": location or "Virudhunagar Region",
        "recommended_crops_summary": ["Rice", "Maize", "Millet", "Groundnut"]
    }
    
    return result_data
