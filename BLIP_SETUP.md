# BLIP Integration Setup Guide

This guide explains how to integrate BLIP (Salesforce's image captioning model) with the resolve-concerns project for automatic image description generation.

## What is BLIP?

BLIP (Bootstrapping Language-Image Pre-training) is a lightweight vision-language model from Salesforce that generates natural language descriptions of images. It runs locally on your machine, making it fast and cost-effective compared to cloud APIs.

## Prerequisites

- Python 3.8 or higher
- CUDA-enabled GPU (optional but recommended for faster processing)
- 4GB+ RAM
- Internet connection (for first-time model download ~1.2GB)

## Installation Steps

### Step 1: Install Python Dependencies

Navigate to the backend folder and install required packages:

**Linux/macOS:**
```bash
cd backend
pip install -r requirements.txt
```

**Windows (Command Prompt):**
```cmd
cd backend
pip install -r requirements.txt
```

This will install:
- **Flask** - Python web framework for the BLIP service
- **PyTorch** - Deep learning framework
- **Transformers** - Hugging Face library for BLIP model
- **Pillow** - Image processing library

### Step 2: Start the BLIP Service

The BLIP service runs as a separate Python microservice on port 5001. Start it before running your Node.js backend.

**Linux/macOS:**
```bash
cd backend
bash start_blip.sh
```

**Windows (Command Prompt):**
```cmd
cd backend
start_blip.bat
```

Or manually start with:
```bash
python blip_service.py
```

You should see output like:
```
Loading BLIP model...
Model loaded on device: cuda (or cpu)
Starting BLIP service on http://0.0.0.0:5001
```

### Step 3: Start the Node.js Backend

In a new terminal:

```bash
cd backend
npm install
npm start
```

## How It Works

1. **User uploads an image** when creating a grievance or opportunity
2. **Image is saved locally** via multer middleware
3. **analyzeImage() function** is called:
   - Converts image to Base64
   - Sends to BLIP service on port 5001
   - **BLIP generates a 4-5 line description**
   - Description is stored in the database
4. **Fallback to Gemini** if BLIP fails
5. **Description is displayed** in the UI

## Testing the Integration

### Test BLIP Service Health

```bash
curl http://localhost:5001/health
```

Expected response:
```json
{"status": "ok", "device": "cuda"}
```

### Test Image Captioning

```bash
curl -X POST http://localhost:5001/caption/detailed \
  -H "Content-Type: application/json" \
  -d '{"image": "BASE64_ENCODED_IMAGE_HERE"}'
```

### Test via Web UI

1. Go to http://localhost:5173 (frontend)
2. Create a new grievance/opportunity
3. Upload an image
4. The image description will be auto-generated
5. Check browser console or backend logs for the generated description

## Configuration

### Model Options

The `blip_service.py` uses the base model. For different performance/accuracy trade-offs:

**Faster (less accurate):**
```python
"Salesforce/blip-image-captioning-base"  # Default
```

**More accurate (slower):**
```python
"Salesforce/blip-image-captioning-large"
```

To change, edit `blip_service.py` line 17:
```python
model = BlipForConditionalGeneration.from_pretrained(
    "Salesforce/blip-image-captioning-large"  # Change here
)
```

### Adjust Caption Length

In `blip_service.py`, modify these parameters:

```python
out = model.generate(
    **inputs,
    max_length=150,  # Increase for longer captions
    min_length=50,   # Increase for more detailed captions
    num_beams=3,     # Increase for higher quality (slower)
    temperature=0.7  # Increase for more creative descriptions
)
```

## Troubleshooting

### "Connection refused" error

**Problem:** Node.js backend can't connect to BLIP service

**Solutions:**
1. Check if BLIP service is running: `curl http://localhost:5001/health`
2. Ensure port 5001 is not in use: `lsof -i :5001` (Linux/macOS)
3. Start BLIP service in a separate terminal before Node.js

### Out of Memory errors

**Problem:** BLIP model too large for your GPU/RAM

**Solutions:**
1. Use the base model instead of large
2. Add to `blip_service.py`:
   ```python
   model = model.half()  # Use half precision (FP16)
   ```

### Slow image processing

**Problem:** CPU-only processing is slow

**Solutions:**
1. Install GPU support: [PyTorch GPU Setup](https://pytorch.org/get-started/locally/)
2. Verify GPU is detected: Check `Model loaded on device:` in logs

### Model download fails

**Problem:** Can't download model from Hugging Face

**Solutions:**
1. Check internet connection
2. Set alternative cache location:
   ```bash
   export HF_HOME=/path/to/cache
   python blip_service.py
   ```

## File Structure

```
backend/
├── blip_service.py          # BLIP Python microservice
├── requirements.txt         # Python dependencies
├── start_blip.sh           # Linux/macOS startup script
├── start_blip.bat          # Windows startup script
├── utils/
│   └── aiService.js        # Updated to call BLIP service
└── ...
```

## API Endpoints

### `/health` (GET)
Returns service status and device type.

```
GET http://localhost:5001/health
Response: {"status": "ok", "device": "cuda"}
```

### `/caption` (POST)
Generates a caption with optional prompt.

```json
POST http://localhost:5001/caption
Content-Type: application/json

{
  "image": "BASE64_ENCODED_IMAGE",
  "prompt": "optional custom prompt"
}
```

### `/caption/detailed` (POST)
Generates a detailed caption for grievance context.

```json
POST http://localhost:5001/caption/detailed
Content-Type: application/json

{
  "image": "BASE64_ENCODED_IMAGE"
}
```

## Performance Metrics

**Typical Processing Times:**
- First run (model download): ~2-3 minutes
- Subsequent runs: 2-5 seconds per image (CPU)
- With GPU: 0.5-1 second per image

**Resource Usage:**
- Model size: ~1.2GB (first download)
- RAM: 2-4GB
- GPU Memory: 2-4GB (if using CUDA)

## Next Steps

1. Update frontend to display generated descriptions
2. Add manual description override option
3. Implement image upload progress indicator
4. Cache descriptions to avoid re-processing

## Support

For issues with BLIP:
- [Salesforce BLIP GitHub](https://github.com/salesforce/BLIP)
- [Transformers Documentation](https://huggingface.co/docs/transformers)

For issues with the integration:
- Check `backend/blip_service.py` logs
- Verify Python dependencies with `pip list`
- Test BLIP service independently before Node.js integration
