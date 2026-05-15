// Menu data — all the dishes, drinks, and sides we serve

const menu = {
  restaurant: {
    name: "The Intelligent Bistro",
    tagline: "Where AI Meets Fine Dining",
    currency: "USD",
  },
  categories: [
    {
      id: "starters",
      name: "Starters",
      icon: "🥗",
      description: "Begin your culinary journey",
      items: [
        { id: "s1", name: "Truffle Burrata", description: "Creamy burrata with black truffle shavings, heirloom tomatoes, and aged balsamic", price: 16.00, tags: ["vegetarian", "popular"], calories: 320 },
        { id: "s2", name: "Crispy Calamari", description: "Lightly fried squid rings with spicy aioli and lemon wedge", price: 14.00, tags: ["seafood"], calories: 410 },
        { id: "s3", name: "French Onion Soup", description: "Classic soup with caramelized onions, gruyère crouton, and rich beef broth", price: 12.00, tags: ["comfort", "popular"], calories: 280 },
        { id: "s4", name: "Tuna Tartare", description: "Sushi-grade ahi tuna with avocado, sesame, soy-ginger dressing", price: 18.00, tags: ["seafood", "gluten-free"], calories: 260 },
      ],
    },
    {
      id: "mains",
      name: "Main Courses",
      icon: "🥩",
      description: "Signature entrées crafted to perfection",
      items: [
        { id: "m1", name: "Spicy Chicken Sandwich", description: "Crispy buttermilk chicken with sriracha mayo, pickled jalapeños on brioche", price: 17.00, tags: ["spicy", "popular"], calories: 680 },
        { id: "m2", name: "Bistro Wagyu Burger", description: "8oz wagyu patty with aged cheddar, truffle aioli, and brioche bun", price: 24.00, tags: ["popular", "signature"], calories: 890 },
        { id: "m3", name: "Pan-Seared Salmon", description: "Atlantic salmon with lemon-dill sauce and roasted asparagus", price: 28.00, tags: ["seafood", "healthy", "gluten-free"], calories: 520 },
        { id: "m4", name: "Mushroom Risotto", description: "Arborio rice with wild mushrooms, parmesan, and white truffle oil", price: 22.00, tags: ["vegetarian", "comfort"], calories: 610 },
        { id: "m5", name: "Grilled Ribeye Steak", description: "14oz prime ribeye with herb butter and garlic mashed potatoes", price: 42.00, tags: ["signature", "popular"], calories: 980 },
        { id: "m6", name: "Lobster Linguine", description: "Fresh lobster in saffron cream sauce with cherry tomatoes and basil", price: 36.00, tags: ["seafood", "signature"], calories: 720 },
      ],
    },
    {
      id: "sides",
      name: "Sides",
      icon: "🍟",
      description: "Perfect accompaniments",
      items: [
        { id: "si1", name: "Truffle Parmesan Fries", description: "Hand-cut fries with truffle oil and parmesan", price: 10.00, tags: ["vegetarian", "popular"], calories: 440 },
        { id: "si2", name: "Grilled Broccolini", description: "Charred broccolini with lemon zest and chili flakes", price: 9.00, tags: ["vegan", "healthy", "gluten-free"], calories: 120 },
        { id: "si3", name: "Caesar Salad", description: "Romaine hearts with house-made dressing and shaved parmesan", price: 11.00, tags: ["popular"], calories: 290 },
        { id: "si4", name: "Sweet Potato Mash", description: "Whipped sweet potatoes with brown butter and toasted pecans", price: 8.00, tags: ["vegetarian", "gluten-free"], calories: 310 },
      ],
    },
    {
      id: "desserts",
      name: "Desserts",
      icon: "🍰",
      description: "Sweet endings to your meal",
      items: [
        { id: "d1", name: "Crème Brûlée", description: "Classic vanilla bean custard with caramelized sugar crust", price: 12.00, tags: ["popular", "gluten-free"], calories: 380 },
        { id: "d2", name: "Chocolate Lava Cake", description: "Warm dark chocolate cake with molten center and vanilla ice cream", price: 14.00, tags: ["popular", "signature"], calories: 520 },
        { id: "d3", name: "Tiramisu", description: "Espresso-soaked ladyfingers with mascarpone cream and cocoa", price: 13.00, tags: ["popular"], calories: 440 },
        { id: "d4", name: "Seasonal Fruit Tart", description: "Buttery pastry shell with pastry cream and fresh fruits", price: 11.00, tags: ["vegetarian"], calories: 340 },
      ],
    },
    {
      id: "beverages",
      name: "Beverages",
      icon: "🥂",
      description: "Handcrafted drinks & classics",
      items: [
        { id: "b1", name: "Sparkling Water", description: "San Pellegrino sparkling mineral water", price: 6.00, tags: ["non-alcoholic"], calories: 0, sizes: ["regular", "large"] },
        { id: "b2", name: "Fresh Lemonade", description: "House-squeezed lemonade with mint and lavender", price: 7.00, tags: ["non-alcoholic", "popular"], calories: 120, sizes: ["regular", "large"] },
        { id: "b3", name: "Espresso", description: "Double shot of premium Italian espresso", price: 5.00, tags: ["non-alcoholic", "hot"], calories: 10 },
        { id: "b4", name: "Bistro Sunset Cocktail", description: "Aperol, prosecco, blood orange, and elderflower", price: 15.00, tags: ["alcoholic", "signature"], calories: 180 },
        { id: "b5", name: "Still Water", description: "Purified still water", price: 3.00, tags: ["non-alcoholic"], calories: 0, sizes: ["regular", "large"] },
      ],
    },
  ],
};

// Flatten all items across categories into one array
function getAllItems() {
  const items = [];
  for (const category of menu.categories) {
    for (const item of category.items) {
      items.push({ ...item, category: category.id, categoryName: category.name });
    }
  }
  return items;
}

// Fuzzy match an item by name — tries exact, substring, then word overlap
function findItemByName(query) {
  const allItems = getAllItems();
  const q = query.toLowerCase().trim();

  // try exact, then substring, then reverse substring
  let match = allItems.find((i) => i.name.toLowerCase() === q);
  if (match) return match;
  match = allItems.find((i) => i.name.toLowerCase().includes(q));
  if (match) return match;
  match = allItems.find((i) => q.includes(i.name.toLowerCase()));
  if (match) return match;

  // fall back to word-level overlap scoring
  const queryWords = q.split(/\s+/);
  let bestMatch = null, bestScore = 0;
  for (const item of allItems) {
    const itemWords = item.name.toLowerCase().split(/\s+/);
    let score = 0;
    for (const qw of queryWords) {
      for (const iw of itemWords) {
        if (iw.includes(qw) || qw.includes(iw)) score++;
      }
    }
    if (score > bestScore) { bestScore = score; bestMatch = item; }
  }
  return bestScore > 0 ? bestMatch : null;
}

function findItemById(id) {
  return getAllItems().find((item) => item.id === id);
}

module.exports = { menu, getAllItems, findItemByName, findItemById };
