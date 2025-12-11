// Content script: inject overlay and handle page extraction
(function () {
  if (window.hasLocalAIOverlay) return;
  window.hasLocalAIOverlay = true;

  const shadow = document.createElement("div");
  shadow.id = "local-ai-root";
  document.body.appendChild(shadow);
  const shadowRoot = shadow.attachShadow({ mode: "open" });

  // Inject CSS
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = chrome.runtime.getURL("overlay.css");
  shadowRoot.appendChild(link);

  // Create bubble
  const bubble = document.createElement("div");
  bubble.id = "local-ai-bubble";
  bubble.textContent = "🛍️";
  bubble.title = "ShopSense AI - Your Local Shopping Assistant";
  shadowRoot.appendChild(bubble);

  // Create panel
  const panel = document.createElement("div");
  panel.id = "local-ai-panel";
  panel.style.display = "none";
  panel.innerHTML = `
    <div class="panel-header">
      <span>🛍️ ShopSense AI</span>
      <button id="close-panel">✕</button>
    </div>
    <div class="status-bar">
      <span id="model-status">Checking...</span>
    </div>
    <div id="messages"></div>
    <div class="input-area">
      <select id="context-mode">
        <option value="auto">Auto</option>
        <option value="page">Page</option>
        <option value="selection">Selection</option>
        <option value="none">None</option>
      </select>
      <input type="text" id="question-input" placeholder="Ask a question..." />
      <button id="send-btn">Send</button>
    </div>
    <div class="actions">
      <button id="summarize-btn">Summarize Page</button>
      <button id="explain-btn">Explain Selection</button>
      <button id="track-btn" style="display:none;">Track Product</button>
      <button id="price-history-btn">Price History</button>
      <button id="compare-features-btn">Compare Features</button>
    </div>
  `;
  shadowRoot.appendChild(panel);

  // Elements
  const closeBtn = shadowRoot.getElementById("close-panel");
  const messagesDiv = shadowRoot.getElementById("messages");
  const questionInput = shadowRoot.getElementById("question-input");
  const sendBtn = shadowRoot.getElementById("send-btn");
  const contextMode = shadowRoot.getElementById("context-mode");
  const summarizeBtn = shadowRoot.getElementById("summarize-btn");
  const explainBtn = shadowRoot.getElementById("explain-btn");
  const trackBtn = shadowRoot.getElementById("track-btn");
  const priceHistoryBtn = shadowRoot.getElementById("price-history-btn");
  const compareFeaturesBtn = shadowRoot.getElementById("compare-features-btn");
  const modelStatus = shadowRoot.getElementById("model-status");

  // Toggle panel
  bubble.addEventListener("click", () => {
    panel.style.display = panel.style.display === "none" ? "flex" : "none";
    if (panel.style.display === "flex") {
      checkModelStatus();
      detectProduct();
    }
  });

  closeBtn.addEventListener("click", () => {
    panel.style.display = "none";
  });

  // Page extraction
  function extractPageContent() {
    let article =
      document.querySelector("article") ||
      document.querySelector("main article");
    if (!article) {
      const divs = Array.from(document.querySelectorAll("div"));
      divs.sort(
        (a, b) =>
          b.querySelectorAll("p").length - a.querySelectorAll("p").length
      );
      article = divs[0] || document.body;
    }
    const text = article.innerText || document.body.innerText;
    // Clean up text - remove excessive whitespace
    const cleanText = text.replace(/\s+/g, " ").trim();
    const pageSummary = cleanText.slice(0, 1500).replace(/\s+\S*$/, "");
    const chunks = chunkText(cleanText, 1000); // Smaller chunks for better retrieval
    return { pageSummary, chunks, fullText: cleanText };
  }

  function chunkText(text, wordsPerChunk) {
    const words = text.split(/\s+/).filter((w) => w.length > 0);
    const chunks = [];
    for (let i = 0; i < words.length; i += wordsPerChunk) {
      chunks.push(words.slice(i, i + wordsPerChunk).join(" "));
    }
    return chunks;
  }

  function retrieveRelevantChunks(question, chunks, topK = 3) {
    const qWords = new Set(
      question
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2) // Filter out short words
    );

    const scored = chunks.map((chunk) => {
      const cWords = chunk.toLowerCase().split(/\s+/);
      const overlap = cWords.filter((w) => qWords.has(w)).length;
      // Boost score if chunk contains multiple question words close together
      const density = overlap / Math.max(cWords.length, 1);
      return { chunk, score: overlap + density * 10 };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map((s) => s.chunk);
  }

  // Product detection
  let currentProduct = null;

  function detectProduct() {
    const url = window.location.href;
    let product = null;

    if (url.includes("amazon.")) {
      product = detectAmazon();
    } else if (url.includes("flipkart")) {
      product = detectFlipkart();
    } else {
      product = detectGeneric();
    }

    if (product && product.title) {
      currentProduct = product;
      trackBtn.style.display = "inline-block";
    } else {
      currentProduct = null;
      trackBtn.style.display = "none";
    }
  }

  function detectAmazon() {
    const title = document.querySelector("#productTitle")?.innerText.trim();
    const priceEl = document.querySelector(
      "#priceblock_ourprice, #priceblock_dealprice, .a-price .a-offscreen"
    );
    const priceText = priceEl?.innerText || "";
    const price = sanitizePrice(priceText);
    const currency = detectCurrency(priceText);
    const features = Array.from(
      document.querySelectorAll("#feature-bullets li")
    )
      .map((li) => li.innerText.trim())
      .filter(Boolean);
    const image =
      document.querySelector("#landingImage, #imgTagWrapperId img")?.src || "";
    const productId = extractProductIdFromUrl(window.location.href);
    return {
      productId,
      title,
      price,
      currency,
      availability: "In Stock",
      features,
      image,
      url: window.location.href,
      ts: Date.now(),
    };
  }

  function detectFlipkart() {
    const title = document.querySelector(".B_NuCI")?.innerText.trim();
    const priceText = document.querySelector("._30jeq3")?.innerText || "";
    const price = sanitizePrice(priceText);
    const currency = detectCurrency(priceText);
    const features = Array.from(document.querySelectorAll("._1mXcCf"))
      .map((el) => el.innerText.trim())
      .filter(Boolean);
    const image = document.querySelector("._396cs4 img")?.src || "";
    const productId = extractProductIdFromUrl(window.location.href);
    return {
      productId,
      title,
      price,
      currency,
      availability: "In Stock",
      features,
      image,
      url: window.location.href,
      ts: Date.now(),
    };
  }

  function detectGeneric() {
    const title =
      document.querySelector("h1")?.innerText.trim() || document.title;
    const spans = Array.from(document.querySelectorAll("span, div"));
    let priceText = "";
    for (const el of spans) {
      const text = el.innerText || "";
      if (/[₹$£€]\s?[\d,\.]+/.test(text)) {
        priceText = text;
        break;
      }
    }
    const price = sanitizePrice(priceText);
    const currency = detectCurrency(priceText);
    const productId = extractProductIdFromUrl(window.location.href);
    return {
      productId,
      title,
      price,
      currency,
      availability: "Unknown",
      features: [],
      image: "",
      url: window.location.href,
      ts: Date.now(),
    };
  }

  function sanitizePrice(text) {
    const match = text.match(/[\d,\.]+/);
    return match ? parseFloat(match[0].replace(/,/g, "")) : 0;
  }

  function detectCurrency(text) {
    if (text.includes("₹")) return "INR";
    if (text.includes("$")) return "USD";
    if (text.includes("£")) return "GBP";
    if (text.includes("€")) return "EUR";
    return "USD";
  }

  function extractProductIdFromUrl(url) {
    const hash = url.split("?")[0].split("#")[0];
    return btoa(hash).slice(0, 32);
  }

  // Actions
  trackBtn.addEventListener("click", async () => {
    if (!currentProduct) return;
    addMessage("system", "Tracking product...");
    chrome.runtime.sendMessage(
      { type: "saveSnapshot", snapshot: currentProduct },
      (res) => {
        if (res && res.ok) {
          addMessage("system", "Product tracked successfully!");
        } else {
          addMessage("error", "Failed to track product.");
        }
      }
    );
  });

  summarizeBtn.addEventListener("click", () => {
    const { pageSummary } = extractPageContent();
    addMessage("user", "Summarize this page");
    addThinkingIndicator();
    chrome.runtime.sendMessage(
      {
        type: "analyze",
        mode: "qa",
        question: "Summarize this page in 3-5 sentences.",
        contextMode: "page",
        pageSummary,
      },
      handleResponse
    );
  });

  explainBtn.addEventListener("click", () => {
    const selection = window.getSelection().toString().trim();
    if (!selection) {
      addMessage("error", "Please highlight text first.");
      return;
    }
    addMessage("user", `Explain: "${selection.slice(0, 50)}..."`);
    addThinkingIndicator();
    chrome.runtime.sendMessage(
      { type: "analyze", mode: "explain", selection },
      handleResponse
    );
  });

  priceHistoryBtn.addEventListener("click", () => {
    if (!currentProduct) {
      addMessage("error", "No product detected on this page.");
      return;
    }
    addMessage("user", "Show price history");
    addThinkingIndicator();
    chrome.runtime.sendMessage(
      { type: "analyze", mode: "price", productId: currentProduct.productId },
      handleResponse
    );
  });

  compareFeaturesBtn.addEventListener("click", () => {
    if (!currentProduct) {
      addMessage("error", "No product detected on this page.");
      return;
    }
    addMessage("user", "Compare features");
    addThinkingIndicator();
    chrome.runtime.sendMessage(
      {
        type: "analyze",
        mode: "features",
        productId: currentProduct.productId,
      },
      handleResponse
    );
  });

  sendBtn.addEventListener("click", () => {
    const question = questionInput.value.trim();
    if (!question) return;
    addMessage("user", question);
    questionInput.value = "";
    addThinkingIndicator();
    const mode = contextMode.value;
    const { pageSummary, chunks } = extractPageContent();
    const selection = window.getSelection().toString().trim();
    const relevantChunks =
      mode === "page" || mode === "auto"
        ? retrieveRelevantChunks(question, chunks, 2)
        : [];
    chrome.runtime.sendMessage(
      {
        type: "analyze",
        mode: "qa",
        question,
        contextMode: mode,
        pageSummary,
        relevantChunks,
        selection,
      },
      handleResponse
    );
  });

  questionInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendBtn.click();
  });

  function handleResponse(res) {
    removeThinkingIndicator();
    if (res && res.text) {
      addMessage("assistant", res.text);
      if (res.modelOnline !== undefined) {
        updateModelStatus(res.modelOnline);
      }
    } else if (res && res.error) {
      addMessage("error", res.error);
      updateModelStatus(false);
    } else {
      addMessage("error", "No response from background.");
    }
  }

  function addMessage(role, text) {
    const msg = document.createElement("div");
    msg.className = `message ${role}`;
    msg.textContent = text;
    messagesDiv.appendChild(msg);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function addThinkingIndicator() {
    const thinking = document.createElement("div");
    thinking.className = "message assistant thinking";
    thinking.id = "thinking-indicator";
    thinking.innerHTML =
      '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
    messagesDiv.appendChild(thinking);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function removeThinkingIndicator() {
    const thinking = shadowRoot.getElementById("thinking-indicator");
    if (thinking) thinking.remove();
  }

  function checkModelStatus() {
    chrome.runtime.sendMessage({ type: "ping" }, (res) => {
      updateModelStatus(res && res.online);
    });
  }

  function updateModelStatus(online) {
    modelStatus.textContent = online ? "🟢 Model online" : "🔴 Model offline";
  }

  checkModelStatus();
})();
