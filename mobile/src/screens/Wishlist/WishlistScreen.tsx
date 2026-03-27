import React from 'react';
import {
    View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../../constants/theme';
import { useWishlistStore, useCartStore, useAuthStore } from '../../store';
import Toast from 'react-native-toast-message';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = (SCREEN_W - SPACING.lg * 2 - SPACING.md) / 2;

export default function WishlistScreen() {
    const navigation = useNavigation<any>();
    const { items, removeItem } = useWishlistStore();
    const { addItem } = useCartStore();
    const { isAuthenticated } = useAuthStore();

    const handleMoveToCart = (product: any) => {
        addItem(product);
        removeItem(product.id);
        Toast.show({ type: 'success', text1: 'Moved to cart! 🛍️' });
    };

    if (!isAuthenticated) {
        return (
            <View style={styles.authPrompt}>
                <Ionicons name="lock-closed-outline" size={56} color={COLORS.textMuted} />
                <Text style={styles.authTitle}>Login Required</Text>
                <Text style={styles.authSubtitle}>Please login to view your wishlist</Text>
                <TouchableOpacity style={styles.loginBtn} onPress={() => navigation.navigate('Profile')}>
                    <LinearGradient colors={COLORS.gradient} style={styles.loginBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Text style={styles.loginBtnText}>Login Now</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        );
    }

    if (items.length === 0) {
        return (
            <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                    <Ionicons name="heart-outline" size={64} color={COLORS.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
                <Text style={styles.emptySubtitle}>Save products you love to buy later</Text>
                <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Home')}>
                    <LinearGradient colors={COLORS.gradient} style={styles.shopBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Text style={styles.shopBtnText}>Explore Products</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.headerCount}>{items.length} saved item{items.length !== 1 ? 's' : ''}</Text>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={{ padding: SPACING.lg, paddingTop: 0, gap: SPACING.md }}
                columnWrapperStyle={{ gap: SPACING.md }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const discount = item.compareAtPrice ? Math.round((1 - item.basePrice / item.compareAtPrice) * 100) : 0;
                    return (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => navigation.navigate('ProductDetail', { product: item })}
                            activeOpacity={0.92}
                        >
                            <View style={styles.imageWrapper}>
                                {item.images?.[0]?.url ? (
                                    <Image source={{ uri: item.images[0].url }} style={styles.image} />
                                ) : (
                                    <LinearGradient colors={['#fce7f3', '#f3e8ff']} style={styles.imagePlaceholder}>
                                        <Ionicons name="image-outline" size={28} color={COLORS.gray300} />
                                    </LinearGradient>
                                )}
                                {discount > 0 && (
                                    <View style={styles.discountBadge}>
                                        <Text style={styles.discountText}>{discount}% OFF</Text>
                                    </View>
                                )}
                                <TouchableOpacity style={styles.removeBtn} onPress={() => { removeItem(item.id); Toast.show({ type: 'info', text1: 'Removed from wishlist' }); }}>
                                    <Ionicons name="heart" size={18} color="#fff" />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.cardBody}>
                                <Text style={styles.shopName} numberOfLines={1}>{item.shop?.name}</Text>
                                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                                <Text style={styles.price}>₹{(item.basePrice || 0).toLocaleString('en-IN')}</Text>
                                <TouchableOpacity style={styles.cartBtn} onPress={() => handleMoveToCart(item)}>
                                    <Ionicons name="bag-add-outline" size={13} color="#fff" />
                                    <Text style={styles.cartBtnText}>Move to Cart</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    );
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.surface },
    headerCount: { fontSize: 14, color: COLORS.textMuted, ...FONTS.medium, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },

    // Auth Prompt
    authPrompt: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.md },
    authTitle: { fontSize: 22, ...FONTS.bold, color: COLORS.text },
    authSubtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
    loginBtn: { marginTop: SPACING.md, borderRadius: RADIUS.full, overflow: 'hidden' },
    loginBtnGradient: { paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md },
    loginBtnText: { color: '#fff', fontSize: 16, ...FONTS.bold },

    // Empty
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md, padding: SPACING.xxl },
    emptyIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
    emptyTitle: { fontSize: 22, ...FONTS.bold, color: COLORS.text },
    emptySubtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
    shopBtn: { marginTop: SPACING.md, borderRadius: RADIUS.full, overflow: 'hidden' },
    shopBtnGradient: { paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md },
    shopBtnText: { color: '#fff', fontSize: 16, ...FONTS.bold },

    // Cards
    card: { width: CARD_W, backgroundColor: '#fff', borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.md, borderWidth: 1, borderColor: COLORS.borderLight },
    imageWrapper: { height: CARD_W * 1.35, backgroundColor: COLORS.gray100 },
    image: { width: '100%', height: '100%', resizeMode: 'cover' },
    imagePlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
    discountBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: COLORS.success, paddingHorizontal: 6, paddingVertical: 3, borderRadius: RADIUS.full },
    discountText: { color: '#fff', fontSize: 9, ...FONTS.bold },
    removeBtn: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
    cardBody: { padding: SPACING.sm, gap: 4 },
    shopName: { fontSize: 10, color: COLORS.textMuted },
    name: { fontSize: 12, ...FONTS.semibold, color: COLORS.text, lineHeight: 16 },
    price: { fontSize: 14, ...FONTS.extrabold, color: COLORS.text },
    cartBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: COLORS.secondary, borderRadius: RADIUS.md, paddingVertical: 7, marginTop: 2 },
    cartBtnText: { color: '#fff', fontSize: 11, ...FONTS.bold },
});
