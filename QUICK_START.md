# 🚀 Quick Start - ShopSense AI

## ✅ Ready to Run!

Your extension is ready. Follow these steps:

### 1. Verify Ollama is Running
```bash
# Check if Ollama is online
curl http://localhost:11434
# Should return: "Ollama is running"
```

### 2. Load Extension in Chrome
1. Open Chrome and go to: `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select this folder

### 3. Test the Extension
1. Visit any website (try Amazon product page)
2. Look for the **🛍️ shopping bag icon** in bottom-right corner
3. Click it to open ShopSense AI
4. You should see: **🟢 Model online**
5. Try asking: "What is this page about?"
6. Watch for the **thinking animation** (3 bouncing purple dots)

### 4. Track a Product
1. Visit an Amazon or Flipkart product page
2. Open ShopSense AI (click 🛍️)
3. Click **Track Product** button
4. Ask: "Show price history"

### 🎯 Features to Try
- **Summarize Page** - Get page summary
- **Explain Selection** - Highlight text and click this
- **Track Product** - Save product snapshots
- **Price History** - Analyze price changes
- **Compare Features** - See feature differences

### 🔧 Troubleshooting
- **Model offline?** Restart Ollama: `OLLAMA_ORIGINS="*" ollama serve`
- **No response?** Check service worker console in `chrome://extensions/`
- **Slow responses?** Normal for llama2 on first run (model loading)

### 📝 Files in This Extension
- `manifest.json` - Extension configuration
- `background.js` - Service worker (handles Ollama API)
- `content_script.js` - Injected on every page (chat UI)
- `overlay.css` - Styles for chat interface
- `options.html/js` - Settings page
- `icon*.png` - Extension icons
- `README.md` - Full documentation
- `CHANGELOG.md` - Version history
- `sample-prompts.txt` - Prompt templates

Enjoy your local AI shopping assistant! 🛍️✨
