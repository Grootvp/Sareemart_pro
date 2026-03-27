import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, Image, StyleSheet,
    FlatList, Dimensions, RefreshControl, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../../constants/theme';
import { useCartStore, useWishlistStore, useAuthStore } from '../../store';
import api from '../../lib/api';
import Toast from 'react-native-toast-message';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = (SCREEN_W - SPACING.lg * 2 - SPACING.md) / 2;

const HERO_SLIDES = [
    {
        title: 'Wedding Season\nSpecial',
        subtitle: 'Up to 50% Off Bridal Collection',
        colors: ['#f43f5e', '#9333ea'] as [string, string],
        icon: '💍',
    },
    {
        title: 'Authentic Banarasi\nWeaves',
        subtitle: 'Direct from Varanasi. Shop Now.',
        colors: ['#f97316', '#ef4444'] as [string, string],
        icon: '🧵',
    },
    {
        title: 'Live Shopping\nExperience',
        subtitle: 'Watch, Chat & Shop in Real-Time',
        colors: ['#7c3aed', '#2563eb'] as [string, string],
        icon: '📺',
    },
];

export default function HomeScreen() {
    const navigation = useNavigation<any>();
    const [heroIdx, setHeroIdx] = useState(0);
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const { addItem } = useCartStore();
    const { isInWishlist, addItem: addWish, removeItem: removeWish } = useWishlistStore();
    const { isAuthenticated } = useAuthStore();

    const fetchData = useCallback(async () => {
        try {
            const [prodRes, catRes] = await Promise.allSettled([
                api.get('/products/trending/list'),
                api.get('/categories'),
            ]);

            if (prodRes.status === 'fulfilled') {
                const d = prodRes.value.data;
                setProducts(d.data?.products || d.products || []);
            }
            if (catRes.status === 'fulfilled') {
                const d = catRes.value.data;
                setCategories((d.data?.categories || d.categories || []).slice(0, 8));
            }
        } catch (e) {
            console.warn('Home data fetch failed', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const timer = setInterval(() => setHeroIdx((p) => (p + 1) % HERO_SLIDES.length), 4000);
        return () => clearInterval(timer);
    }, []);

    const handleAddToCart = (product: any) => {
        if (!isAuthenticated) {
            Toast.show({ type: 'error', text1: 'Please login to add to cart' });
            navigation.navigate('Profile');
            return;
        }
        addItem(product, 1);
        Toast.show({ type: 'success', text1: 'Added to cart! 🛍️' });
    };

    const toggleWishlist = (product: any) => {
        if (!isAuthenticated) {
            Toast.show({ type: 'error', text1: 'Please login first' });
            return;
        }
        if (isInWishlist(product.id)) {
            removeWish(product.id);
            Toast.show({ type: 'info', text1: 'Removed from wishlist' });
        } else {
            addWish(product);
            Toast.show({ type: 'success', text1: 'Added to wishlist ❤️' });
        }
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading SareeMarket...</Text>
            </View>
        );
    }

    const slide = HERO_SLIDES[heroIdx];

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} colors={[COLORS.primary]} />}
        >
            {/* ── Hero Banner ── */}
            <LinearGradient colors={slide.colors} style={styles.hero}>
                <Text style={styles.heroEmoji}>{slide.icon}</Text>
                <Text style={styles.heroTitle}>{slide.title}</Text>
                <Text style={styles.heroSubtitle}>{slide.subtitle}</Text>
                <TouchableOpacity style={styles.heroBtn} onPress={() => navigation.navigate('Search')}>
                    <Text style={styles.heroBtnText}>Shop Now</Text>
                    <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
                </TouchableOpacity>

                {/* Dots */}
                <View style={styles.heroDots}>
                    {HERO_SLIDES.map((_, i) => (
                        <TouchableOpacity key={i} onPress={() => setHeroIdx(i)}>
                            <View style={[styles.dot, i === heroIdx && styles.dotActive]} />
                        </TouchableOpacity>
                    ))}
                </View>
            </LinearGradient>

            {/* ── Features Strip ── */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuresStrip} contentContainerStyle={styles.featuresContent}>
                {[
                    { icon: 'shield-checkmark', label: '500+ Verified Shops' },
                    { icon: 'diamond', label: 'Authentic Products' },
                    { icon: 'rocket', label: 'Fast Delivery' },
                    { icon: 'refresh-circle', label: '7-Day Returns' },
                ].map((f, i) => (
                    <View key={i} style={styles.featureItem}>
                        <View style={styles.featureIcon}>
                            <Ionicons name={f.icon as any} size={18} color={COLORS.primary} />
                        </View>
                        <Text style={styles.featureLabel}>{f.label}</Text>
                    </View>
                ))}
            </ScrollView>

            {/* ── Categories ── */}
            {categories.length > 0 && (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Shop by Category</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Search')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: SPACING.md }}>
                        {categories.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={styles.catCard}
                                onPress={() => navigation.navigate('Search', { category: cat.slug })}
                            >
                                {cat.image ? (
                                    <Image source={{ uri: cat.image }} style={styles.catImage} />
                                ) : (
                                    <LinearGradient colors={COLORS.gradient} style={styles.catImagePlaceholder}>
                                        <Text style={styles.catInitial}>{cat.name?.charAt(0)}</Text>
                                    </LinearGradient>
                                )}
                                <View style={styles.catOverlay} />
                                <Text style={styles.catName}>{cat.name}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* ── Trending Products ── */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <View>
                        <View style={styles.badge}>
                            <Ionicons name="trending-up" size={12} color={COLORS.primary} />
                            <Text style={styles.badgeText}>Trending Now</Text>
                        </View>
                        <Text style={styles.sectionTitle}>Our Collections</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('Search')}>
                        <Text style={styles.seeAll}>See All</Text>
                    </TouchableOpacity>
                </View>

                {products.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="bag-outline" size={48} color={COLORS.textMuted} />
                        <Text style={styles.emptyText}>No products available</Text>
                    </View>
                ) : (
                    <View style={styles.productsGrid}>
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onPress={() => navigation.navigate('ProductDetail', { product })}
                                onAddToCart={() => handleAddToCart(product)}
                                onWishlist={() => toggleWishlist(product)}
                                inWishlist={isInWishlist(product.id)}
                            />
                        ))}
                    </View>
                )}
            </View>

            {/* ── Promo Banner ── */}
            <View style={[styles.section, { paddingBottom: SPACING.xl }]}>
                <LinearGradient colors={['#f43f5e', '#7c3aed']} style={styles.promoBanner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    <Text style={styles.promoEmoji}>🎉</Text>
                    <Text style={styles.promoTitle}>Get 30% Off{'\n'}Your First Order!</Text>
                    <Text style={styles.promoSubtitle}>Use code: WELCOME30</Text>
                    <TouchableOpacity style={styles.promoBtn} onPress={() => navigation.navigate('Offers')}>
                        <Text style={styles.promoBtnText}>Claim Offer</Text>
                    </TouchableOpacity>
                </LinearGradient>
            </View>
        </ScrollView>
    );
}

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ product, onPress, onAddToCart, onWishlist, inWishlist }: any) {
    const discount = product.compareAtPrice
        ? Math.round((1 - product.basePrice / product.compareAtPrice) * 100)
        : 0;

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.92}>
            <View style={styles.cardImageWrapper}>
                {product.images?.[0]?.url ? (
                    <Image source={{ uri: product.images[0].url }} style={styles.cardImage} />
                ) : (
                    <LinearGradient colors={['#fce7f3', '#f3e8ff']} style={styles.cardImagePlaceholder}>
                        <Ionicons name="image-outline" size={32} color={COLORS.gray300} />
                    </LinearGradient>
                )}

                {/* Badges */}
                <View style={styles.cardBadges}>
                    {product.isTrending && (
                        <View style={styles.trendingBadge}>
                            <Ionicons name="trending-up" size={10} color="#fff" />
                            <Text style={styles.trendingText}>Hot</Text>
                        </View>
                    )}
                    {discount > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>{discount}% OFF</Text>
                        </View>
                    )}
                </View>

                {/* Wishlist */}
                <TouchableOpacity style={styles.wishBtn} onPress={onWishlist}>
                    <Ionicons name={inWishlist ? 'heart' : 'heart-outline'} size={18} color={inWishlist ? '#fff' : COLORS.gray500} />
                </TouchableOpacity>
            </View>

            <View style={styles.cardBody}>
                <Text style={styles.shopName} numberOfLines={1}>{product.shop?.name}</Text>
                <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>

                {/* Stars */}
                <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((s) => (
                        <Ionicons
                            key={s}
                            name={s <= Math.round(product.ratings?.average || 4.5) ? 'star' : 'star-outline'}
                            size={10}
                            color={COLORS.star}
                        />
                    ))}
                    <Text style={styles.ratingCount}>({product.ratings?.count || 0})</Text>
                </View>

                {/* Price */}
                <View style={styles.priceRow}>
                    <Text style={styles.price}>₹{(product.basePrice || 0).toLocaleString('en-IN')}</Text>
                    {product.compareAtPrice && (
                        <Text style={styles.comparePrice}>₹{(product.compareAtPrice).toLocaleString('en-IN')}</Text>
                    )}
                </View>

                {/* Add to Cart */}
                <TouchableOpacity style={styles.addToCartBtn} onPress={onAddToCart}>
                    <Ionicons name="bag-add-outline" size={14} color="#fff" />
                    <Text style={styles.addToCartText}>Add to Cart</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.surface },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
    loadingText: { color: COLORS.textSecondary, fontSize: 14, ...FONTS.medium },

    // Hero
    hero: { margin: SPACING.lg, borderRadius: RADIUS.xxl, padding: SPACING.xxl, minHeight: 200, ...SHADOW.primary },
    heroEmoji: { fontSize: 40, marginBottom: SPACING.sm },
    heroTitle: { fontSize: 26, ...FONTS.black, color: '#fff', lineHeight: 34 },
    heroSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: SPACING.xs, ...FONTS.medium },
    heroBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: SPACING.xl, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, marginTop: SPACING.lg },
    heroBtnText: { color: COLORS.primary, ...FONTS.bold, fontSize: 14 },
    heroDots: { flexDirection: 'row', gap: 6, marginTop: SPACING.lg },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
    dotActive: { width: 20, backgroundColor: '#fff' },

    // Features
    featuresStrip: { marginHorizontal: SPACING.lg, marginBottom: SPACING.lg },
    featuresContent: { gap: SPACING.md, paddingRight: SPACING.lg },
    featureItem: { alignItems: 'center', gap: 6, minWidth: 90 },
    featureIcon: { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...SHADOW.sm },
    featureLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', ...FONTS.medium },

    // Section
    section: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.xxl },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: SPACING.md },
    sectionTitle: { fontSize: 20, ...FONTS.extrabold, color: COLORS.text, marginTop: 4 },
    seeAll: { fontSize: 13, color: COLORS.primary, ...FONTS.semibold },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ffeef1', paddingHorizontal: SPACING.sm, paddingVertical: 4, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
    badgeText: { fontSize: 11, color: COLORS.primary, ...FONTS.bold },

    // Categories
    catCard: { width: 100, height: 130, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.sm },
    catImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    catImagePlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
    catInitial: { fontSize: 28, color: '#fff', ...FONTS.black },
    catOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
    catName: { position: 'absolute', bottom: 8, left: 8, right: 8, color: '#fff', fontSize: 11, ...FONTS.bold },

    // Products
    productsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
    card: { width: CARD_W, backgroundColor: '#fff', borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.md, borderWidth: 1, borderColor: COLORS.borderLight },
    cardImageWrapper: { height: CARD_W * 1.35, backgroundColor: COLORS.gray100 },
    cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    cardImagePlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
    cardBadges: { position: 'absolute', top: 8, left: 8, gap: 4 },
    trendingBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: COLORS.primary, paddingHorizontal: 6, paddingVertical: 3, borderRadius: RADIUS.full },
    trendingText: { color: '#fff', fontSize: 9, ...FONTS.bold },
    discountBadge: { backgroundColor: COLORS.success, paddingHorizontal: 6, paddingVertical: 3, borderRadius: RADIUS.full },
    discountText: { color: '#fff', fontSize: 9, ...FONTS.bold },
    wishBtn: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
    cardBody: { padding: SPACING.sm, gap: 4 },
    shopName: { fontSize: 10, color: COLORS.textMuted, ...FONTS.medium },
    productName: { fontSize: 13, ...FONTS.semibold, color: COLORS.text, lineHeight: 18 },
    starsRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    ratingCount: { fontSize: 10, color: COLORS.textMuted, marginLeft: 2 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
    price: { fontSize: 15, ...FONTS.extrabold, color: COLORS.text },
    comparePrice: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'line-through' },
    addToCartBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 8, marginTop: 4 },
    addToCartText: { color: '#fff', fontSize: 12, ...FONTS.bold },

    // Promo
    promoBanner: { borderRadius: RADIUS.xxl, padding: SPACING.xxl, ...SHADOW.primary },
    promoEmoji: { fontSize: 36, marginBottom: SPACING.sm },
    promoTitle: { fontSize: 24, ...FONTS.black, color: '#fff', lineHeight: 30 },
    promoSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: SPACING.xs, ...FONTS.medium },
    promoBtn: { backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: SPACING.xl, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, marginTop: SPACING.md },
    promoBtnText: { color: COLORS.primary, ...FONTS.bold, fontSize: 14 },

    // Empty
    emptyState: { alignItems: 'center', paddingVertical: SPACING.huge, gap: SPACING.md },
    emptyText: { color: COLORS.textMuted, fontSize: 14, ...FONTS.medium },
});
