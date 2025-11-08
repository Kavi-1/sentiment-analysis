const DEFAULT_API_BASE = "http://localhost:8000"; // dev for now

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "nlp-analyze",
        title: "Analyze with NLP",
        contexts: ["selection"]
    });
});

async function getApiBase() {
    const { apiBase } = await chrome.storage.sync.get({ apiBase: DEFAULT_API_BASE });
    return apiBase || DEFAULT_API_BASE;
}

async function analyzeText(text) {
    const apiBase = await getApiBase();
    const url = apiBase.replace(/\/$/, "") + "/analyze";

    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
    });

    if (!res.ok) {
        throw new Error(`API error ${res.status}`);
    }
    return res.json();
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId !== "nlp-analyze" || !tab?.id) return;
    const text = info.selectionText?.trim();
    if (!text) return;

    chrome.tabs.sendMessage(tab.id, {
        type: "NLP_ANALYZE_START",
        payload: { text }
    });

    try {
        const result = await analyzeText(text);
        chrome.tabs.sendMessage(tab.id, {
            type: "NLP_ANALYZE_RESULT",
            payload: result
        });
    } catch (err) {
        chrome.tabs.sendMessage(tab.id, {
            type: "NLP_ANALYZE_ERROR",
            payload: { message: String(err) }
        });
    }
});

// shortcut Alt+Shift+A
chrome.commands.onCommand.addListener(async (command) => {
    if (command !== "analyze-selection") return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    chrome.tabs.sendMessage(tab.id, { type: "NLP_REQUEST_SELECTION" });
});

// receive selection from content script
chrome.runtime.onMessage.addListener(async (msg, sender) => {
    if (msg?.type === "NLP_SELECTION_TEXT" && sender?.tab?.id) {
        const text = msg.text;
        chrome.tabs.sendMessage(sender.tab.id, {
            type: "NLP_ANALYZE_START",
            payload: { text }
        });
        try {
            const result = await analyzeText(text);
            chrome.tabs.sendMessage(sender.tab.id, {
                type: "NLP_ANALYZE_RESULT",
                payload: result
            });
        } catch (err) {
            chrome.tabs.sendMessage(sender.tab.id, {
                type: "NLP_ANALYZE_ERROR",
                payload: { message: String(err) }
            });
        }
    }
});
