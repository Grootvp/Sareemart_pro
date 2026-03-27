import React from 'react';
import {
    View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../../constants/theme';
import { useCartStore, useAuthStore } from '../../store';
import Toast from 'react-native-toast-message';

export default function CartScreen() {
    const navigation = useNavigation<any>();
    const { items, removeItem, updateQty, clearCart, totalCount, totalPrice } = useCartStore();
    const { isAuthenticated } = useAuthStore();

    const subtotal = totalPrice();
    const shipping = subtotal > 999 ? 0 : 99;
    const total = subtotal + shipping;

    const handleCheckout = () => {
        if (!isAuthenticated) {
            Toast.show({ type: 'error', text1: 'Please login to checkout' });
            navigation.navigate('Profile');
            return;
        }
        Alert.alert(
            'Order Placed! 🎉',
            'Your order has been successfully placed. You will receive a confirmation email shortly.',
            [{ text: 'OK', onPress: () => { clearCart(); navigation.navigate('Home'); } }]
        );
    };

    if (items.length === 0) {
        return (
            <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                    <Ionicons name="bag-outline" size={64} color={COLORS.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>Your cart is empty</Text>
                <Text style={styles.emptySubtitle}>Add some beautiful sarees to your cart</Text>
                <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Home')}>
                    <LinearGradient colors={COLORS.gradient} style={styles.shopBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Text style={styles.shopBtnText}>Start Shopping</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.md }}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={() => (
                    <View style={styles.listHeader}>
                        <Text style={styles.cartCount}>{totalCount()} item{totalCount() !== 1 ? 's' : ''}</Text>
                        <TouchableOpacity onPress={clearCart}>
                            <Text style={styles.clearAll}>Clear All</Text>
                        </TouchableOpacity>
                    </View>
                )}
                renderItem={({ item }) => (
                    <View style={styles.cartItem}>
                        {item.product.images?.[0]?.url ? (
                            <Image source={{ uri: item.product.images[0].url }} style={styles.itemImage} />
                        ) : (
                            <LinearGradient colors={['#fce7f3', '#f3e8ff']} style={styles.itemImagePlaceholder}>
                                <Ionicons name="image-outline" size={24} color={COLORS.gray300} />
                            </LinearGradient>
                        )}
                        <View style={styles.itemDetails}>
                            <Text style={styles.itemShop}>{item.product.shop?.name}</Text>
                            <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
                            <Text style={styles.itemPrice}>₹{(item.price || 0).toLocaleString('en-IN')}</Text>

                            <View style={styles.qtyRow}>
                                <TouchableOpacity
                                    style={styles.qtyBtn}
                                    onPress={() => {
                                        if (item.quantity <= 1) { removeItem(item.product.id); } else { updateQty(item.product.id, item.quantity - 1); }
                                    }}
                                >
                                    <Ionicons name={item.quantity <= 1 ? 'trash-outline' : 'remove'} size={16} color={item.quantity <= 1 ? COLORS.error : COLORS.text} />
                                </TouchableOpacity>
                                <Text style={styles.qtyValue}>{item.quantity}</Text>
                                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(item.product.id, item.quantity + 1)}>
                                    <Ionicons name="add" size={16} color={COLORS.text} />
                                </TouchableOpacity>
                                <Text style={styles.itemTotal}>= ₹{(item.price * item.quantity).toLocaleString('en-IN')}</Text>
                            </View>
                        </View>
                    </View>
                )}
                ListFooterComponent={() => (
                    <View style={styles.summary}>
                        <Text style={styles.summaryTitle}>Order Summary</Text>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal ({totalCount()} items)</Text>
                            <Text style={styles.summaryValue}>₹{subtotal.toLocaleString('en-IN')}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Shipping</Text>
                            <Text style={[styles.summaryValue, shipping === 0 && { color: COLORS.success }]}>
                                {shipping === 0 ? 'FREE' : `₹${shipping}`}
                            </Text>
                        </View>
                        {shipping === 0 && (
                            <View style={styles.freeBanner}>
                                <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                                <Text style={styles.freeBannerText}>Yay! You qualify for free shipping</Text>
                            </View>
                        )}
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>₹{total.toLocaleString('en-IN')}</Text>
                        </View>
                    </View>
                )}
            />

            {/* Checkout Button */}
            <View style={styles.checkoutBar}>
                <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
                    <LinearGradient colors={COLORS.gradient} style={styles.checkoutGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Ionicons name="card-outline" size={20} color="#fff" />
                        <Text style={styles.checkoutText}>Proceed to Checkout</Text>
                        <Text style={styles.checkoutTotal}>₹{total.toLocaleString('en-IN')}</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.surface },

    // Empty
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.md },
    emptyIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
    emptyTitle: { fontSize: 22, ...FONTS.bold, color: COLORS.text },
    emptySubtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
    shopBtn: { marginTop: SPACING.md, borderRadius: RADIUS.full, overflow: 'hidden' },
    shopBtnGradient: { paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md },
    shopBtnText: { color: '#fff', fontSize: 16, ...FONTS.bold },

    // List
    listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
    cartCount: { fontSize: 16, ...FONTS.bold, color: COLORS.text },
    clearAll: { fontSize: 13, color: COLORS.error, ...FONTS.medium },

    // Item
    cartItem: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: SPACING.md, gap: SPACING.md, ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.borderLight },
    itemImage: { width: 90, height: 120, borderRadius: RADIUS.lg, resizeMode: 'cover' },
    itemImagePlaceholder: { width: 90, height: 120, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
    itemDetails: { flex: 1, gap: 4 },
    itemShop: { fontSize: 11, color: COLORS.textMuted },
    itemName: { fontSize: 14, ...FONTS.semibold, color: COLORS.text, lineHeight: 20 },
    itemPrice: { fontSize: 16, ...FONTS.bold, color: COLORS.primary },
    qtyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 4 },
    qtyBtn: { width: 30, height: 30, borderRadius: RADIUS.sm, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
    qtyValue: { fontSize: 16, ...FONTS.bold, minWidth: 24, textAlign: 'center' },
    itemTotal: { fontSize: 13, ...FONTS.bold, color: COLORS.text, marginLeft: 4 },

    // Summary
    summary: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md, marginTop: SPACING.md, ...SHADOW.sm },
    summaryTitle: { fontSize: 16, ...FONTS.bold, color: COLORS.text },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryLabel: { fontSize: 14, color: COLORS.textSecondary },
    summaryValue: { fontSize: 14, ...FONTS.semibold, color: COLORS.text },
    freeBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#d1fae5', paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.sm },
    freeBannerText: { fontSize: 12, color: COLORS.success, ...FONTS.medium },
    totalRow: { paddingTop: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
    totalLabel: { fontSize: 16, ...FONTS.bold, color: COLORS.text },
    totalValue: { fontSize: 20, ...FONTS.black, color: COLORS.primary },

    // Checkout
    checkoutBar: { padding: SPACING.lg, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: COLORS.borderLight },
    checkoutBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
    checkoutGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.lg },
    checkoutText: { fontSize: 16, ...FONTS.bold, color: '#fff', flex: 1, textAlign: 'center' },
    checkoutTotal: { fontSize: 14, ...FONTS.bold, color: 'rgba(255,255,255,0.85)' },
});
