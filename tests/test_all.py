import os
import sys
import json
import unittest

# Add project root to sys.path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, BASE_DIR)

from backend.app import create_app
from backend.models import User, WasteListing, Transaction
from backend.database import SessionLocal

class FarmWastePlatformTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()

    def test_01_health_check(self):
        """Verify the health status endpoint."""
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["short_name"], "FarmWaste AI")

    def test_02_farmer_login(self):
        """Verify farmer demo login and token generation."""
        res = self.client.post("/api/auth/login", json={
            "email": "farmer@example.com",
            "password": "farmer123"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertIn("token", data)
        self.assertEqual(data["user"]["role"], "farmer")
        self.assertEqual(data["user"]["email"], "farmer@example.com")

    def test_03_buyer_login(self):
        """Verify buyer demo login."""
        res = self.client.post("/api/auth/login", json={
            "email": "buyer@example.com",
            "password": "buyer123"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["user"]["role"], "buyer")

    def test_04_user_registration(self):
        """Verify new farmer registration."""
        import uuid
        unique_email = f"murugan_{uuid.uuid4().hex[:6]}@example.com"
        res = self.client.post("/api/auth/register", json={
            "name": "Murugan Agro",
            "email": unique_email,
            "phone": "+91 99988 77766",
            "password": "password123",
            "role": "farmer",
            "location": "Aruppukottai",
            "farm_size": "5 Acres",
            "soil_type": "Clay Soil"
        })
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertIn("token", data)

    def test_05_ai_waste_identification(self):
        """Verify AI waste identification and suggested uses."""
        res = self.client.post("/api/ai/identify-waste", json={
            "waste_type": "Rice Straw"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["waste_type"], "Rice Straw")
        self.assertGreaterEqual(data["confidence"], 0.90)
        self.assertIn("Cattle Feed", data["suggested_uses"])
        self.assertIn("Biofuel", data["suggested_uses"])

    def test_06_ml_price_estimation(self):
        """Verify ML price estimation for 500kg Rice Straw."""
        res = self.client.post("/api/waste/estimate-price", json={
            "waste_type": "Rice Straw",
            "quantity": 500,
            "unit": "kg",
            "location": "Virudhunagar"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["estimated_price"], 3.50)
        self.assertEqual(data["estimated_total"], 1750.0)
        self.assertEqual(data["market_demand"], "High")

    def test_07_buyer_matching(self):
        """Verify intelligent buyer matching and scoring."""
        res = self.client.get("/api/buyers/match?waste_type=Rice%20Straw&quantity=500&latitude=9.5872&longitude=77.9575")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertGreater(data["count"], 0)
        buyers = data["buyers"]
        # Best match should be flagged
        best_match = buyers[0]
        self.assertTrue(best_match["is_best_match"])
        self.assertIn("ABC Cattle", best_match["business_name"])

    def test_08_create_waste_listing(self):
        """Verify creating a waste listing with auth token."""
        # Login first
        login_res = self.client.post("/api/auth/login", json={
            "email": "farmer@example.com",
            "password": "farmer123"
        })
        token = login_res.get_json()["token"]

        res = self.client.post(
            "/api/waste",
            json={
                "waste_type": "Rice Straw",
                "quantity": 500,
                "unit": "kg",
                "location": "Virudhunagar Farm Block A",
                "latitude": 9.5872,
                "longitude": 77.9575,
                "description": "Test straw batch"
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["listing"]["quantity"], 500.0)

    def test_09_offer_and_transaction_flow(self):
        """Verify the full offer creation, acceptance, and transaction settlement."""
        login_res = self.client.post("/api/auth/login", json={
            "email": "farmer@example.com",
            "password": "farmer123"
        })
        token = login_res.get_json()["token"]

        # Create offer
        offer_res = self.client.post(
            "/api/offers",
            json={
                "listing_id": 1,
                "buyer_id": 4, # Green Biofuel
                "offered_price": 4.10,
                "quantity": 500.0,
                "message": "Ready to buy 500 kg at 4.10/kg"
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(offer_res.status_code, 201)
        offer_id = offer_res.get_json()["offer"]["id"]

        # Accept offer
        accept_res = self.client.put(
            f"/api/offers/{offer_id}",
            json={"status": "Accepted"},
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(accept_res.status_code, 200)
        self.assertEqual(accept_res.get_json()["offer"]["status"], "Accepted")

        # Verify transaction created
        trans_res = self.client.get(
            "/api/transactions",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(trans_res.status_code, 200)
        self.assertGreater(trans_res.get_json()["count"], 0)

    def test_10_land_analysis_and_crop_recommendation(self):
        """Verify AI Land Analysis and ML crop recommendation."""
        res = self.client.post("/api/land/analyze", json={
            "soil_type": "Loamy Soil",
            "moisture": "Medium",
            "water_availability": "Good"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["analysis"]["soil_type"], "Loamy Soil")
        self.assertGreaterEqual(len(data["recommended_crops"]), 4)
        
        # Check first crop is Rice
        top_crop = data["recommended_crops"][0]
        self.assertEqual(top_crop["crop_name"], "Rice")
        self.assertEqual(top_crop["expected_yield"], "4.5 tons/acre")

    def test_11_crop_price_comparison(self):
        """Verify Crop Price Comparison across regional markets."""
        res = self.client.get("/api/crop/price-comparison?crop=Rice")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["crop"], "Rice")
        self.assertIn("Market B", data["summary"]["best_market_to_sell"])
        self.assertEqual(data["summary"]["highest_price"], 38.0)

    def test_12_chat_assistant_english(self):
        """Verify Moothy's Pet AI assistant in English."""
        res = self.client.post("/api/messages/assistant", json={
            "query": "How much is rice straw worth per kg?",
            "lang": "en"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertIn("Rice Straw", data["reply"])
        self.assertIn("Moothy's Pet", data["reply"])
        self.assertGreaterEqual(len(data["suggested_actions"]), 1)

    def test_13_chat_assistant_tamil(self):
        """Verify Moothy's Pet AI assistant in Tamil."""
        res = self.client.post("/api/messages/assistant", json={
            "query": "வைக்கோல் விலை என்ன?",
            "lang": "ta"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertIn("மூத்தியின் செல்லப் பிராணி", data["reply"])
        self.assertIn("வைக்கோல்", data["reply"])
        self.assertGreaterEqual(len(data["suggested_actions"]), 1)

    def test_14_chat_assistant_hindi(self):
        """Verify Moothy's Pet AI assistant in Hindi."""
        res = self.client.post("/api/messages/assistant", json={
            "query": "पराली का भाव क्या है?",
            "lang": "hi"
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertIn("मूथीज पेट", data["reply"])
        self.assertIn("पराली", data["reply"])
        self.assertGreaterEqual(len(data["suggested_actions"]), 1)

    def test_15_chat_assistant_all_8_languages(self):
        """Verify Moothy's Pet AI assistant responds across all 8 supported languages."""
        languages = ["en", "ta", "hi", "te", "kn", "ml", "mr", "bn"]
        for lang in languages:
            res = self.client.post("/api/messages/assistant", json={
                "query": "hello",
                "lang": lang
            })
            self.assertEqual(res.status_code, 200, f"Failed on language {lang}")
            data = res.get_json()
            self.assertTrue(data["success"])
            self.assertIn("reply", data)
            self.assertTrue(len(data["reply"]) > 20)
            self.assertGreaterEqual(len(data.get("suggested_actions", [])), 1)

    def test_16_frontend_i18n_all_languages_complete(self):
        """Verify frontend/js/i18n.js has exactly 100% complete keys across all 8 languages."""
        import re
        import os
        i18n_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "js", "i18n.js")
        with open(i18n_path, "r", encoding="utf-8") as f:
            content = f.read()
        
        langs = ["en", "ta", "hi", "te", "kn", "ml", "mr", "bn"]
        lang_keys = {}
        for lang in langs:
            m = re.search(r'(\b' + lang + r'\s*:\s*\{)(.*?)(?=\n\s*[a-z]{2}\s*:\s*\{|\n\s*\},?\s*\n\s*getLanguage)', content, re.DOTALL)
            self.assertIsNotNone(m, f"Could not find dictionary for language: {lang}")
            keys = re.findall(r'^\s*([a-zA-Z0-9_]+)\s*:', m.group(2), re.MULTILINE)
            lang_keys[lang] = set(keys)
            self.assertEqual(len(keys), 102, f"Language {lang} expected 102 keys, found {len(keys)}")

        ref_en = lang_keys["en"]
        for lang in langs:
            missing = ref_en - lang_keys[lang]
            self.assertEqual(len(missing), 0, f"Language {lang} is missing keys: {missing}")

if __name__ == "__main__":
    unittest.main(verbosity=2)
