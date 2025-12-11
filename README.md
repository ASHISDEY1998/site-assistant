# 🛍️ ShopSense AI

Your intelligent local shopping assistant - track prices, analyze products, and chat with AI using local Ollama.

## Features

- **Floating chat overlay** on every website
- **Product tracking** for Amazon, Flipkart, and generic e-commerce sites
- **Price history analysis** with buy/wait recommendations
- **Feature comparison** across snapshots
- **Context-aware Q&A** using page content
- **100% local** - all data stored in IndexedDB, AI runs via local Ollama

## Installation

1. **Generate extension icons** (one-time setup):
   - Open `generate_icons.html` in Chrome
   - Right-click each canvas and "Save image as..."
   - Save as `icon16.png`, `icon48.png`, and `icon128.png` in the extension folder

2. **Install Ollama** on your MacBook Air M4:
   ```bash
   brew install ollama
   ```

3. **Pull a lightweight model** (optimized for M4):
   ```bash
   ollama pull llama2
   # or lighter options:
   ollama pull llama3.2:1b
   ollama pull qwen2.5:0.5b
   ```

4. **Start Ollama with CORS enabled**:
   ```bash
   OLLAMA_ORIGINS="*" ollama serve
   ```
   Verify it's running at `http://localhost:11434`

5. **Load extension in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select this folder

## Usage

1. Visit any product page (Amazon, Flipkart, or generic e-commerce)
2. Click the purple chat bubble (bottom-right)
3. Click "Track Product" to save a snapshot
4. Ask questions or click action buttons:
   - **Summarize Page** - Get page summary
   - **Explain Selection** - Explain highlighted text
   - **Price History** - Analyze tracked price changes
   - **Compare Features** - See feature changes over time

## Testing

1. **Track a product**:
   - Visit an Amazon product page
   - Open chat bubble
   - Click "Track Product"
   - Open DevTools → Application → IndexedDB → ecom-tracker → products

2. **Price history**:
   - Track same product multiple times (change price if possible)
   - Click "Price History"
   - Verify Ollama response appears

3. **Q&A**:
   - Highlight text on any page
   - Click "Explain Selection"
   - Verify response or friendly error

## Configuration

Click extension icon → Options to configure:
- Ollama host URL (default: `http://localhost:11434`)
- Model name (default: `llama3.2:1b`)
- Max tokens (default: 256)

## Privacy

All data stays local:
- Product snapshots stored in browser IndexedDB
- Settings in chrome.storage
- AI requests only go to your local Ollama instance

## Troubleshooting

- **"Model offline"**: Ensure Ollama is running (`ollama serve`)
- **Slow responses**: Use lighter models (qwen2.5:0.5b, llama3.2:1b)
- **No product detected**: Extension supports Amazon, Flipkart, and generic sites with price indicators
