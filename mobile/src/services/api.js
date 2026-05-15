// API layer — tries multiple base URLs so it works on emulators and physical devices

const API_BASE = "http://10.0.2.2:3000"; // Android emulator
const FALLBACK_URLS = ["http://localhost:3000", "http://127.0.0.1:3000"];
let activeBase = API_BASE;

async function tryFetch(endpoint, options = {}) {
  const urls = [activeBase, ...FALLBACK_URLS.filter((u) => u !== activeBase)];
  for (const base of urls) {
    try {
      const res = await fetch(`${base}${endpoint}`, {
        ...options,
        headers: { "Content-Type": "application/json", ...options.headers },
      });
      if (res.ok) {
        activeBase = base; // remember which one worked
        return res;
      }
    } catch (e) {
      continue;
    }
  }
  throw new Error("Could not connect to server");
}

export async function fetchMenu() {
  const res = await tryFetch("/api/menu");
  const data = await res.json();
  return data.data;
}

export async function sendChatMessage(message, cart) {
  const res = await tryFetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message, cart }),
  });
  const data = await res.json();
  return data.data;
}
