import React, { useState } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, Image, StyleSheet,
    Dimensions, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../../constants/theme';
import { useCartStore, useWishlistStore, useAuthStore } from '../../store';
import Toast from 'react-native-toast-message';

const { width: SCREEN_W } = Dimensions.get('window');

export default function ProductDetailScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { product } = route.params || {};

    const [selectedImage, setSelectedImage] = useState(0);
    const [qty, setQty] = useState(1);
    const [tab, setTab] = useState<'details' | 'seller'>('details');

    const { addItem } = useCartStore();
    const { isInWishlist, addItem: addWish, removeItem: removeWish } = useWishlistStore();
    const { isAuthenticated } = useAuthStore();

    if (!product) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>Product not found</Text>
            </View>
        );
    }

    const images = product.images || [];
    const inWishlist = isInWishlist(product.id);
    const discount = product.compareAtPrice
        ? Math.round((1 - product.basePrice / product.compareAtPrice) * 100)
        : 0;
    const rating = product.ratings?.average || product.rating?.average || 4.5;
    const reviewCount = product.ratings?.count || product.rating?.count || 0;

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            Toast.show({ type: 'error', text1: 'Please login to add to cart' });
            navigation.navigate('Profile');
            return;
        }
        addItem(product, qty);
        Toast.show({ type: 'success', text1: `${qty} item(s) added to cart! 🛍️` });
    };

    const handleBuyNow = () => {
        if (!isAuthenticated) {
            Toast.show({ type: 'error', text1: 'Please login to checkout' });
            navigation.navigate('Profile');
            return;
        }
        addItem(product, qty);
        navigation.navigate('Cart');
    };

    const toggleWishlist = () => {
        if (!isAuthenticated) { Toast.show({ type: 'error', text1: 'Please login first' }); return; }
        if (inWishlist) { removeWish(product.id); Toast.show({ type: 'info', text1: 'Removed from wishlist' }); }
        else { addWish(product); Toast.show({ type: 'success', text1: 'Added to wishlist ❤️' }); }
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Images */}
                <View style={styles.imageSection}>
                    {images.length > 0 ? (
                        <Image source={{ uri: images[selectedImage]?.url }} style={styles.mainImage} />
                    ) : (
                        <LinearGradient colors={['#fce7f3', '#f3e8ff']} style={styles.mainImage}>
                            <Ionicons name="image-outline" size={64} color={COLORS.gray300} />
                        </LinearGradient>
                    )}

                    {/* Discount badge */}
                    {discount > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>{discount}% OFF</Text>
                        </View>
                    )}

                    {/* Wishlist btn */}
                    <TouchableOpacity style={[styles.wishBtn, inWishlist && styles.wishBtnActive]} onPress={toggleWishlist}>
                        <Ionicons name={inWishlist ? 'heart' : 'heart-outline'} size={22} color={inWishlist ? '#fff' : COLORS.gray500} />
                    </TouchableOpacity>

                    {/* Thumbnails */}
                    {images.length > 1 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbnails} contentContainerStyle={{ gap: SPACING.sm, paddingHorizontal: SPACING.lg }}>
                            {images.map((img: any, i: number) => (
                                <TouchableOpacity key={i} onPress={() => setSelectedImage(i)}>
                                    <Image
                                        source={{ uri: img.url }}
                                        style={[styles.thumb, i === selectedImage && styles.thumbActive]}
                                    />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* Product Info */}
                <View style={styles.infoSection}>
                    {/* Shop */}
                    <View style={styles.shopRow}>
                        <View style={styles.shopAvatar}>
                            <Text style={styles.shopAvatarText}>{product.shop?.name?.charAt(0)}</Text>
                        </View>
                        <Text style={styles.shopName}>{product.shop?.name}</Text>
                        <View style={styles.verifiedBadge}>
                            <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                            <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                    </View>

                    <Text style={styles.productName}>{product.name}</Text>

                    {/* Rating */}
                    <View style={styles.ratingRow}>
                        {[1, 2, 3, 4, 5].map((s) => (
                            <Ionicons key={s} name={s <= Math.round(rating) ? 'star' : 'star-outline'} size={16} color={COLORS.star} />
                        ))}
                        <Text style={styles.ratingValue}>{Number(rating).toFixed(1)}</Text>
                        <Text style={styles.reviewCount}>({reviewCount} reviews)</Text>
                    </View>

                    {/* Price */}
                    <View style={styles.priceRow}>
                        <Text style={styles.price}>₹{(product.basePrice || 0).toLocaleString('en-IN')}</Text>
                        {product.compareAtPrice && (
                            <Text style={styles.comparePrice}>₹{(product.compareAtPrice).toLocaleString('en-IN')}</Text>
                        )}
                        {discount > 0 && <Text style={styles.savings}>You save ₹{(product.compareAtPrice - product.basePrice).toLocaleString('en-IN')}</Text>}
                    </View>

                    {/* Quantity */}
                    <View style={styles.qtySection}>
                        <Text style={styles.qtyLabel}>Quantity</Text>
                        <View style={styles.qtyRow}>
                            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
                                <Ionicons name="remove" size={20} color={COLORS.text} />
                            </TouchableOpacity>
                            <Text style={styles.qtyValue}>{qty}</Text>
                            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty((q) => q + 1)}>
                                <Ionicons name="add" size={20} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        {(['details', 'seller'] as const).map((t) => (
                            <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
                                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                                    {t === 'details' ? 'Product Details' : 'Seller Info'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {tab === 'details' ? (
                        <View style={styles.tabContent}>
                            {product.description ? (
                                <Text style={styles.description}>{product.description}</Text>
                            ) : (
                                <Text style={styles.description}>No description available for this product.</Text>
                            )}
                            {product.fabric && <DetailRow label="Fabric" value={product.fabric} />}
                            {product.color && <DetailRow label="Color" value={product.color} />}
                            {product.occasion && <DetailRow label="Occasion" value={product.occasion} />}
                            {product.weight && <DetailRow label="Weight" value={`${product.weight}g`} />}
                        </View>
                    ) : (
                        <View style={styles.tabContent}>
                            <View style={styles.sellerCard}>
                                <View style={styles.sellerHeader}>
                                    <View style={styles.sellerAvatar}>
                                        <Text style={styles.sellerAvatarText}>{product.shop?.name?.charAt(0)}</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.sellerName}>{product.shop?.name}</Text>
                                        <Text style={styles.sellerLocation}>{product.shop?.city}, {product.shop?.state}</Text>
                                    </View>
                                </View>
                                <View style={styles.sellerStats}>
                                    <View style={styles.sellerStat}>
                                        <Ionicons name="star" size={16} color={COLORS.star} />
                                        <Text style={styles.sellerStatValue}>{product.shop?.rating?.average || '4.5'}</Text>
                                        <Text style={styles.sellerStatLabel}>Rating</Text>
                                    </View>
                                    <View style={styles.sellerStat}>
                                        <Ionicons name="bag-outline" size={16} color={COLORS.primary} />
                                        <Text style={styles.sellerStatValue}>{product.shop?.totalProducts || 0}</Text>
                                        <Text style={styles.sellerStatLabel}>Products</Text>
                                    </View>
                                    <View style={styles.sellerStat}>
                                        <Ionicons name="people-outline" size={16} color={COLORS.secondary} />
                                        <Text style={styles.sellerStatValue}>{product.shop?.followers || 0}</Text>
                                        <Text style={styles.sellerStatLabel}>Followers</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Bottom CTA */}
            <View style={styles.ctaBar}>
                <TouchableOpacity style={styles.cartCta} onPress={handleAddToCart}>
                    <Ionicons name="bag-add-outline" size={20} color={COLORS.primary} />
                    <Text style={styles.cartCtaText}>Add to Cart</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.buyNowCta} onPress={handleBuyNow}>
                    <LinearGradient colors={COLORS.gradient} style={styles.buyNowGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Text style={styles.buyNowText}>Buy Now</Text>
                        <Ionicons name="arrow-forward" size={18} color="#fff" />
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    errorText: { fontSize: 16, color: COLORS.textMuted },

    // Image
    imageSection: { backgroundColor: COLORS.gray50 },
    mainImage: { width: SCREEN_W, height: SCREEN_W * 1.1, resizeMode: 'cover', alignItems: 'center', justifyContent: 'center' },
    discountBadge: { position: 'absolute', top: 16, left: 16, backgroundColor: COLORS.success, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: RADIUS.sm },
    discountText: { color: '#fff', fontSize: 12, ...FONTS.bold },
    wishBtn: { position: 'absolute', top: 16, right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...SHADOW.md },
    wishBtnActive: { backgroundColor: COLORS.primary },
    thumbnails: { paddingVertical: SPACING.md },
    thumb: { width: 60, height: 80, borderRadius: RADIUS.md, resizeMode: 'cover', borderWidth: 2, borderColor: 'transparent' },
    thumbActive: { borderColor: COLORS.primary },

    // Info
    infoSection: { padding: SPACING.lg, gap: SPACING.md },
    shopRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
    shopAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
    shopAvatarText: { color: '#fff', fontSize: 14, ...FONTS.bold },
    shopName: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.medium, flex: 1 },
    verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    verifiedText: { fontSize: 11, color: COLORS.success, ...FONTS.semibold },

    productName: { fontSize: 20, ...FONTS.bold, color: COLORS.text, lineHeight: 28 },

    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingValue: { fontSize: 14, ...FONTS.bold, color: COLORS.text, marginLeft: 4 },
    reviewCount: { fontSize: 12, color: COLORS.textMuted },

    priceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
    price: { fontSize: 26, ...FONTS.black, color: COLORS.text },
    comparePrice: { fontSize: 16, color: COLORS.textMuted, textDecorationLine: 'line-through' },
    savings: { fontSize: 12, color: COLORS.success, ...FONTS.bold },

    qtySection: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
    qtyLabel: { fontSize: 14, ...FONTS.semibold, color: COLORS.text },
    qtyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, backgroundColor: COLORS.gray50, borderRadius: RADIUS.lg, padding: SPACING.xs },
    qtyBtn: { width: 36, height: 36, borderRadius: RADIUS.md, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...SHADOW.sm },
    qtyValue: { fontSize: 18, ...FONTS.bold, color: COLORS.text, minWidth: 30, textAlign: 'center' },

    tabs: { flexDirection: 'row', borderRadius: RADIUS.md, backgroundColor: COLORS.gray100, padding: 3 },
    tab: { flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, alignItems: 'center' },
    tabActive: { backgroundColor: '#fff', ...SHADOW.sm },
    tabText: { fontSize: 13, color: COLORS.textMuted, ...FONTS.medium },
    tabTextActive: { color: COLORS.text, ...FONTS.bold },
    tabContent: { gap: SPACING.md },

    description: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
    detailLabel: { fontSize: 13, color: COLORS.textMuted },
    detailValue: { fontSize: 13, ...FONTS.semibold, color: COLORS.text },

    sellerCard: { backgroundColor: COLORS.gray50, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md },
    sellerHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
    sellerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
    sellerAvatarText: { color: '#fff', fontSize: 20, ...FONTS.bold },
    sellerName: { fontSize: 16, ...FONTS.bold, color: COLORS.text },
    sellerLocation: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
    sellerStats: { flexDirection: 'row', justifyContent: 'space-around' },
    sellerStat: { alignItems: 'center', gap: 4 },
    sellerStatValue: { fontSize: 16, ...FONTS.bold, color: COLORS.text },
    sellerStatLabel: { fontSize: 11, color: COLORS.textMuted },

    // CTA Bar
    ctaBar: { flexDirection: 'row', padding: SPACING.lg, gap: SPACING.md, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: COLORS.borderLight, ...SHADOW.lg },
    cartCta: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, borderWidth: 2, borderColor: COLORS.primary, borderRadius: RADIUS.xl, paddingVertical: SPACING.md },
    cartCtaText: { fontSize: 15, ...FONTS.bold, color: COLORS.primary },
    buyNowCta: { flex: 1.5, borderRadius: RADIUS.xl, overflow: 'hidden' },
    buyNowGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.md },
    buyNowText: { fontSize: 15, ...FONTS.bold, color: '#fff' },
});
