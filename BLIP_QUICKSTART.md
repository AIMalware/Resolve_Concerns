# 🚀 Quick Start: BLIP Image Descriptions

Auto-generate 4-5 line image descriptions for grievances and opportunities!

## What's New?

✅ **BLIP Integration** - Automatic image captioning  
✅ **Runs Locally** - No cloud API calls needed  
✅ **Fast Processing** - 0.5-5 seconds per image  
✅ **Free & Open Source** - Salesforce BLIP model  

## One-Command Startup (Recommended)

**Windows:**
```cmd
start_all.bat
```

**Linux/macOS:**
```bash
bash start_all.sh
```

This starts:
1. ✅ BLIP service (Python) on port 5001
2. ✅ Node.js backend on port 5000
3. Then start frontend separately (see below)

## Manual Startup (If Preferred)

**Terminal 1 - BLIP Service:**
```bash
cd backend
# Windows: start_blip.bat
# Linux/macOS: bash start_blip.sh
# Or: python blip_service.py
```

**Terminal 2 - Backend:**
```bash
cd backend
npm start
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

## How to Use

1. **Upload Image** → Open grievance/opportunity form
2. **Select Image** → Click upload
3. **Auto-Generate** → Description appears automatically
4. **Save** → Submit the form

## Files Added

```
backend/
├── blip_service.py          # BLIP microservice
├── requirements.txt         # Python deps
├── start_blip.sh           # Start script (Linux/macOS)
├── start_blip.bat          # Start script (Windows)
└── utils/aiService.js      # ✏️ Updated

root/
├── start_all.sh            # One-command startup (Linux/macOS)
├── start_all.bat           # One-command startup (Windows)
└── BLIP_SETUP.md          # Full documentation
```

## First-Time Setup

1. **Install Python 3.8+** from [python.org](https://www.python.org)
2. **Run startup script** (downloads ~1.2GB BLIP model)
3. **Wait 2-3 minutes** for first run
4. **Done!** Now descriptions auto-generate

## Verify It Works

```bash
curl http://localhost:5001/health
# Expected: {"status": "ok", "device": "cuda"}
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Connection refused" | Make sure BLIP service started first |
| Out of memory | Reduce `max_length` in `blip_service.py` |
| Slow processing | Consider using GPU ([PyTorch GPU setup](https://pytorch.org/get-started/locally/)) |
| Python not found | Install Python 3.8+ and add to PATH |

## Configuration

**Adjust caption length/quality** in `backend/blip_service.py`:
```python
out = model.generate(
    max_length=150,    # Longer = more detailed
    num_beams=3,       # Higher = better quality but slower
)
```

**Use larger model** (more accurate but slower):
```python
"Salesforce/blip-image-captioning-large"
```

## Next Steps

- [ ] Test with image uploads
- [ ] Customize prompt in `blip_service.py`
- [ ] Display descriptions in frontend
- [ ] Add manual override option
- [ ] Cache descriptions in database

## Performance

| Hardware | Time/Image |
|----------|-----------|
| GPU (CUDA) | 0.5-1s |
| CPU | 2-5s |
| First run | 2-3 min (model download) |

## Architecture

```
User Upload
    ↓
Node.js multer
    ↓
analyzeImage()
    ↓
BLIP Service (Python) ← Generates description
    ↓
Save to Database
    ↓
Display in UI
```

## Learn More

- [Full Setup Guide](BLIP_SETUP.md)
- [BLIP GitHub](https://github.com/salesforce/BLIP)
- [Hugging Face Model](https://huggingface.co/Salesforce/blip-image-captioning-base)

---

**Questions?** Check [BLIP_SETUP.md](BLIP_SETUP.md) for detailed documentation!
