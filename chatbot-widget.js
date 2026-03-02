/**
 * Chatbot Widget - Embeddable chat widget
 * Usage:
 *   1. Set config before loading the script:
 *      window.ChatbotWidgetConfig = { apiKey: 'your-openai-api-key' };
 *   2. Add script tag:
 *      <script src="https://your-domain.com/chatbot-widget.js"></script>
 */
(function () {
  "use strict";

  const config = window.ChatbotWidgetConfig || {};
  const apiKey = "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"


  const container = document.createElement("div");
  container.id = "chatbot-widget-root";
  document.body.appendChild(container);
  const shadow = container.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host {
      --primary: #2563eb;
      --primary-hover: #1d4ed8;
      --user-bg: #2563eb;
      --bot-bg: #e5e7eb;
      --bot-text: #1f2937;
      --widget-width: 380px;
      --header-height: 48px;
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 999999;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
    }

    .chat-panel {
      display: flex;
      flex-direction: column;
      width: var(--widget-width);
      height: 520px;
      max-height: 85vh;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 12px 40px rgba(0,0,0,0.15);
      overflow: hidden;
    }

    .chat-header {
      height: var(--header-height);
      padding: 0 16px;
      display: flex;
      align-items: center;
      background: linear-gradient(135deg, var(--primary) 0%, #1d4ed8 100%);
      color: white;
      font-weight: 600;
      font-size: 15px;
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #f8fafc;
    }

    .message {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 14px;
      line-height: 1.45;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .message.user {
      align-self: flex-end;
      background: var(--user-bg);
      color: white;
      border-bottom-right-radius: 4px;
    }

    .message.assistant {
      align-self: flex-start;
      background: var(--bot-bg);
      color: var(--bot-text);
      border-bottom-left-radius: 4px;
    }

    .message.thinking {
      align-self: flex-start;
      background: var(--bot-bg);
      color: #6b7280;
      font-style: italic;
    }

    .message.error {
      align-self: flex-start;
      background: #fef2f2;
      color: #b91c1c;
    }

    .chat-input-row {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-top: 1px solid #e5e7eb;
      background: #fff;
    }

    .chat-input-row input {
      flex: 1;
      padding: 12px 14px;
      border: 1px solid #e5e7eb;
      border-radius: 24px;
      outline: none;
      font-size: 14px;
    }

    .chat-input-row input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
    }

    .chat-input-row input:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .send-btn {
      width: 44px;
      height: 44px;
      border: none;
      border-radius: 50%;
      background: var(--primary);
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .send-btn:hover { background: var(--primary-hover); }
    .send-btn:disabled {
      background: #94a3b8;
      cursor: not-allowed;
    }

    .send-btn svg {
      width: 20px;
      height: 20px;
    }

    @media (max-width: 600px) {
      :host {
        right: 10px;
        left: 10px;
        bottom: 10px;
        --widget-width: auto;
      }
      .chat-panel { height: 70vh; }
    }
  `;

  const title = config.title || "Chat";
  const placeholder = config.placeholder || "Type a message...";

  const wrapper = document.createElement("div");
  wrapper.className = "chat-panel";
  wrapper.innerHTML = `
    <div class="chat-header">${escapeHtml(title)}</div>
    <div class="chat-messages" id="chatbot-messages"></div>
    <div class="chat-input-row">
      <input type="text" id="chatbot-input" placeholder="${escapeHtml(placeholder)}" autocomplete="off" />
      <button type="button" class="send-btn" id="chatbot-send" aria-label="Send">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
      </button>
    </div>
  `;

  shadow.appendChild(style);
  shadow.appendChild(wrapper);

  const messagesEl = shadow.querySelector("#chatbot-messages");
  const input = shadow.querySelector("#chatbot-input");
  const sendBtn = shadow.querySelector("#chatbot-send");

  const conversation = [];

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function addMessage(role, content, isThinking) {
    const div = document.createElement("div");
    div.className = "message " + (isThinking ? "thinking" : role);
    div.textContent = content;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function setMessageContent(el, content, isError) {
    el.textContent = content;
    el.classList.remove("thinking");
    el.classList.add(isError ? "error" : "assistant");
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showNoApiKeyMessage() {
    addMessage("assistant", "API key not set. Define window.ChatbotWidgetConfig = { apiKey: 'your-key' } before loading the script.", true);
    input.disabled = true;
    sendBtn.disabled = true;
  }

  async function sendMessage() {
    if (!apiKey) {
      showNoApiKeyMessage();
      return;
    }

    const text = input.value.trim();
    if (!text) return;

    input.value = "";
    input.disabled = true;
    sendBtn.disabled = true;

    addMessage("user", text);
    conversation.push({ role: "user", content: text });

    const thinkingEl = addMessage("assistant", "Thinking...", true);

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + apiKey,
        },
        body: JSON.stringify({
          model: config.model || "gpt-4o-mini",
          messages: conversation,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(function () { return {}; });
        throw new Error(err.error && err.error.message ? err.error.message : "HTTP " + response.status);
      }

      const data = await response.json();
      const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ? data.choices[0].message.content : "No response received.";
      conversation.push({ role: "assistant", content: reply });
      setMessageContent(thinkingEl, reply, false);
    } catch (err) {
      setMessageContent(thinkingEl, "Error: " + err.message, true);
      conversation.pop();
      if (typeof console !== "undefined" && console.error) console.error(err);
    } finally {
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  if (!apiKey) {
    showNoApiKeyMessage();
  }

  sendBtn.addEventListener("click", sendMessage);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
})();
