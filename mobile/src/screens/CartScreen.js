// Cart screen — view items, adjust quantities, and checkout

import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from "../theme";
import useCartStore from "../store/cartStore";

function CartItem({ item }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  return (
    <View style={styles.cartItem}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName}>{item.name}</Text>
        {item.size && <Text style={styles.cartItemSize}>{item.size}</Text>}
        {item.modifications?.length > 0 && (
          <Text style={styles.cartItemMods}>{item.modifications.join(", ")}</Text>
        )}
        <Text style={styles.cartItemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
      </View>

      {/* Quantity stepper — shows trash icon when quantity is 1 */}
      <View style={styles.quantityRow}>
        <TouchableOpacity style={styles.qtyButton}
          onPress={() => updateQuantity(item.cartId, item.quantity - 1)} activeOpacity={0.7}>
          <Ionicons name={item.quantity === 1 ? "trash-outline" : "remove"}
            size={16} color={item.quantity === 1 ? COLORS.error : COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity style={styles.qtyButton}
          onPress={() => updateQuantity(item.cartId, item.quantity + 1)} activeOpacity={0.7}>
          <Ionicons name="add" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const items = useCartStore((s) => s.items);
  const getTotal = useCartStore((s) => s.getTotal);
  const getItemCount = useCartStore((s) => s.getItemCount);
  const clearCart = useCartStore((s) => s.clearCart);

  const total = getTotal();
  const tax = total * 0.0875;
  const grandTotal = total + tax;

  // Empty state
  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Cart</Text>
        </View>
        <View style={styles.emptyContent}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Browse the menu or chat with our AI to start ordering!
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Cart</Text>
          <Text style={styles.headerSubtitle}>
            {getItemCount()} item{getItemCount() > 1 ? "s" : ""}
          </Text>
        </View>
        <TouchableOpacity onPress={clearCart} activeOpacity={0.7} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={16} color={COLORS.error} />
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items} keyExtractor={(item) => item.cartId}
        renderItem={({ item }) => <CartItem item={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Order summary */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tax (8.75%)</Text>
          <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} activeOpacity={0.8}>
          <Text style={styles.checkoutText}>Place Order</Text>
          <Ionicons name="arrow-forward" size={18} color={COLORS.bg} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  emptyContainer: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.lg,
    backgroundColor: COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: FONT_SIZES.title, fontWeight: "800", color: COLORS.textPrimary },
  headerSubtitle: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: 2 },
  emptyContent: {
    flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: SPACING.xxxl,
  },
  emptyIcon: { fontSize: 64, marginBottom: SPACING.xl },
  emptyTitle: { fontSize: FONT_SIZES.xl, fontWeight: "700", color: COLORS.textPrimary, marginBottom: SPACING.sm },
  emptySubtitle: { fontSize: FONT_SIZES.md, color: COLORS.textMuted, textAlign: "center", lineHeight: 22 },
  clearButton: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.pill,
    backgroundColor: "rgba(255, 59, 48, 0.1)",
  },
  clearText: { fontSize: FONT_SIZES.sm, color: COLORS.error, fontWeight: "600", marginLeft: 4 },
  listContent: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg, paddingBottom: 10 },
  cartItem: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: COLORS.bgCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.small,
  },
  cartItemInfo: { flex: 1, marginRight: SPACING.md },
  cartItemName: { fontSize: FONT_SIZES.md, fontWeight: "700", color: COLORS.textPrimary },
  cartItemSize: { fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 2, textTransform: "capitalize" },
  cartItemMods: { fontSize: FONT_SIZES.xs, color: COLORS.primary, marginTop: 2 },
  cartItemPrice: { fontSize: FONT_SIZES.md, fontWeight: "700", color: COLORS.primary, marginTop: 4 },
  quantityRow: { flexDirection: "row", alignItems: "center" },
  qtyButton: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surface,
    justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: COLORS.border,
  },
  qtyText: {
    fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.textPrimary,
    minWidth: 32, textAlign: "center",
  },
  summary: {
    backgroundColor: COLORS.bgCard, borderTopWidth: 1, borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: 34,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm },
  summaryLabel: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary },
  summaryValue: { fontSize: FONT_SIZES.md, color: COLORS.textPrimary, fontWeight: "500" },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.md },
  totalLabel: { fontSize: FONT_SIZES.xl, fontWeight: "800", color: COLORS.textPrimary },
  totalValue: { fontSize: FONT_SIZES.xl, fontWeight: "800", color: COLORS.primary },
  checkoutButton: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg, marginTop: SPACING.xl, ...SHADOWS.glow,
  },
  checkoutText: { fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.bg, marginRight: SPACING.sm },
});
