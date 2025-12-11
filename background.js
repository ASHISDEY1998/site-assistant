// Background service worker
const DB_NAME = "ecom-tracker";
const STORE_NAME = "products";
const DB_VERSION = 1;

// IndexedDB helpers (inline)
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "productId" });
      }
    };
  });
}

async function getProduct(productId) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(productId);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putProduct(product) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const req = tx.objectStore(STORE_NAME).put(product);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Settings
async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(
      ["ollamaHost", "ollamaModel", "maxTokens"],
      (items) => {
        resolve({
          host: items.ollamaHost || "http://localhost:11434",
          model: items.ollamaModel || "llama2",
          maxTokens: items.maxTokens || 512,
        });
      }
    );
  });
}

// Ollama API
async function callOllama(prompt, maxTokens = 256) {
  const settings = await getSettings();
  console.log("[Ollama] Settings:", settings);
  const url = `${settings.host}/api/generate`;
  const body = {
    model: settings.model,
    prompt: prompt,
    stream: false,
    options: {
      num_predict: maxTokens,
    },
  };

  console.log("[Ollama] Calling:", url, "with model:", settings.model);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    console.log("[Ollama] Response status:", res.status);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log("[Ollama] Response data:", data);
    return data.response || "";
  } catch (err) {
    console.error("[Ollama] Error:", err);
    throw err;
  }
}

async function pingOllama() {
  const settings = await getSettings();
  console.log("[Ollama] Pinging:", settings.host);
  try {
    const res = await fetch(settings.host, { method: "GET" });
    console.log("[Ollama] Ping response:", res.ok, res.status);
    return res.ok;
  } catch (err) {
    console.error("[Ollama] Ping failed:", err);
    return false;
  }
}

// Message handler
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === "ping") {
        const online = await pingOllama();
        sendResponse({ online });
      } else if (msg.type === "saveSnapshot") {
        const snapshot = msg.snapshot;
        let product = await getProduct(snapshot.productId);
        if (!product) {
          product = {
            productId: snapshot.productId,
            title: snapshot.title,
            url: snapshot.url,
            snapshots: [],
            meta: { firstTracked: Date.now(), lastTracked: Date.now() },
          };
        }
        product.snapshots = product.snapshots || [];
        product.snapshots.push(snapshot);
        product.meta.lastTracked = Date.now();
        await putProduct(product);
        sendResponse({ ok: true });
      } else if (msg.type === "analyze") {
        const mode = msg.mode;
        let prompt = "";
        let modelOnline = true;

        if (mode === "price") {
          const product = await getProduct(msg.productId);
          if (
            !product ||
            !product.snapshots ||
            product.snapshots.length === 0
          ) {
            sendResponse({
              error: "No snapshots found for this product. Track it first.",
            });
            return;
          }
          const snapshots = product.snapshots.slice(-20);
          const snapshotText = snapshots
            .map(
              (s) =>
                `${new Date(s.ts).toLocaleDateString()}: ${s.currency}${
                  s.price
                }`
            )
            .join(", ");
          prompt = `Product: ${product.title}\nURL: ${product.url}\nPrice history: ${snapshotText}\n\nProvide a 3-sentence summary with min/max/avg prices, list any >10% drops, and suggest buy or wait.`;
        } else if (mode === "features") {
          const product = await getProduct(msg.productId);
          if (!product || !product.snapshots || product.snapshots.length < 2) {
            sendResponse({
              error: "Need at least 2 snapshots to compare features.",
            });
            return;
          }
          const last = product.snapshots[product.snapshots.length - 1];
          const prev = product.snapshots[product.snapshots.length - 2];
          prompt = `Product: ${
            product.title
          }\nPrevious features: ${prev.features.join(
            ", "
          )}\nCurrent features: ${last.features.join(
            ", "
          )}\n\nList added, removed, or changed features in 3-5 bullet points.`;
        } else if (mode === "explain") {
          const selection = msg.selection || "";
          if (!selection) {
            sendResponse({ error: "No text selected." });
            return;
          }
          prompt = `Explain the following text clearly and accurately:\n\n"${selection.slice(
            0,
            800
          )}"\n\nProvide a clear explanation:`;
        } else if (mode === "qa") {
          const question = msg.question || "";
          const contextMode = msg.contextMode || "auto";
          const pageSummary = (msg.pageSummary || "").slice(0, 400);
          const relevantChunks = msg.relevantChunks || [];
          const selection = msg.selection || "";

          let context = "";
          if (contextMode === "selection" && selection) {
            context = `Selected text: "${selection.slice(0, 800)}"`;
          } else if (
            contextMode === "page" ||
            (contextMode === "auto" && !selection)
          ) {
            context = `Page summary: ${pageSummary}\n\nRelevant excerpts:\n${relevantChunks
              .slice(0, 3)
              .map((c, i) => `[${i + 1}] ${c.slice(0, 600)}`)
              .join("\n\n")}`;
          } else if (contextMode === "none") {
            context = "";
          } else {
            context = pageSummary ? `Page summary: ${pageSummary}` : "";
          }

          prompt = context
            ? `You are a helpful assistant. Use ONLY the information provided in the context below to answer the question. If the answer is not in the context, say "I don't have enough information to answer that."\n\nContext:\n${context}\n\nQuestion: ${question}\n\nAnswer (be accurate and concise):`
            : `Question: ${question}\n\nAnswer concisely:`;
        }

        try {
          const settings = await getSettings();
          const text = await callOllama(prompt, settings.maxTokens || 512);
          sendResponse({ text, modelOnline });
        } catch (err) {
          modelOnline = false;
          sendResponse({
            error: "Model offline — start Ollama at http://localhost:11434",
            modelOnline,
          });
        }
      }
    } catch (err) {
      console.error("Background error:", err);
      sendResponse({ error: err.message });
    }
  })();
  return true; // async response
});
