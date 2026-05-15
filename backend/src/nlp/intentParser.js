// NLP intent parser — figures out what the user wants from their message
// and extracts structured items, quantities, sizes, etc.

const { findItemByName, getAllItems } = require("../data/menu");

const numberWords = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  a: 1, an: 1, the: 1,
};

function parseQuantity(text) {
  const lower = text.toLowerCase();
  if (numberWords[lower] !== undefined) return numberWords[lower];
  const num = parseInt(lower);
  return isNaN(num) ? 1 : num;
}

// Figure out what the user is trying to do
function detectIntent(message) {
  const lower = message.toLowerCase().trim();

  if (/^(hi|hello|hey|howdy|good\s+(morning|afternoon|evening)|what's up)/i.test(lower)) {
    return { intent: "greeting" };
  }

  if (/\b(view|show|see|what'?s in|check)\b.*\b(cart|order|bag)\b/i.test(lower) ||
      /\b(my|the)\s+(cart|order|bag)\b/i.test(lower)) {
    return { intent: "view_cart" };
  }

  if (/\b(clear|empty|reset|start over)\b.*\b(cart|order|bag|everything)\b/i.test(lower) ||
      /\bstart\s+over\b/i.test(lower)) {
    return { intent: "clear_cart" };
  }

  if (/\b(remove|delete|take\s+out|cancel|drop|get\s+rid\s+of)\b/i.test(lower)) {
    return { intent: "remove_item", raw: lower };
  }

  if (/\b(change|update|modify|make\s+it|set)\b.*\b(quantity|number|amount|to\s+\d+)\b/i.test(lower)) {
    return { intent: "modify_item", raw: lower };
  }

  // menu browsing — only if they're NOT also trying to order
  if (/\b(what|which|do you have|show me|any|menu|recommend|suggest|popular|vegetarian|vegan|gluten.free|healthy|spicy|seafood)\b/i.test(lower) &&
      !/\b(add|want|get|order|i'?ll?\s+(have|take)|give\s+me|can\s+i)\b/i.test(lower)) {
    return { intent: "query_menu", raw: lower };
  }

  // default: assume they're ordering something
  if (/\b(add|want|get|order|i'?ll?\s+(have|take)|give\s+me|can\s+i|please|put|throw\s+in|i\s+need)\b/i.test(lower) || lower.length > 0) {
    return { intent: "add_item", raw: lower };
  }

  return { intent: "unknown" };
}

// Parse "add two spicy chicken sandwiches and a large lemonade" into structured items
function parseAddItems(text) {
  const items = [];
  const parts = text.split(/\s*(?:,|\band\b|\balso\b|\bplus\b|\bwith\s+a\b|\bwith\b)\s*/i).filter(Boolean);

  for (let part of parts) {
    // strip ordering verbs
    part = part.replace(/\b(add|want|get|order|i'll\s+have|i'll\s+take|give\s+me|can\s+i\s+get|can\s+i\s+have|please|put|throw\s+in|i\s+need|i\s+want|i'd\s+like)\b/gi, "").trim();
    if (!part || part.length < 2) continue;

    let quantity = 1;
    let size = null;

    // pull out quantity ("two", "3", etc.)
    const qtyMatch = part.match(/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a|an)\s+/i);
    if (qtyMatch) {
      quantity = parseQuantity(qtyMatch[1]);
      part = part.substring(qtyMatch[0].length);
    }

    // pull out size
    const sizeMatch = part.match(/\b(small|medium|regular|large|extra\s*large)\b/i);
    if (sizeMatch) {
      size = sizeMatch[1].toLowerCase();
      part = part.replace(sizeMatch[0], "").trim();
    }

    // pull out modifications like "no mayo", "extra cheese"
    const mods = [];
    const modPattern = /\b(no|without|hold\s+the|extra|add|light|heavy)\s+(\w+)/gi;
    let m;
    while ((m = modPattern.exec(part)) !== null) {
      mods.push(m[0].trim());
    }

    if (part.length < 2) continue;

    // try to match against our menu
    const menuItem = findItemByName(part);
    if (menuItem) {
      items.push({
        menuItemId: menuItem.id, name: menuItem.name, price: menuItem.price,
        quantity, size: size || (menuItem.sizes ? menuItem.sizes[0] : null),
        modifications: mods,
      });
    } else {
      items.push({ menuItemId: null, name: part.trim(), quantity, size, modifications: mods, notFound: true });
    }
  }
  return items;
}

// Parse "remove the calamari and the burger" into item references
function parseRemoveItems(text) {
  const cleaned = text.replace(/\b(remove|delete|take\s+out|cancel|drop|get\s+rid\s+of)\b/gi, "").trim();
  const parts = cleaned.split(/\s*(?:,|\band\b|\balso\b)\s*/i).filter(Boolean);
  const items = [];
  for (let part of parts) {
    part = part.replace(/\b(the|my|from\s+cart|from\s+order|from\s+my)\b/gi, "").trim();
    if (!part || part.length < 2) continue;
    const menuItem = findItemByName(part);
    items.push(menuItem
      ? { menuItemId: menuItem.id, name: menuItem.name }
      : { name: part, notFound: true }
    );
  }
  return items;
}

// Handle queries like "show me vegetarian options" or "what's popular?"
function handleMenuQuery(text) {
  const allItems = getAllItems();
  const lower = text.toLowerCase();

  const filters = [
    [/\b(vegetarian|veggie)\b/i, (i) => i.tags.includes("vegetarian")],
    [/\bvegan\b/i, (i) => i.tags.includes("vegan")],
    [/\bgluten.?free\b/i, (i) => i.tags.includes("gluten-free")],
    [/\b(healthy|light)\b/i, (i) => i.tags.includes("healthy")],
    [/\b(popular|best|top|recommend)\b/i, (i) => i.tags.includes("popular")],
    [/\b(spicy|hot)\b/i, (i) => i.tags.includes("spicy")],
    [/\bseafood\b/i, (i) => i.tags.includes("seafood")],
    [/\b(dessert|sweet)\b/i, (i) => i.category === "desserts"],
    [/\b(drink|beverage)\b/i, (i) => i.category === "beverages"],
    [/\b(starter|appetizer)\b/i, (i) => i.category === "starters"],
    [/\b(main|entree|entrée)\b/i, (i) => i.category === "mains"],
    [/\bside/i, (i) => i.category === "sides"],
  ];

  for (const [regex, filterFn] of filters) {
    if (regex.test(lower)) return allItems.filter(filterFn);
  }

  // default: show popular items
  return allItems.filter((i) => i.tags.includes("popular")).slice(0, 5);
}

// Main entry point — takes a message + current cart, returns structured response
function processMessage(message, cart) {
  const { intent, raw } = detectIntent(message);

  switch (intent) {
    case "greeting": {
      return {
        intent: "greeting", actions: [],
        response: "Welcome to The Intelligent Bistro! 🍽️ I'm your AI dining assistant. I can help you browse our menu, add items to your cart, or make recommendations. What sounds good today?",
      };
    }

    case "add_item": {
      const items = parseAddItems(raw || message);
      if (items.length === 0) {
        return { intent: "add_item", actions: [], response: "I'd love to help you order! Could you tell me what you'd like? For example, try \"Add two spicy chicken sandwiches and a lemonade.\"" };
      }
      const found = items.filter((i) => !i.notFound);
      const notFound = items.filter((i) => i.notFound);
      const actions = found.map((i) => ({ type: "add", item: i }));
      let response = "";
      if (found.length > 0) response = `Added ${found.map((i) => `${i.quantity}x ${i.name}`).join(", ")} to your cart! 🛒`;
      if (notFound.length > 0) response += ` I couldn't find ${notFound.map((i) => `"${i.name}"`).join(", ")} on our menu. Would you like to see our options?`;
      return { intent: "add_item", actions, response: response.trim() };
    }

    case "remove_item": {
      const items = parseRemoveItems(raw || message);
      if (items.length === 0) {
        return { intent: "remove_item", actions: [], response: "What would you like to remove from your cart?" };
      }
      const actions = items.filter((i) => !i.notFound).map((i) => ({ type: "remove", item: i }));
      let response = "";
      if (actions.length > 0) response = `Removed ${actions.map((a) => a.item.name).join(", ")} from your cart.`;
      const nf = items.filter((i) => i.notFound);
      if (nf.length > 0) response += ` I couldn't find "${nf.map((i) => i.name).join(", ")}" in your cart.`;
      return { intent: "remove_item", actions, response: response.trim() };
    }

    case "view_cart": {
      if (!cart || cart.length === 0) {
        return { intent: "view_cart", actions: [], response: "Your cart is empty! Would you like to see our menu or hear some recommendations?" };
      }
      const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const itemList = cart.map((i) => `• ${i.quantity}x ${i.name} — $${(i.price * i.quantity).toFixed(2)}`).join("\n");
      return { intent: "view_cart", actions: [], response: `Here's what's in your cart:\n\n${itemList}\n\n💰 Total: $${total.toFixed(2)}\n\nWould you like to add anything else or proceed to checkout?` };
    }

    case "clear_cart": {
      return { intent: "clear_cart", actions: [{ type: "clear" }], response: "Cart cleared! 🔄 Ready to start fresh. What would you like to order?" };
    }

    case "query_menu": {
      const results = handleMenuQuery(raw || message);
      if (results.length === 0) {
        return { intent: "query_menu", actions: [], response: "I couldn't find items matching that criteria. Try asking about our popular dishes, vegetarian options, or seafood!" };
      }
      const itemList = results.map((i) => `• **${i.name}** — $${i.price.toFixed(2)}\n  _${i.description}_`).join("\n");
      return { intent: "query_menu", actions: [], response: `Here's what I found:\n\n${itemList}\n\nWould you like to add any of these to your cart?` };
    }

    default: {
      return { intent: "unknown", actions: [], response: "I'm not sure I understood that. I can help you:\n• Browse the menu 📖\n• Add items to your cart 🛒\n• Remove items ❌\n• View your cart 📋\n\nWhat would you like to do?" };
    }
  }
}

module.exports = { processMessage, detectIntent, parseAddItems };
