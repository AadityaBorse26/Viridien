# The Intelligent Bistro 🍽️

An AI-powered restaurant ordering experience built with React Native (Expo) and Node.js.

## Overview

The Intelligent Bistro is a high-fidelity mobile application where an AI assistant manages restaurant ordering through a conversational interface. Users can browse a curated menu, interact with an AI chatbot to place orders, and manage their shopping cart — all through a premium, dark-themed UI.

## Features

- **🤖 Conversational AI Ordering** — Natural language processing parses orders like "Add two spicy chicken sandwiches and a large lemonade"
- **📖 Beautiful Menu Browser** — Category-based browsing with item cards, pricing, and dietary tags
- **🛒 Smart Cart Management** — Add, remove, modify quantities via UI or AI chat
- **🎨 Premium Dark Theme** — Warm amber/gold accents on rich dark backgrounds
- **⚡ Animated Interactions** — Smooth transitions, typing indicators, and micro-animations

## Architecture

```
viridien/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── index.js         # Express server & routes
│   │   ├── data/
│   │   │   └── menu.js      # Restaurant menu data + search helpers
│   │   └── nlp/
│   │       └── intentParser.js  # NLP intent detection & parsing
│   └── package.json
├── mobile/                  # React Native (Expo) app
│   ├── App.js               # Tab navigation root
│   ├── src/
│   │   ├── screens/
│   │   │   ├── MenuScreen.js    # Menu browsing
│   │   │   ├── ChatScreen.js    # AI chat interface
│   │   │   └── CartScreen.js    # Shopping cart
│   │   ├── store/
│   │   │   └── cartStore.js     # Zustand state management
│   │   ├── services/
│   │   │   └── api.js           # API service layer
│   │   └── theme.js             # Design tokens
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js >= 18
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device (or Android/iOS emulator)

### Starting the Project

You will need to run the **Backend API** and the **Mobile App** simultaneously. Open two separate terminal windows.

#### Terminal 1: Start the Backend API

```bash
cd backend
npm install
npm run dev
```

The API server will start on `http://localhost:3000`.

#### Terminal 2: Start the Mobile App

Because of strict peer-dependency versioning in React Native, use the `--legacy-peer-deps` flag when installing:

```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
```

When the Expo CLI starts:
- Press `w` to open the app in a web browser.
- Press `a` to open in an Android emulator.
- Press `i` to open in an iOS simulator.
- Or, scan the QR code with the Expo Go app on your physical device.

### Stopping the Project

To stop the servers, go to each terminal window and press `Ctrl + C` (or `Cmd + C` on Mac) to terminate the process.

### API Configuration

For physical devices using Expo Go, update the `API_BASE` in `mobile/src/services/api.js` with your computer's local IP address instead of `localhost`:

```javascript
const API_BASE = "http://YOUR_LOCAL_IP:3000";
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/menu` | Full menu with categories |
| `GET` | `/api/menu/:category` | Items by category |
| `POST` | `/api/chat` | Process natural language order |
| `GET` | `/api/health` | Health check |

### Chat API Example

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Add two spicy chicken sandwiches and a lemonade", "cart": []}'
```

Response:
```json
{
  "success": true,
  "data": {
    "intent": "add_item",
    "actions": [
      { "type": "add", "item": { "menuItemId": "m1", "name": "Spicy Chicken Sandwich", "price": 17, "quantity": 2 } },
      { "type": "add", "item": { "menuItemId": "b2", "name": "Fresh Lemonade", "price": 7, "quantity": 1 } }
    ],
    "response": "Added 2x Spicy Chicken Sandwich, 1x Fresh Lemonade to your cart! 🛒"
  }
}
```

## AI Capabilities

The NLP engine handles:
- **Adding items**: "I'll have two burgers and a lemonade"
- **Removing items**: "Remove the calamari"
- **Viewing cart**: "What's in my order?"
- **Clearing cart**: "Start over"
- **Menu queries**: "Show me vegetarian options" / "What's popular?"
- **Greetings**: "Hello!" / "Hey there"

## Tech Stack

- **Frontend**: React Native, Expo, Zustand, React Navigation
- **Backend**: Node.js, Express
- **NLP**: Custom regex-based intent parser with fuzzy matching
- **Design**: Premium dark theme with amber/gold accents

## License

MIT
