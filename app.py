"""
🌱 AI FARMING - Flask Backend
------------------------------
Provides API endpoints for the Smart Crop Suggestion & Task Management feature.
Connects to Ollama (llava-llama3:8b) for AI-powered crop recommendations.
Also serves the static frontend files.
"""

import os
import json
import traceback
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import ollama

# ---------------------------------------------------------------------------
# Flask App Configuration
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, static_folder=BASE_DIR)
CORS(app)  # Allow cross-origin requests from the frontend


# ---------------------------------------------------------------------------
# Static File Serving (HTML / CSS / JS / Images)
# ---------------------------------------------------------------------------
@app.route("/")
def serve_index():
    """Serve the main index.html landing page."""
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/<path:filename>")
def serve_static(filename):
    """Serve any static file (CSS, JS, images, HTML pages) from the project folder."""
    return send_from_directory(BASE_DIR, filename)


# ---------------------------------------------------------------------------
# API: Smart Crop Prediction  (POST /predict_crop)
# ---------------------------------------------------------------------------
@app.route("/predict_crop", methods=["POST"])
def predict_crop():
    """
    Accept farmer input as JSON, send a structured prompt to Ollama,
    and return the AI-generated crop advisory as JSON.

    Expected JSON body:
      {
        "soil_type": "Loam",
        "land_size": "5",
        "location": "Nashik, Maharashtra",
        "past_crop": "Wheat",
        "water_availability": "Irrigated"
      }

    Returns JSON:
      {
        "success": true,
        "response": "<full AI text>",
        "input_summary": { ... }
      }
    """
    try:
        # --- 1. Validate incoming JSON ---
        data = request.get_json(force=True)

        soil_type = data.get("soil_type", "").strip()
        land_size = data.get("land_size", "").strip()
        location = data.get("location", "").strip()
        past_crop = data.get("past_crop", "").strip()
        water_availability = data.get("water_availability", "").strip()

        # Check required fields
        missing = []
        if not soil_type:
            missing.append("soil_type")
        if not land_size:
            missing.append("land_size")
        if not location:
            missing.append("location")
        if not past_crop:
            missing.append("past_crop")
        if not water_availability:
            missing.append("water_availability")

        if missing:
            return jsonify({
                "success": False,
                "error": f"Missing required fields: {', '.join(missing)}"
            }), 400

        # --- 2. Build the prompt ---
        prompt = f"""You are an advanced Agricultural AI + ML Crop Advisory System.

Farmer Inputs:
- Soil Type: {soil_type}
- Land Size: {land_size} acres
- Location: {location}
- Previous Crop: {past_crop}
- Water Availability: {water_availability}

Perform intelligent crop prediction and planning.

You MUST respond using EXACTLY these four section headings (## format).
Do NOT skip any section. Do NOT leave any section empty.

## 1. Input Summary
Restate and summarize the farmer's input data clearly.

## 2. Best Crop
Recommend the single best crop for this farmer.
Use EXACTLY this format:

Crop Name: <only the crop name, nothing else>

Reason:
<short 2–3 line explanation based on soil, climate, water, and crop rotation>

Do NOT include "+ Reason" in the heading. The heading must be exactly "## 2. Best Crop".

## 3. 7 Day Plan
Provide a detailed day-by-day action plan for the first week after deciding on this crop.
Use EXACTLY this format — one line per day:
- Day 1: <action>
- Day 2: <action>
- Day 3: <action>
- Day 4: <action>
- Day 5: <action>
- Day 6: <action>
- Day 7: <action>

## 4. Monitoring Alerts
This section is MANDATORY. You MUST generate ALL 5 of the following alerts.
Each alert MUST include: the risk name, a specific explanation, and a prevention/action step.
NEVER skip or omit any alert. NEVER say "no alerts" or "not applicable".

- **Pest Risk:** Identify the most likely pest threat for this crop in this region. Explain the damage it causes and how to prevent or treat it.
- **Disease Risk:** Identify the most likely crop disease. Explain symptoms to watch for and organic/chemical treatment options.
- **Weather Risk:** Based on the location and season, explain temperature or rainfall risks. Suggest protective measures.
- **Irrigation Warning:** Based on the water availability and soil type, explain potential over-watering or under-watering risks and how to manage irrigation schedules.
- **Soil Nutrient Issue:** Based on the soil type and previous crop, identify potential nutrient deficiencies (e.g., nitrogen, phosphorus, potassium). Suggest amendments or fertilizers.

Remember: ALL 5 alerts are required with detailed explanations. This is critical for farmer safety.
"""

        # --- 3. Call Ollama AI model ---
        response = ollama.chat(
            model="llava-llama3:8b",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a world-class agricultural AI advisor with deep expertise in "
                        "agronomy, soil science, pest management, and climate-smart farming. "
                        "You MUST always respond using the EXACT section headings the user requests. "
                        "The section heading for the best crop MUST be exactly '## 2. Best Crop' — "
                        "NEVER write '+ Reason' in any heading. "
                        "You MUST always produce ALL monitoring alerts requested — never skip any, "
                        "never say 'no alerts', and never leave any alert section empty. "
                        "Be specific to the farmer's region, soil, and crop. "
                        "Be practical, actionable, and detailed."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
        )

        ai_text = response["message"]["content"]

        # --- 4. Return structured JSON response ---
        return jsonify({
            "success": True,
            "response": ai_text,
            "input_summary": {
                "soil_type": soil_type,
                "land_size": land_size,
                "location": location,
                "past_crop": past_crop,
                "water_availability": water_availability,
            },
        })

    except Exception as exc:
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": f"Server error: {str(exc)}"
        }), 500


# ---------------------------------------------------------------------------
# Legacy: Terminal-based crop prediction (kept for reference / CLI usage)
# ---------------------------------------------------------------------------
def predict_crop_terminal():
    """Run the crop prediction system from the terminal (standalone mode)."""
    print("🌱 Farmer Crop Prediction System")
    print("--------------------------------")

    soil_type = input("Enter Soil Type: ")
    land_size = input("Enter Land Size (acres): ")
    location = input("Enter Location: ")
    past_crop = input("Enter Previous Crop: ")
    water_availability = input("Enter Water Availability: ")

    prompt = f"""
You are an advanced Agricultural AI + ML Crop Advisory System.

Farmer Inputs:
Soil Type: {soil_type}
Land Size: {land_size} acres
Location: {location}
Previous Crop: {past_crop}
Water Availability: {water_availability}

Perform intelligent crop prediction and planning.

Respond STRICTLY in structured format:

1. Input Summary
2. Best Crop + Reason
3. 7 Day Plan
4. Monitoring Alerts
"""

    print("\n🤖 Generating prediction...\n")

    response = ollama.chat(
        model="llava-llama3:8b",
        messages=[
            {"role": "system", "content": "You are a professional smart farming AI advisor."},
            {"role": "user", "content": prompt},
        ],
    )

    print("\n✅ Crop Recommendation:\n")
    print(response["message"]["content"])


# ---------------------------------------------------------------------------
# Entry Point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import sys

    # Allow running in terminal mode with: python app.py --terminal
    if "--terminal" in sys.argv:
        predict_crop_terminal()
    else:
        print("🌱 AI FARMING Flask server starting on http://127.0.0.1:5000")
        app.run(host="0.0.0.0", port=5000, debug=True)
