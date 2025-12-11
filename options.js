// Options page script
const form = document.getElementById("settings-form");
const hostInput = document.getElementById("ollama-host");
const modelInput = document.getElementById("ollama-model");
const maxTokensInput = document.getElementById("max-tokens");
const statusDiv = document.getElementById("status");

// Load settings
chrome.storage.sync.get(["ollamaHost", "ollamaModel", "maxTokens"], (items) => {
  hostInput.value = items.ollamaHost || "http://localhost:11434";
  modelInput.value = items.ollamaModel || "llama2";
  maxTokensInput.value = items.maxTokens || 512;
});

// Save settings
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const settings = {
    ollamaHost: hostInput.value.trim(),
    ollamaModel: modelInput.value.trim(),
    maxTokens: parseInt(maxTokensInput.value, 10),
  };
  chrome.storage.sync.set(settings, () => {
    showStatus("Settings saved successfully!", "success");
  });
});

function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
  statusDiv.style.display = "block";
  setTimeout(() => {
    statusDiv.style.display = "none";
  }, 3000);
}
