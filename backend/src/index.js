// The Intelligent Bistro — API server
// Handles menu data, chat/NLP processing, and health checks

const express = require("express");
const cors = require("cors");
const { menu, findItemById } = require("./data/menu");
const { processMessage } = require("./nlp/intentParser");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// -- Menu routes --

app.get("/api/menu", (req, res) => {
  res.json({ success: true, data: menu });
});

app.get("/api/menu/:category", (req, res) => {
  const category = menu.categories.find((c) => c.id === req.params.category);
  if (!category) return res.status(404).json({ success: false, error: "Category not found" });
  res.json({ success: true, data: category });
});

app.get("/api/menu/item/:id", (req, res) => {
  const item = findItemById(req.params.id);
  if (!item) return res.status(404).json({ success: false, error: "Item not found" });
  res.json({ success: true, data: item });
});

// -- Chat route — accepts natural language, returns structured actions --

app.post("/api/chat", (req, res) => {
  const { message, cart } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ success: false, error: "Message is required" });
  }
  try {
    const result = processMessage(message, cart || []);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error("Chat processing error:", error);
    res.status(500).json({ success: false, error: "Failed to process message" });
  }
});

// -- Health check --

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🍽️  The Intelligent Bistro API running on port ${PORT}`);
});

module.exports = app;
