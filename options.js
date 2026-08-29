const DEFAULT_SETTINGS = {
  apiKey: "",
  model: "deepseek-v4-flash",
  summaryLanguage: "auto",
  maxChars: 18000
};

const form = document.querySelector("#settings-form");
const apiKeyInput = document.querySelector("#api-key");
const modelInput = document.querySelector("#model");
const languageSelect = document.querySelector("#summary-language");
const maxCharsInput = document.querySelector("#max-chars");
const statusElement = document.querySelector("#status");
const testButton = document.querySelector("#test-connection");
const clearButton = document.querySelector("#clear-key");
const toggleKeyButton = document.querySelector("#toggle-key");

document.addEventListener("DOMContentLoaded", restoreSettings);
form.addEventListener("submit", saveSettings);
testButton.addEventListener("click", testConnection);
clearButton.addEventListener("click", clearApiKey);
toggleKeyButton.addEventListener("click", toggleKeyVisibility);

async function restoreSettings() {
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  apiKeyInput.value = settings.apiKey || "";
  modelInput.value = settings.model || DEFAULT_SETTINGS.model;
  languageSelect.value = settings.summaryLanguage || DEFAULT_SETTINGS.summaryLanguage;
  maxCharsInput.value = settings.maxChars || DEFAULT_SETTINGS.maxChars;
}

async function saveSettings(event) {
  event.preventDefault();
  const settings = readForm();

  if (!settings.apiKey) {
    showStatus("请填写 DeepSeek API Key。", "error");
    return;
  }

  await chrome.storage.local.set(settings);
  showStatus("设置已保存。现在可以打开网页并点击扩展图标生成摘要。", "success");
}

async function testConnection() {
  const settings = readForm();
  if (!settings.apiKey) {
    showStatus("请先填写 DeepSeek API Key。", "error");
    return;
  }

  setBusy(true);
  showStatus("正在请求 DeepSeek API……", "info");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: settings.model,
        messages: [
          {
            role: "user",
            content: "这是 API 连接测试。请只回复：连接成功"
          }
        ],
        temperature: 0,
        stream: false
      })
    });

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new Error(data?.error?.message || rawText || `HTTP ${response.status}`);
    }

    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      throw new Error("接口返回中没有可用文本。");
    }

    await chrome.storage.local.set(settings);
    showStatus(`连接成功。DeepSeek 返回：${reply}`, "success");
  } catch (error) {
    const message = error?.name === "AbortError"
      ? "连接超过 30 秒，已取消。"
      : error?.message || String(error);
    showStatus(`连接失败：${message}`, "error");
  } finally {
    clearTimeout(timeoutId);
    setBusy(false);
  }
}

async function clearApiKey() {
  apiKeyInput.value = "";
  await chrome.storage.local.remove("apiKey");
  showStatus("API Key 已从本机扩展存储中清除。", "success");
}

function readForm() {
  return {
    apiKey: apiKeyInput.value.trim(),
    model: modelInput.value.trim() || DEFAULT_SETTINGS.model,
    summaryLanguage: languageSelect.value,
    maxChars: Math.min(50000, Math.max(2000, Number(maxCharsInput.value) || DEFAULT_SETTINGS.maxChars))
  };
}

function toggleKeyVisibility() {
  const shouldShow = apiKeyInput.type === "password";
  apiKeyInput.type = shouldShow ? "text" : "password";
  toggleKeyButton.textContent = shouldShow ? "隐藏" : "显示";
}

function setBusy(busy) {
  testButton.disabled = busy;
  testButton.textContent = busy ? "测试中……" : "测试连接";
}

function showStatus(message, kind) {
  statusElement.textContent = message;
  statusElement.dataset.kind = kind;
  statusElement.dataset.visible = "true";
}
