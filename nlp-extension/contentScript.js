let panel;
let lastSelectionRange = null;

function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement("div");
    panel.id = "nlp-panel";
    panel.innerHTML = `
    <div id="nlp-header">
      <span>NLP Analyzer</span>
      <button id="nlp-close">✕</button>
    </div>
    <pre id="nlp-body">No data yet</pre>
  `;
    document.body.appendChild(panel);

    document.getElementById("nlp-close").onclick = () => {
        panel.remove();
        panel = null;
    };
    return panel;
}

function getSelectionTextAndRange() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return { text: "", range: null };
    const range = sel.getRangeAt(0).cloneRange();
    return { text: sel.toString(), range };
}

chrome.runtime.onMessage.addListener((msg) => {
    const p = ensurePanel();
    const body = p.querySelector("#nlp-body");

    if (msg.type === "NLP_REQUEST_SELECTION") {
        const { text, range } = getSelectionTextAndRange();
        if (text.trim()) {
            lastSelectionRange = range;
            chrome.runtime.sendMessage({ type: "NLP_SELECTION_TEXT", text });
        }
    }

    if (msg.type === "NLP_ANALYZE_START") {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
            lastSelectionRange = sel.getRangeAt(0).cloneRange();
        }
        body.textContent = "Analyzing…";
    }

    if (msg.type === "NLP_ANALYZE_RESULT") {
        body.textContent = JSON.stringify(msg.payload, null, 2);
    }

    if (msg.type === "NLP_ANALYZE_ERROR") {
        body.textContent = "Error: " + (msg.payload?.message || "Unknown error");
    }
});
