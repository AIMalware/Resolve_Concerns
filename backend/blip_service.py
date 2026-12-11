#!/usr/bin/env python3
"""
BLIP Image Captioning Service
Generates 4-5 line descriptions of uploaded images
"""

from flask import Flask, request, jsonify
from PIL import Image
import torch
from transformers import BlipProcessor, BlipForConditionalGeneration
import io
import base64
import logging

app = Flask(__name__)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load BLIP model and processor
logger.info("Loading BLIP model...")
processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
model = BlipForConditionalGeneration.from_pretrained(
    "Salesforce/blip-image-captioning-base"
)

# Use GPU if available
device = "cuda" if torch.cuda.is_available() else "cpu"
model.to(device)
logger.info(f"Model loaded on device: {device}")


@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint"""
    return jsonify({"status": "ok", "device": device})


@app.route("/caption", methods=["POST"])
def caption_image():
    """
    Expects a POST request with:
    - 'image': Base64 encoded image
    - 'prompt' (optional): Custom prompt for the caption
    Returns: JSON with 'caption' (4-5 line description)
    """
    try:
        data = request.json

        # Get image from base64
        if "image" not in data:
            return jsonify({"error": "No image provided"}), 400

        image_data = data.get("image")
        prompt = data.get("prompt", "")

        # Decode base64
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # Generate caption with conditional text
        if prompt:
            # Use prompt if provided (for more specific captions)
            inputs = processor(
                image, text=prompt, return_tensors="pt", padding=True
            ).to(device)
        else:
            # Default: generate caption without prompt
            inputs = processor(image, return_tensors="pt").to(device)

        # Generate caption (use longer sequence for 4-5 lines)
        with torch.no_grad():
            out = model.generate(
                **inputs,
                max_length=150,  # Allow longer captions for 4-5 lines
                min_length=50,
                num_beams=3,
                temperature=0.7,
            )

        caption = processor.decode(out[0], skip_special_tokens=True)

        logger.info(f"Caption generated: {caption[:100]}...")

        return jsonify({"caption": caption, "success": True})

    except Exception as e:
        logger.error(f"Error processing image: {str(e)}")
        return jsonify({"error": str(e), "success": False}), 500


@app.route("/caption/detailed", methods=["POST"])
def caption_detailed():
    """
    Generate detailed caption with specific prompt for grievance context
    """
    try:
        data = request.json

        if "image" not in data:
            return jsonify({"error": "No image provided"}), 400

        image_data = data.get("image")

        # Decode base64
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # Use a specific prompt for detailed analysis
        prompt = "Analyze and describe the issues, problems, or key elements shown in this image"

        inputs = processor(image, text=prompt, return_tensors="pt", padding=True).to(
            device
        )

        # Generate detailed caption
        with torch.no_grad():
            out = model.generate(
                **inputs,
                max_length=150,
                min_length=50,
                num_beams=3,
                temperature=0.8,
            )

        caption = processor.decode(out[0], skip_special_tokens=True)

        logger.info(f"Detailed caption generated: {caption[:100]}...")

        return jsonify({"caption": caption, "success": True})

    except Exception as e:
        logger.error(f"Error processing image: {str(e)}")
        return jsonify({"error": str(e), "success": False}), 500


if __name__ == "__main__":
    logger.info("Starting BLIP service on http://0.0.0.0:5001")
    app.run(host="0.0.0.0", port=5001, debug=False)
