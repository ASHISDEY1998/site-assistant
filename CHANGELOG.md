# 🛍️ ShopSense AI - Changelog

## v1.0.0 - Initial Release

### Features
- 🛍️ **Smart Shopping Assistant** with local AI
- 💰 **Price Tracking** for Amazon, Flipkart, and generic e-commerce sites
- 📊 **Price History Analysis** with buy/wait recommendations
- 🔍 **Feature Comparison** across product snapshots
- 💬 **Context-Aware Chat** using page content
- 🎯 **Thinking Animation** - visual feedback while AI processes
- 🔒 **100% Local** - all data stored in IndexedDB, AI runs via local Ollama
- 🎨 **Beautiful UI** with purple gradient theme

### Improvements
- Added animated thinking indicator (3 bouncing dots)
- Renamed from "Local E-com Tracker" to "ShopSense AI"
- Updated branding with 🛍️ shopping bag emoji
- Enhanced user experience with loading states
- Optimized for M4 MacBook Air with lightweight models

### Technical
- Manifest V3 Chrome extension
- Shadow DOM for CSS isolation
- IndexedDB for local storage
- Ollama integration with CORS support
- Supports llama2, llama3.2:1b, qwen2.5:0.5b models
