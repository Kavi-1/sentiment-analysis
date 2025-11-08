const input = document.getElementById("apiBase");
const btn = document.getElementById("save");

chrome.storage.sync.get({ apiBase: "http://localhost:8000" }, ({ apiBase }) => {
    input.value = apiBase;
});

btn.addEventListener("click", async () => {
    const apiBase = input.value.trim();
    await chrome.storage.sync.set({ apiBase });
    btn.textContent = "Saved!";
    setTimeout(() => (btn.textContent = "Save"), 1000);
});
