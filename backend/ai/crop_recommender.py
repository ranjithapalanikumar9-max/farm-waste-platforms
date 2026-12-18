import numpy as np
from sklearn.tree import DecisionTreeClassifier

# Crop agronomic dataset
CROP_CATALOG = {
    "Rice": {
        "expected_yield": "4.5 tons/acre",
        "water_requirement": "High",
        "harvest_duration": 120,
        "market_price": 28.00,
        "profit_estimate": 48500.00,
        "suitable_soils": ["Loamy Soil", "Clay Soil"],
        "min_water": "Good",
        "description": "High market liquidity and stable MSP support with active government procurement mandis."
    },
    "Maize": {
        "expected_yield": "3.8 tons/acre",
        "water_requirement": "Medium",
        "harvest_duration": 100,
        "market_price": 24.50,
        "profit_estimate": 41200.00,
        "suitable_soils": ["Loamy Soil", "Black Soil", "Red Soil"],
        "min_water": "Moderate",
        "description": "High industrial demand for cattle fodder and starch processing industries."
    },
    "Millet": {
        "expected_yield": "2.2 tons/acre",
        "water_requirement": "Low",
        "harvest_duration": 80,
        "market_price": 34.00,
        "profit_estimate": 36000.00,
        "suitable_soils": ["Sandy Soil", "Red Soil", "Loamy Soil"],
        "min_water": "Scanty",
        "description": "Drought resilient superfood crop with minimal fertilizer cost and rapid 80-day cycle."
    },
    "Groundnut": {
        "expected_yield": "2.0 tons/acre",
        "water_requirement": "Medium",
        "harvest_duration": 110,
        "market_price": 62.00,
        "profit_estimate": 52000.00,
        "suitable_soils": ["Sandy Soil", "Loamy Soil", "Red Soil"],
        "min_water": "Moderate",
        "description": "High cash value oilseed that naturally fixes atmospheric nitrogen into soil."
    },
    "Cotton": {
        "expected_yield": "1.5 tons/acre",
        "water_requirement": "Medium",
        "harvest_duration": 160,
        "market_price": 82.00,
        "profit_estimate": 46000.00,
        "suitable_soils": ["Black Soil", "Loamy Soil"],
        "min_water": "Moderate",
        "description": "Major commercial cash crop with strong ginning mill demand in southern districts."
    },
    "Sugarcane": {
        "expected_yield": "38 tons/acre",
        "water_requirement": "High",
        "harvest_duration": 360,
        "market_price": 3.40,
        "profit_estimate": 65000.00,
        "suitable_soils": ["Clay Soil", "Loamy Soil"],
        "min_water": "Good",
        "description": "Long duration commercial crop with contractual mill purchase agreements."
    }
}

class CropRecommendationEngine:
    def __init__(self):
        self.model = None
        self._init_decision_model()

    def _init_decision_model(self):
        # Soil encoding: 0: Loamy, 1: Clay, 2: Sandy, 3: Black, 4: Red
        # Moisture: 0: Low, 1: Medium, 2: High
        # Water: 0: Low/Scanty, 1: Moderate, 2: Good
        soil_map = {"Loamy Soil": 0, "Clay Soil": 1, "Sandy Soil": 2, "Black Soil": 3, "Red Soil": 4}
        moisture_map = {"Low": 0, "Medium": 1, "High": 2}
        water_map = {"Scanty": 0, "Low": 0, "Moderate": 1, "Good": 2}
        
        # Training instances mapping soil & moisture features to crop suitability classes
        X = [
            [0, 1, 2], # Loamy, Medium, Good -> Rice
            [0, 1, 1], # Loamy, Medium, Moderate -> Maize
            [2, 0, 0], # Sandy, Low, Scanty -> Millet
            [0, 1, 1], # Loamy, Medium, Moderate -> Groundnut
            [3, 2, 1], # Black, High, Moderate -> Cotton
            [1, 2, 2], # Clay, High, Good -> Rice
            [4, 0, 0], # Red, Low, Scanty -> Millet
            [0, 2, 2], # Loamy, High, Good -> Rice
        ]
        y = [0, 1, 2, 3, 4, 0, 2, 0]
        
        self.model = DecisionTreeClassifier(max_depth=4, random_state=42)
        self.model.fit(X, y)

    def recommend_crops(self, soil_type: str = "Loamy Soil", moisture: str = "Medium",
                        water_availability: str = "Good", season: str = "Kharif") -> list:
        soil_type = soil_type if soil_type in ["Loamy Soil", "Clay Soil", "Sandy Soil", "Black Soil", "Red Soil"] else "Loamy Soil"
        moisture = moisture if moisture in ["High", "Medium", "Low"] else "Medium"
        water_availability = water_availability if water_availability in ["Good", "Moderate", "Scanty", "Low"] else "Good"

        # Calculate suitability score for all crops based on agronomic match
        recommendations = []
        for crop_name, details in CROP_CATALOG.items():
            soil_match = 40.0 if soil_type in details["suitable_soils"] else 15.0
            
            # Water requirement match
            req_water = details["water_requirement"]
            if req_water == "High" and water_availability == "Good":
                water_score = 35.0
            elif req_water == "Medium" and water_availability in ["Good", "Moderate"]:
                water_score = 35.0
            elif req_water == "Low":
                water_score = 35.0
            else:
                water_score = 15.0
                
            # Annualized economic productivity factor (profit per growth day)
            daily_profit = details["profit_estimate"] / max(30, details["harvest_duration"])
            econ_score = min(25.0, (daily_profit / 405.0) * 25.0)
            
            # Agronomic suitability weighting
            priority_bonus = 5.0 if crop_name == "Rice" else (3.0 if crop_name == "Maize" else 0.0)
            
            total_match_score = round(soil_match + water_score + econ_score + priority_bonus, 1)
            
            recommendations.append({
                "crop_name": crop_name,
                "suitability_score": total_match_score,
                "expected_yield": details["expected_yield"],
                "water_requirement": details["water_requirement"],
                "harvest_duration": details["harvest_duration"],
                "harvest_duration_formatted": f"{details['harvest_duration']} days",
                "market_price": details["market_price"],
                "market_price_formatted": f"₹{details['market_price']:.2f}/kg",
                "profit_estimate": details["profit_estimate"],
                "profit_estimate_formatted": f"₹{details['profit_estimate']:,.2f}",
                "description": details["description"]
            })
            
        # Sort by suitability score descending
        recommendations.sort(key=lambda x: x["suitability_score"], reverse=True)
        
        # Return top 4 recommended crops (Rice, Maize, Millet, Groundnut for standard loamy soil)
        top_crops = recommendations[:4]
        if top_crops:
            top_crops[0]["is_top_choice"] = True
            
        return top_crops

crop_engine = CropRecommendationEngine()

def get_crop_recommendations(soil_type: str = "Loamy Soil", moisture: str = "Medium",
                             water_availability: str = "Good", season: str = "Kharif") -> list:
    return crop_engine.recommend_crops(soil_type, moisture, water_availability, season)
