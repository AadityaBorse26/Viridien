import React, { useEffect, useState } from "react";
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ScrollView, Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from "../theme";
import { fetchMenu } from "../services/api";
import useCartStore from "../store/cartStore";

function CategoryPill({ category, isActive, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.categoryPill, isActive && styles.categoryPillActive]}
    >
      <Text style={styles.categoryIcon}>{category.icon}</Text>
      <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );
}

function MenuItem({ item, onAdd }) {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    onAdd(item);
  };

  return (
    <Animated.View style={[styles.menuItem, { transform: [{ scale: scaleAnim }] }]}>
      <View style={styles.menuItemContent}>
        <View style={styles.menuItemInfo}>
          <Text style={styles.menuItemName}>{item.name}</Text>
          <Text style={styles.menuItemDesc} numberOfLines={2}>{item.description}</Text>
          <View style={styles.menuItemMeta}>
            <Text style={styles.menuItemPrice}>${item.price.toFixed(2)}</Text>
            {item.calories > 0 && (
              <Text style={styles.menuItemCals}>{item.calories} cal</Text>
            )}
          </View>
          <View style={styles.tagRow}>
            {item.tags?.slice(0, 3).map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={handlePress} activeOpacity={0.7}>
          <Ionicons name="add" size={22} color={COLORS.bg} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

export default function MenuScreen() {
  const [menuData, setMenuData] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => { loadMenu(); }, []);

  async function loadMenu() {
    try {
      const data = await fetchMenu();
      setMenuData(data);
      if (data.categories?.length > 0) setActiveCategory(data.categories[0].id);
    } catch (err) {
      console.error("Failed to load menu:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddItem = (item) => {
    addItem({
      menuItemId: item.id, name: item.name, price: item.price,
      quantity: 1, size: item.sizes ? item.sizes[0] : null, modifications: [],
    });
  };

  const currentCategory = menuData?.categories?.find((c) => c.id === activeCategory);
  const items = currentCategory?.items || [];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingEmoji}>🍽️</Text>
        <Text style={styles.loadingText}>Loading Menu...</Text>
      </View>
    );
  }

  if (!menuData) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="cloud-offline-outline" size={48} color={COLORS.textMuted} />
        <Text style={styles.errorText}>Could not connect to server</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadMenu}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{menuData.restaurant?.name || "The Intelligent Bistro"}</Text>
        <Text style={styles.headerSubtitle}>{menuData.restaurant?.tagline || "Where AI Meets Fine Dining"}</Text>
      </View>

      {/* Category Pills — wrapped in a View to prevent clipping */}
      <View style={styles.categoryWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {menuData.categories?.map((cat) => (
            <CategoryPill
              key={cat.id}
              category={cat}
              isActive={activeCategory === cat.id}
              onPress={() => setActiveCategory(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Category Description */}
      {currentCategory && (
        <View style={styles.categoryHeader}>
          <Text style={styles.categoryTitle}>
            {currentCategory.icon} {currentCategory.name}
          </Text>
          <Text style={styles.categoryDesc}>{currentCategory.description}</Text>
        </View>
      )}

      {/* Items List */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MenuItem item={item} onAdd={handleAddItem} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  loadingContainer: {
    flex: 1, backgroundColor: COLORS.bg, justifyContent: "center", alignItems: "center",
  },
  loadingEmoji: { fontSize: 48, marginBottom: SPACING.lg },
  loadingText: { color: COLORS.textSecondary, fontSize: FONT_SIZES.lg },
  errorText: { color: COLORS.textMuted, fontSize: FONT_SIZES.md, marginTop: SPACING.lg },
  retryButton: {
    marginTop: SPACING.xl, paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.pill,
  },
  retryText: { color: COLORS.bg, fontWeight: "700", fontSize: FONT_SIZES.md },
  header: {
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.lg,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.title, fontWeight: "800", color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.sm, color: COLORS.primary, marginTop: 2,
    fontWeight: "500", letterSpacing: 0.5,
  },
  // Wrapper View prevents ScrollView from clipping pill borders
  categoryWrapper: {
    backgroundColor: COLORS.bg,
    paddingVertical: SPACING.md + 4,
  },
  categoryRow: {
    paddingHorizontal: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  categoryPill: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2, borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  categoryPillActive: {
    backgroundColor: COLORS.primaryGlow, borderColor: COLORS.primary,
  },
  categoryIcon: { fontSize: 16, marginRight: SPACING.xs + 2 },
  categoryText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, fontWeight: "600" },
  categoryTextActive: { color: COLORS.primary },
  categoryHeader: { paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  categoryTitle: { fontSize: FONT_SIZES.xl, fontWeight: "700", color: COLORS.textPrimary },
  categoryDesc: { fontSize: FONT_SIZES.sm, color: COLORS.textMuted, marginTop: 2 },
  listContent: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  menuItem: {
    backgroundColor: COLORS.bgCard, borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  menuItemContent: { flexDirection: "row", padding: SPACING.lg, alignItems: "center" },
  menuItemInfo: { flex: 1, marginRight: SPACING.md },
  menuItemName: {
    fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 4,
  },
  menuItemDesc: {
    fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, lineHeight: 18, marginBottom: SPACING.sm,
  },
  menuItemMeta: { flexDirection: "row", alignItems: "center", marginBottom: SPACING.xs },
  menuItemPrice: { fontSize: FONT_SIZES.lg, fontWeight: "800", color: COLORS.primary },
  menuItemCals: { fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginLeft: SPACING.md },
  tagRow: { flexDirection: "row", flexWrap: "wrap" },
  tag: {
    paddingHorizontal: SPACING.sm, paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm, backgroundColor: COLORS.surface,
    marginRight: SPACING.xs, marginBottom: SPACING.xs,
  },
  tagText: { fontSize: FONT_SIZES.xs, color: COLORS.textMuted, fontWeight: "500" },
  addButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary,
    justifyContent: "center", alignItems: "center", ...SHADOWS.glow,
  },
});
