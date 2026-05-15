// Chat screen — conversational AI interface for ordering
// Sends user messages to the backend NLP, applies cart actions from the response

import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../theme";
import { sendChatMessage } from "../services/api";
import useCartStore from "../store/cartStore";

const WELCOME_MSG = {
  id: "welcome", role: "bot",
  text: "Welcome to The Intelligent Bistro! 🍽️\n\nI'm your AI dining assistant. You can:\n\n• \"Add two spicy chicken sandwiches\"\n• \"Show me vegetarian options\"\n• \"What's in my cart?\"\n• \"Remove the burger\"\n\nWhat would you like to order?",
};

function ChatBubble({ message }) {
  const isBot = message.role === "bot";
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(isBot ? -20 : 20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubbleRow, isBot ? styles.bubbleRowBot : styles.bubbleRowUser,
        { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
      ]}
    >
      {isBot && (
        <View style={styles.botAvatar}><Text style={styles.botAvatarText}>🤖</Text></View>
      )}
      <View style={[styles.bubble, isBot ? styles.bubbleBot : styles.bubbleUser]}>
        <Text style={[styles.bubbleText, isBot ? styles.bubbleTextBot : styles.bubbleTextUser]}>
          {message.text}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function ChatScreen() {
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef(null);
  const cartItems = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  // Take the actions array from the NLP response and apply them to the cart
  const applyActions = (actions) => {
    for (const action of actions) {
      switch (action.type) {
        case "add":
          addItem({
            menuItemId: action.item.menuItemId, name: action.item.name,
            price: action.item.price, quantity: action.item.quantity || 1,
            size: action.item.size || null, modifications: action.item.modifications || [],
          });
          break;
        case "remove":
          if (action.item.menuItemId) removeItem(action.item.menuItemId);
          break;
        case "clear":
          clearCart();
          break;
      }
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg = { id: Date.now().toString(), role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const result = await sendChatMessage(text, cartItems);
      if (result.actions?.length > 0) applyActions(result.actions);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(), role: "bot", text: result.response,
      }]);
    } catch (err) {
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(), role: "bot",
        text: "Sorry, I'm having trouble connecting. Please try again! 🔄",
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Auto-scroll to bottom when new messages come in
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const quickActions = [
    { label: "📖 Menu", msg: "Show me the menu" },
    { label: "⭐ Popular", msg: "What are the popular dishes?" },
    { label: "🛒 My Cart", msg: "What's in my cart?" },
    { label: "🥗 Veggie", msg: "Show vegetarian options" },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>🤖</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>Bistro AI</Text>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Online</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Quick action chips — only show on first load */}
      {messages.length <= 1 && (
        <View style={styles.quickActions}>
          {quickActions.map((qa) => (
            <TouchableOpacity key={qa.label} style={styles.quickAction}
              onPress={() => setInput(qa.msg)} activeOpacity={0.7}>
              <Text style={styles.quickActionText}>{qa.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Message list */}
      <FlatList
        ref={flatListRef} data={messages} keyExtractor={(m) => m.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
      />

      {/* Typing indicator */}
      {isTyping && (
        <View style={styles.typingContainer}>
          <View style={styles.botAvatar}><Text style={styles.botAvatarText}>🤖</Text></View>
          <View style={styles.typingBubble}>
            <Text style={styles.typingDots}>●  ●  ●</Text>
          </View>
        </View>
      )}

      {/* Input bar */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input} value={input} onChangeText={setInput}
            placeholder="Order something delicious..."
            placeholderTextColor={COLORS.textMuted} multiline maxLength={500}
            onSubmitEditing={handleSend} returnKeyType="send"
          />
          <TouchableOpacity
            style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
            onPress={handleSend} disabled={!input.trim()} activeOpacity={0.7}
          >
            <Ionicons name="send" size={18} color={input.trim() ? COLORS.bg : COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.lg,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primaryGlow,
    justifyContent: "center", alignItems: "center", marginRight: SPACING.md,
    borderWidth: 1, borderColor: COLORS.primary,
  },
  headerAvatarText: { fontSize: 20 },
  headerTitle: { fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.textPrimary },
  onlineRow: { flexDirection: "row", alignItems: "center", marginTop: 1 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success, marginRight: 4 },
  onlineText: { fontSize: FONT_SIZES.xs, color: COLORS.success, fontWeight: "500" },
  quickActions: {
    flexDirection: "row", flexWrap: "wrap", paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
  },
  quickAction: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.pill, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border, marginRight: SPACING.sm, marginBottom: SPACING.sm,
  },
  quickActionText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, fontWeight: "500" },
  messagesList: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, paddingBottom: 10 },
  bubbleRow: { flexDirection: "row", marginBottom: SPACING.md, alignItems: "flex-end" },
  bubbleRowBot: { justifyContent: "flex-start" },
  bubbleRowUser: { justifyContent: "flex-end" },
  botAvatar: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.primaryGlow,
    justifyContent: "center", alignItems: "center", marginRight: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.chatBotBorder,
  },
  botAvatarText: { fontSize: 14 },
  bubble: {
    maxWidth: "75%", paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  bubbleBot: {
    backgroundColor: COLORS.chatBot, borderWidth: 1, borderColor: COLORS.chatBotBorder,
    borderBottomLeftRadius: 4,
  },
  bubbleUser: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleText: { fontSize: FONT_SIZES.md, lineHeight: 22 },
  bubbleTextBot: { color: COLORS.textPrimary },
  bubbleTextUser: { color: COLORS.bg, fontWeight: "500" },
  typingContainer: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: SPACING.lg, paddingBottom: SPACING.sm,
  },
  typingBubble: {
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg, backgroundColor: COLORS.chatBot,
    borderWidth: 1, borderColor: COLORS.chatBotBorder,
  },
  typingDots: { fontSize: FONT_SIZES.sm, color: COLORS.primary, letterSpacing: 2 },
  inputContainer: {
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgCard, borderTopWidth: 1, borderTopColor: COLORS.border,
    paddingBottom: Platform.OS === "ios" ? SPACING.xxl : SPACING.md,
  },
  inputWrapper: {
    flexDirection: "row", alignItems: "flex-end",
    backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1, borderColor: COLORS.border, paddingLeft: SPACING.lg, paddingRight: SPACING.xs,
  },
  input: {
    flex: 1, fontSize: FONT_SIZES.md, color: COLORS.textPrimary,
    paddingVertical: SPACING.md, maxHeight: 100,
  },
  sendButton: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary,
    justifyContent: "center", alignItems: "center", marginBottom: 4, marginLeft: SPACING.sm,
  },
  sendButtonDisabled: { backgroundColor: COLORS.surface },
});
