import re

def get_ai_assistant_response(query: str, user_context: dict = None, lang: str = "en") -> dict:
    """
    Moothy's Pet - AI Agricultural Advisory Chatbot Engine.
    Provides intelligent answers on agricultural residue valuation, composting,
    biofuel potential, Mandi spot rates, crop suitability, and buyer matching.
    Supports 8 languages: en, ta, hi, te, kn, ml, mr, bn.
    """
    if user_context and "lang" in user_context and not lang:
        lang = user_context["lang"]
    
    q = query.lower().strip()
    lang = (lang or "en").lower()

    # Determine topic
    is_straw = any(w in q for w in ["rice straw", "paddy straw", "straw", "வைக்கோல்", "पराली", "పుల్ల", "గడ్డి", "ಹುಲ್ಲು", "വൈക്കോൽ", "पेंढा", "খড়"])
    is_coconut = any(w in q for w in ["coconut", "husk", "coir", "தேங்காய்", "மட்டை", "नारियल", "కొబ్బరి", "ತೆಂಗಿನ", "തേങ്ങ", "नारळ", "নারকেল"])
    is_sugar = any(w in q for w in ["sugarcane", "bagasse", "கரும்பு", "சக்கை", "गन्ना", "చెరకు", "ಕಬ್ಬು", "കരിമ്പ്", "ऊस", "আখ"])
    is_veggie = any(w in q for w in ["vegetable", "green waste", "காய்கறி", "सब्जी", "కూరగాయలు", "ತರಕಾರಿ", "പച്ചക്കറി", "भाजीपाला", "সবজি"])
    is_crop_soil = any(w in q for w in ["crop", "soil", "loamy", "clay", "seed", "பயிர்", "மண்", "फसल", "मिट्टी", "పంట", "నేల", "ಬೆಳೆ", "ಮಣ್ಣು", "വിള", "മണ്ണ്", "पीक", "মাটি"])
    is_mandi = any(w in q for w in ["mandi", "market price", "rate", "மண்டி", "சந்தை விலை", "मंडी", "भाव", "మార్కెట్", "ಮಾರುಕಟ್ಟೆ", "വിപണി", "বাজার"])
    is_buyer = any(w in q for w in ["buyer", "contact", "sell", "வாங்குபவர்", "விற்பனை", "खरीदार", "बेचना", "కొనుగోలుదారు", "ಖರೀದಿದಾರ", "വാങ്ങുന്നയാൾ", "विक्री", "বিক্রেতা"])
    is_greeting = any(w in q for w in ["hi", "hello", "namaste", "vanakkam", "hey", "வணக்கம்", "नमस्ते", "నమస్కారం", "ನಮಸ್ಕಾರ", "നമസ്കാരം", "नमस्कार", "নমস্কার", "pet", "moothy"])

    # -----------------------------
    # 1. TAMIL (ta)
    # -----------------------------
    if lang == "ta":
        if is_straw:
            return {
                "bot_name": "மூத்தியின் செல்லப் பிராணி (Moothy's Pet)",
                "reply": "🐾 **மூத்தியின் செல்லப் பிராணி (Moothy's Pet) பதில்:**\n\n"
                         "🌾 **நெல் வைக்கோல் மதிப்பு & பயன்பாடுகள்:**\n\n"
                         "• **சந்தை விலை:** கிலோவுக்கு சுமார் **₹3.50 – ₹4.20**.\n"
                         "• **500 கிலோ மதிப்பு:** சுமார் **₹1,750 – ₹2,100** கிடைக்கும்!\n"
                         "• **முக்கிய பயன்பாடுகள்:** மாட்டுத் தீவனம் (ABC Cattle Feed) மற்றும் பயோபியூல் பிரிகெட் (Green Biofuel Industries).\n\n"
                         "💡 *குறிப்பு: வைக்கோலை எரிக்காதீர்கள்! பார்ம்வேஸ்ட் AI மூலம் அருகிலுள்ள வாங்குபவர்களை உடனே கண்டறியலாம்.*",
                "suggested_actions": ["கழிவு பதிவேற்று", "வாங்குபவர்களைக் காண்க", "விலை ஒப்பீடு"]
            }
        elif is_coconut:
            return {
                "bot_name": "மூத்தியின் செல்லப் பிராணி (Moothy's Pet)",
                "reply": "🐾 **மூத்தியின் செல்லப் பிராணி (Moothy's Pet) பதில்:**\n\n"
                         "🥥 **தேங்காய் மட்டை & நார் மதிப்பு:**\n\n"
                         "• **கொள்முதல் விலை:** கிலோவுக்கு **₹4.50 – ₹5.50**.\n"
                         "• **முக்கிய வாங்குபவர்:** தமிழ்நாடு காயர் தயாரிப்புகள் (Pollachi Coir Cluster).\n"
                         "• **பயன்கள்:** கயிறு மற்றும் ஜியோடெக்ஸ்டைல் தயாரிப்பு, நில ஈரப்பதத்தை காக்கும் காயர் பித் உரம்.",
                "suggested_actions": ["கழிவு பதிவேற்று", "வாங்குபவர்களைக் காண்க"]
            }
        elif is_crop_soil:
            return {
                "bot_name": "மூத்தியின் செல்லப் பிராணி (Moothy's Pet)",
                "reply": "🐾 **மூத்தியின் செல்லப் பிராணி (Moothy's Pet) பயிர் வழிகாட்டி:**\n\n"
                         "🌱 **வண்டல் / செம்மண்ணுக்கு ஏற்ற பயிர்கள்:**\n\n"
                         "1. **நெல் (Paddy):** ஏக்கருக்கு 4.5 டன் மகசூல், ~₹48,500 நிகர லாபம்.\n"
                         "2. **மக்காச்சோளம் (Maize):** 100 நாள் பயிர், ~₹41,200 லாபம்.\n"
                         "3. **நிலக்கடலை (Groundnut):** அதிக பண மதிப்புள்ள பயிர், ~₹52,000 லாபம்.\n"
                         "4. **தினை (Millet):** 80 நாள் குறைந்த நீர் தேவை பயிர்.\n\n"
                         "எங்கள் 'நில பகுப்பாய்வு' பக்கத்தில் மண் புகைப்படத்தைப் பதிவேற்றலாம்!",
                "suggested_actions": ["நில பகுப்பாய்வு", "பயிர் விலைகள்"]
            }
        elif is_greeting:
            return {
                "bot_name": "மூத்தியின் செல்லப் பிராணி (Moothy's Pet)",
                "reply": "🐾 **வணக்கம் விவசாயி! நான் மூத்தியின் செல்லப் பிராணி (Moothy's Pet)!**\n\n"
                         "விவசாயக் கழிவுகளைப் பணமாக்கவும், மாட்டுத் தீவனம் மற்றும் பயோபியூல் வாங்குபவர்களைக் கண்டுபிடிக்கவும், நிலத்துக்கு ஏற்ற பயிர் ஆலோசனைகளைப் பெறவும் நான் உங்களுக்கு உதவத் தயார்!\n\n"
                         "உங்களுக்கு இன்று என்ன தகவல் வேண்டும்?",
                "suggested_actions": ["500 கிலோ வைக்கோல் விலை", "வாங்குபவர்களைக் காண்க", "நில பகுப்பாய்வு"]
            }

    # -----------------------------
    # 2. HINDI (hi)
    # -----------------------------
    elif lang == "hi":
        if is_straw:
            return {
                "bot_name": "मूथीज पेट (Moothy's Pet)",
                "reply": "🐾 **मूथीज पेट (Moothy's Pet) का उत्तर:**\n\n"
                         "🌾 **धान की पराली का मूल्य और उपयोग:**\n\n"
                         "• **वर्तमान बाजार भाव:** ~₹3.50 – ₹4.20 प्रति किलोग्राम।\n"
                         "• **500 किग्रा का अनुमानित मूल्य:** लगभग **₹1,750 – ₹2,100**!\n"
                         "• **प्रमुख खरीदार:** ABC Cattle Feed (पशु आहार) और Green Biofuel (बायोमास छर्रे)।\n\n"
                         "💡 *सलाह: पराली कभी न जलाएं! इसे सीधे औद्योगिक खरीदारों को बेचकर नकद लाभ कमाएं।*",
                "suggested_actions": ["अपशिष्ट अपलोड करें", "खरीदार खोजें", "मूल्य तुलना"]
            }
        elif is_crop_soil:
            return {
                "bot_name": "मूथीज पेट (Moothy's Pet)",
                "reply": "🐾 **मूथीज पेट (Moothy's Pet) फसल सुझाव:**\n\n"
                         "🌱 **दोमट और उपजाऊ मिट्टी के लिए सर्वोत्तम फसलें:**\n\n"
                         "1. **धान (चावल):** 4.5 टन/एकड़ पैदावार, ~₹48,500 शुद्ध लाभ।\n"
                         "2. **मक्का (Maize):** 100 दिन की अवधि, ~₹41,200 लाभ।\n"
                         "3. **मूंगफली:** अधिक नकद मूल्य और नाइट्रोजन संवर्धन, ~₹52,000 लाभ।\n\n"
                         "अपनी मिट्टी की फोटो अपलोड करने के लिए 'भूमि विश्लेषण' का उपयोग करें!",
                "suggested_actions": ["भूमि विश्लेषण", "फसल मूल्य"]
            }
        elif is_greeting:
            return {
                "bot_name": "मूथीज पेट (Moothy's Pet)",
                "reply": "🐾 **नमस्ते किसान भाई! मैं मूथी का वफादार साथी 'मूथीज पेट' (Moothy's Pet) हूँ!**\n\n"
                         "मैं आपको फसल अवशेषों से अधिकतम आय कमाने, खाद बनाने और सही खरीदार से जुड़ने में मदद करूँगा।\n\n"
                         "आज आप क्या जानना चाहते हैं?",
                "suggested_actions": ["धान पराली का भाव", "पास के खरीदार", "भूमि विश्लेषण"]
            }

    # -----------------------------
    # 3. TELUGU (te)
    # -----------------------------
    elif lang == "te":
        if is_straw or is_greeting:
            return {
                "bot_name": "మూతీస్ పెట్ (Moothy's Pet)",
                "reply": "🐾 **నమస్కారం! నేను మూతీస్ పెట్ (Moothy's Pet)!**\n\n"
                         "🌾 **వరి గడ్డి మరియు వ్యర్థాల విలువ:**\n\n"
                         "• ప్రస్తుత మార్కెట్ ధర: కిలోకు **₹3.50 – ₹4.20**.\n"
                         "• 500 కిలోల గడ్డి విలువ: సుమారు **₹1,750 – ₹2,100**.\n"
                         "• పశువుల దాణా మరియు బయోఫ్యూయల్ పరిశ్రమలు వీటిని నేరుగా కొనుగోలు చేస్తాయి.\n\n"
                         "మీ వ్యవసాయ వ్యర్థాల వివరాలను అప్‌లోడ్ చేసి సమీప కొనుగోలుదారులను సంప్రదించండి!",
                "suggested_actions": ["వ్యర్థాలు అప్‌లోడ్ చేయండి", "కొనుగోలుదారులు"]
            }

    # -----------------------------
    # 4. KANNADA (kn)
    # -----------------------------
    elif lang == "kn":
        if is_straw or is_greeting:
            return {
                "bot_name": "ಮೂತೀಸ್ ಪೆಟ್ (Moothy's Pet)",
                "reply": "🐾 **ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರರೇ! ನಾನು ಮೂತೀಸ್ ಪೆಟ್ (Moothy's Pet)!**\n\n"
                         "🌾 **ಭತ್ತದ ಹುಲ್ಲು ಮತ್ತು ಕೃಷಿ ತ್ಯಾಜ್ಯದ ಮೌಲ್ಯ:**\n\n"
                         "• ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ದರ: ಕೆಜಿಗೆ **₹3.50 – ₹4.20**.\n"
                         "• 500 ಕೆಜಿ ಹುಲ್ಲಿಗೆ ಅಂದಾಜು **₹1,750 – ₹2,100** ಸಿಗಲಿದೆ.\n"
                         "• ದನಗಳ ಮೇವು ಮತ್ತು ಜೈವಿಕ ಇಂಧನ ಘಟಕಗಳಿಗೆ ನೇರವಾಗಿ ಮಾರಾಟ ಮಾಡಿ ಲಾಭ ಗಳಿಸಿ!",
                "suggested_actions": ["ತ್ಯಾಜ್ಯ ಅಪ್‌ಲೋಡ್", "ಖರೀದಿದಾರರು"]
            }

    # -----------------------------
    # 5. MALAYALAM (ml)
    # -----------------------------
    elif lang == "ml":
        if is_straw or is_coconut or is_greeting:
            return {
                "bot_name": "മൂത്തീസ് പെറ്റ് (Moothy's Pet)",
                "reply": "🐾 **നമസ്കാരം കർഷക സുഹൃത്തേ! ഞാൻ മൂത്തീസ് പെറ്റ് (Moothy's Pet)!**\n\n"
                         "🥥 **കാർഷിക അവശിഷ്ടങ്ങളുടെ മൂല്യം:**\n\n"
                         "• വൈക്കോൽ വില: കിലോയ്ക്ക് **₹3.50 – ₹4.20**.\n"
                         "• ചകിരി / ചിരട്ട വില: കിലോയ്ക്ക് **₹4.50 – ₹5.50**.\n"
                         "• കമ്പോസ്റ്റിംഗിനും ബയോഫ്യുവൽ കമ്പനികൾക്കും ആവശ്യാനുസരണം വിൽക്കാം.\n\n"
                         "വിശദാംശങ്ങൾ അറിയാൻ അവശിഷ്ടങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക!",
                "suggested_actions": ["മാലിന്യം അപ്‌ലോഡ്", "വാങ്ങുന്നവർ"]
            }

    # -----------------------------
    # 6. MARATHI (mr)
    # -----------------------------
    elif lang == "mr":
        if is_straw or is_greeting:
            return {
                "bot_name": "मूथीज पेट (Moothy's Pet)",
                "reply": "🐾 **नमस्कार शेतकरी मित्रांनो! मी मूथीज पेट (Moothy's Pet) आहे!**\n\n"
                         "🌾 **भाताचा पेंढा आणि शेतातील कचऱ्याचे मूल्य:**\n\n"
                         "• सध्याचा बाजार भाव: **₹३.५० – ₹४.२०** प्रति किलो.\n"
                         "• ५०० किलो पेंढ्यापासून अंदाजे **₹१,७५० – ₹२,१००** उत्पन्न मिळेल.\n"
                         "• जनावरांचे खाद्य आणि बायोफ्युएल कंपन्यांशी थेट संपर्क साधा!",
                "suggested_actions": ["कचरा अपलोड करा", "खरेदीदार शोधा"]
            }

    # -----------------------------
    # 7. BENGALI (bn)
    # -----------------------------
    elif lang == "bn":
        if is_straw or is_greeting:
            return {
                "bot_name": "মুথির পোষা প্রাণী (Moothy's Pet)",
                "reply": "🐾 **নমস্কার কৃষক ভাই! আমি মুথির পোষা প্রাণী (Moothy's Pet)!**\n\n"
                         "🌾 **ধানের খড় ও কৃষি বর্জ্যের মূল্য:**\n\n"
                         "• বর্তমান বাজার দর: কেজি প্রতি **₹৩.৫০ – ₹৪.২০**।\n"
                         "• ৫০০ কেজি খড় থেকে প্রায় **₹১,৭৫০ – ₹২,১০০** আয় সম্ভব।\n"
                         "• খড় পোড়াবেন না, আমাদের প্ল্যাটফর্মের মাধ্যমে সরাসরি ক্রেতাদের কাছে বিক্রি করুন!",
                "suggested_actions": ["বর্জ্য আপলোড", "ক্রেতা খুঁজুন"]
            }

    # -----------------------------
    # 8. ENGLISH (en - Default)
    # -----------------------------
    if is_straw:
        if "price" in q or "worth" in q or "cost" in q or "earn" in q or "sell" in q:
            return {
                "bot_name": "Moothy's Pet (AI Advisor)",
                "reply": "🐾 **Moothy's Pet says:**\n\n"
                         "🌾 **Rice Straw Value & Pricing:**\n\n"
                         "• **Current Market Rate:** ~₹3.50 – ₹4.20 per kg in southern & central hubs.\n"
                         "• **Estimated Lot Value:** 500 kg yields approx **₹1,750 – ₹2,100**; 1 Ton yields **₹3,500 – ₹4,200**.\n"
                         "• **Top Industrial Buyers:** ABC Cattle Feed Corp (fodder enrichment) and Green Biofuel Industries (biomass briquettes).\n\n"
                         "💡 *Pro-Tip from Moothy's Pet: Ensure straw is bundled dry (moisture < 15%) for premium buyer quotes!*",
                "suggested_actions": ["Upload Waste", "Find Nearby Buyers", "Price Comparison"]
            }
        elif "compost" in q or "reuse" in q or "use" in q:
            return {
                "bot_name": "Moothy's Pet (AI Advisor)",
                "reply": "🐾 **Moothy's Pet says:**\n\n"
                         "♻️ **Rice Straw Reuse & Monetization Pathways:**\n\n"
                         "1. **Cattle Feed / Silage:** Chopped and enriched with 2% urea & molasses for high-protein roughage.\n"
                         "2. **Oyster Mushroom Cultivation:** Sterilized straw substrate yields 800g mushrooms per kg straw.\n"
                         "3. **Biofuel Briquettes:** Clean solid biofuel replacing coal in boilers.\n"
                         "4. **Organic Vermicompost:** Blended with cow dung for rich humus within 45 days.\n\n"
                         "🚫 *No stubble burning needed—earn extra income with Moothy's Pet!*",
                "suggested_actions": ["Analyze with AI", "Find Nearby Buyers"]
            }
        else:
            return {
                "bot_name": "Moothy's Pet (AI Advisor)",
                "reply": "🐾 **Moothy's Pet says:**\n\n"
                         "🌾 Rice straw is one of our most active biomass categories! Verified buyers purchase it for cattle fodder, energy briquettes, and paper mills at ₹3.50–₹4.20/kg.\n\n"
                         "Would you like me to calculate your lot value or find buyers within 50 km?",
                "suggested_actions": ["Upload Waste", "Find Nearby Buyers"]
            }

    elif is_coconut:
        return {
            "bot_name": "Moothy's Pet (AI Advisor)",
            "reply": "🐾 **Moothy's Pet says:**\n\n"
                     "🥥 **Coconut Husk & Coir Value Guide:**\n\n"
                     "• **Procurement Rate:** ₹4.50 – ₹5.50 per kg.\n"
                     "• **Primary Uses:** Coir fiber for geotextiles, and washed coir pith for horticulture soil conditioning.\n"
                     "• **Top Buyer:** Tamil Nadu Coir Products (Pollachi Cluster).\n"
                     "• **Biofuel Potential:** Shell char delivers high calorific value (4,200 kcal/kg).",
            "suggested_actions": ["Upload Waste", "Find Nearby Buyers"]
        }

    elif is_sugar:
        return {
            "bot_name": "Moothy's Pet (AI Advisor)",
            "reply": "🐾 **Moothy's Pet says:**\n\n"
                     "🎋 **Sugarcane Bagasse & Residue:**\n\n"
                     "• **Current Market Rate:** ~₹2.60 – ₹3.40 per kg.\n"
                     "• **Key Industrial Uses:** Biomass power generation, biodegradable tableware, and press mud organic compost.\n"
                     "• **Top Buyer:** Green Biofuel Industries & regional sugar cogeneration units.",
            "suggested_actions": ["Upload Waste", "Find Nearby Buyers"]
        }

    elif is_veggie:
        return {
            "bot_name": "Moothy's Pet (AI Advisor)",
            "reply": "🐾 **Moothy's Pet says:**\n\n"
                     "🥬 **Vegetable & Green Waste Recovery:**\n\n"
                     "• **Market Rate:** ~₹1.80 – ₹2.50 per kg.\n"
                     "• **High-Yield Uses:** 30-day organic composting, biomethane/biogas, and Black Soldier Fly (BSF) feed.\n"
                     "• **Top Buyer:** Eco Compost Center & regional biogas cooperatives.",
            "suggested_actions": ["Upload Waste", "Find Nearby Buyers"]
        }

    elif is_crop_soil:
        return {
            "bot_name": "Moothy's Pet (AI Advisor)",
            "reply": "🐾 **Moothy's Pet says:**\n\n"
                     "🌱 **AI Crop Suitability Recommendations:**\n\n"
                     "Based on our agricultural ML model for regional soils:\n\n"
                     "1. **Rice (Paddy):** Optimal for Loamy/Clay soils with good water. Expected yield 4.5 t/acre, ~₹48,500 profit.\n"
                     "2. **Maize:** 100-day harvest, medium water, high fodder demand. Net profit ~₹41,200.\n"
                     "3. **Groundnut:** High cash oilseed, nitrogen-fixing legume, ~₹52,000 profit.\n"
                     "4. **Millet:** 80-day cycle, highly drought-resilient.\n\n"
                     "Try our **Land Analysis** tool to upload your field photo for tailored advice!",
            "suggested_actions": ["Land Analysis", "Crop Prices"]
        }

    elif is_mandi:
        return {
            "bot_name": "Moothy's Pet (AI Advisor)",
            "reply": "🐾 **Moothy's Pet says:**\n\n"
                     "📊 **Regional Mandi Price Intelligence:**\n\n"
                     "• **Rice:** Market B (Madurai Central APMC) offers highest spot rate at **₹38.00/kg** (vs Market A ₹29/kg).\n"
                     "• **Maize:** Market B leads with **₹26.50/kg**.\n"
                     "• **Groundnut:** Strong trade at **₹66.00/kg**.\n\n"
                     "Check the **Crop Prices** tab to compare all regional APMC yards with live charts.",
            "suggested_actions": ["Crop Prices", "Land Analysis"]
        }

    elif is_buyer:
        return {
            "bot_name": "Moothy's Pet (AI Advisor)",
            "reply": "🐾 **Moothy's Pet says:**\n\n"
                     "🤝 **How to Connect with Verified Buyers:**\n\n"
                     "1. Go to **Upload Waste** and enter quantity & location.\n"
                     "2. Click **Analyze with AI** to get your fair price.\n"
                     "3. Open **Find Buyers** to view nearby industries on the Leaflet map.\n"
                     "4. Click **Contact Buyer** to send a quote and complete deal!",
            "suggested_actions": ["Find Nearby Buyers", "Upload Waste"]
        }

    # Greeting or default
    return {
        "bot_name": "Moothy's Pet (AI Advisor)",
        "reply": "🐾 **Woof! Hello farmer, I'm Moothy's Pet!**\n\n"
                 "I am your dedicated AI farm companion on FarmWaste AI. I can help you:\n"
                 "• 💰 Estimate the exact cash value of your agricultural residue\n"
                 "• 🏢 Match with nearby cattle feed, biofuel & compost buyers\n"
                 "• 🌾 Recommend highest-profit crops for your soil\n"
                 "• 📈 Find the best Mandi to sell your harvest\n\n"
                 "What would you like assistance with today?",
        "suggested_actions": ["Check Rice Straw Price", "Find Nearby Buyers", "Land Analysis"]
    }
