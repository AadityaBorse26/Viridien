// Root app — tab navigation between Menu, AI Chat, and Cart

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider } from "react-native-safe-area-context";

import MenuScreen from "./src/screens/MenuScreen";
import ChatScreen from "./src/screens/ChatScreen";
import CartScreen from "./src/screens/CartScreen";
import useCartStore from "./src/store/cartStore";

const Tab = createBottomTabNavigator();

const TAB_COLORS = {
  bg: "#0D0D0F",
  card: "#1A1A1F",
  accent: "#E8A838",
  muted: "#6B6B7B",
  border: "rgba(255, 255, 255, 0.08)",
  badge: "#FF3B30",
};

// Red badge on the Cart tab showing item count
function CartBadge() {
  const count = useCartStore((s) => s.getItemCount());
  if (count === 0) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{count > 9 ? "9+" : count}</Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: TAB_COLORS.accent,
            tabBarInactiveTintColor: TAB_COLORS.muted,
            tabBarLabelStyle: styles.tabBarLabel,
          }}
        >
          <Tab.Screen name="Menu" component={MenuScreen}
            options={{
              tabBarIcon: ({ color }) => <Ionicons name="restaurant-outline" size={22} color={color} />,
            }}
          />
          <Tab.Screen name="Chat" component={ChatScreen}
            options={{
              tabBarLabel: "AI Assistant",
              tabBarIcon: ({ color }) => <Ionicons name="chatbubble-ellipses-outline" size={22} color={color} />,
            }}
          />
          <Tab.Screen name="Cart" component={CartScreen}
            options={{
              tabBarIcon: ({ color }) => (
                <View>
                  <Ionicons name="cart-outline" size={22} color={color} />
                  <CartBadge />
                </View>
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: TAB_COLORS.card,
    borderTopColor: TAB_COLORS.border,
    borderTopWidth: 1,
    height: 85,
    paddingTop: 8,
    paddingBottom: 25,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -10,
    backgroundColor: TAB_COLORS.badge,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
});
