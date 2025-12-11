# 🎯 Tips for Better Accuracy

## Why Answers May Be Inaccurate

1. **Limited Context** - The AI only sees chunks of the page, not everything
2. **Token Limit** - Default 512 tokens may cut off detailed answers
3. **Model Size** - llama2:7b is good but not perfect for all tasks
4. **Retrieval Quality** - Keyword matching may miss relevant context

## How to Improve Accuracy

### 1. Increase Max Tokens
- Go to extension Options (right-click extension icon)
- Set Max Tokens to **512-1024** (default is 512)
- Higher = more detailed but slower responses

### 2. Use Better Context Modes
- **Selection Mode**: Highlight the exact text you want to ask about
- **Page Mode**: Uses page summary + relevant chunks (best for general questions)
- **Auto Mode**: Automatically chooses based on selection
- **None Mode**: No context (for general knowledge questions)

### 3. Ask Better Questions
❌ Bad: "What's the price?"
✅ Good: "What is the current price of this iPhone 16 Plus?"

❌ Bad: "Tell me about this"
✅ Good: "What are the key features of this product?"

### 4. Use a Better Model
```bash
# More accurate but slower (3B parameters)
ollama pull llama3.2:3b

# Even better (8B parameters, needs more RAM)
ollama pull llama3.1:8b

# Fastest and most accurate for M4 (1B parameters)
ollama pull qwen2.5:1.5b
```

Then update in extension Options.

### 5. For Product Pages
- **Always use "Track Product" first** - this captures structured data
- Then ask "Show price history" for accurate price info
- Use "Compare features" for feature changes

### 6. Highlight Important Text
When asking about specific information:
1. Highlight the relevant section
2. Switch to "Selection" mode
3. Ask your question

### 7. Check the Context
The AI can only answer based on what it sees. If information isn't on the page, it can't answer accurately.

## Model Recommendations for M4 MacBook Air

### Best Balance (Recommended)
```bash
ollama pull llama3.2:3b
```
- Good accuracy
- Reasonable speed
- ~2GB RAM

### Fastest
```bash
ollama pull qwen2.5:0.5b
```
- Very fast
- Decent accuracy
- ~500MB RAM

### Most Accurate
```bash
ollama pull llama3.1:8b
```
- Best accuracy
- Slower responses
- ~5GB RAM

## Example: Getting Accurate Price Info

### ❌ Wrong Way
1. Open product page
2. Ask "what's the price?"
3. Get vague or wrong answer

### ✅ Right Way
1. Open product page
2. Highlight the price section
3. Switch to "Selection" mode
4. Ask "What is the exact price shown here?"

OR

1. Click "Track Product" button
2. Check IndexedDB to see captured price
3. Ask "Show price history" for analysis

## Understanding Limitations

The AI:
- ✅ Can summarize visible page content
- ✅ Can explain highlighted text
- ✅ Can analyze tracked product data
- ❌ Cannot see images or videos
- ❌ Cannot access external data
- ❌ Cannot browse other pages
- ❌ May hallucinate if context is unclear

## Pro Tips

1. **For shopping**: Always track products first, then analyze
2. **For reading**: Highlight specific paragraphs before asking
3. **For summaries**: Use "Summarize Page" button (optimized prompt)
4. **For comparisons**: Track product multiple times over days
5. **For accuracy**: Increase tokens to 1024 and use llama3.2:3b model
