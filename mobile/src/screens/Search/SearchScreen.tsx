import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, FlatList, TouchableOpacity, Image, StyleSheet,
    TextInput, ActivityIndicator, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../../constants/theme';
import { useCartStore, useWishlistStore, useAuthStore } from '../../store';
import api from '../../lib/api';
import Toast from 'react-native-toast-message';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = (SCREEN_W - SPACING.lg * 2 - SPACING.md) / 2;

const SORT_OPTIONS = [
    { label: 'Newest', value: 'newest' },
    { label: 'Price ↑', value: 'price_asc' },
    { label: 'Price ↓', value: 'price_desc' },
    { label: 'Rating', value: 'rating' },
];

export default function SearchScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();

    const [query, setQuery] = useState(route.params?.query || '');
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [sort, setSort] = useState('newest');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [total, setTotal] = useState(0);

    const { addItem } = useCartStore();
    const { isInWishlist, addItem: addWish, removeItem: removeWish } = useWishlistStore();
    const { isAuthenticated } = useAuthStore();

    const fetchProducts = useCallback(async (reset = false) => {
        setLoading(true);
        try {
            const currentPage = reset ? 1 : page;
            const params: any = { page: currentPage, limit: 12, sort };
            if (query) params.search = query;
            if (route.params?.category) params.category = route.params.category;

            const res = await api.get('/products', { params });
            const data = res.data.data || res.data;
            const newProducts = data.products || [];
            const totalCount = data.total || data.pagination?.total || newProducts.length;

            setTotal(totalCount);
            setProducts(reset ? newProducts : (prev) => [...prev, ...newProducts]);
            setHasMore(newProducts.length === 12);
            if (!reset) setPage((p) => p + 1);
        } catch (e) {
            console.warn('Search failed', e);
        } finally {
            setLoading(false);
        }
    }, [query, sort, page, route.params?.category]);

    useEffect(() => {
        setPage(1);
        fetchProducts(true);
    }, [query, sort]);

    const handleAddToCart = (product: any) => {
        if (!isAuthenticated) { Toast.show({ type: 'error', text1: 'Please login first' }); return; }
        addItem(product);
        Toast.show({ type: 'success', text1: 'Added to cart! 🛍️' });
    };

    const toggleWishlist = (product: any) => {
        if (!isAuthenticated) { Toast.show({ type: 'error', text1: 'Please login first' }); return; }
        if (isInWishlist(product.id)) { removeWish(product.id); } else { addWish(product); }
    };

    const renderProduct = ({ item, index }: any) => {
        const discount = item.compareAtPrice ? Math.round((1 - item.basePrice / item.compareAtPrice) * 100) : 0;
        const inWishlist = isInWishlist(item.id);
        const isLeft = index % 2 === 0;

        return (
            <TouchableOpacity
                style={[styles.card, isLeft ? { marginRight: SPACING.md / 2 } : { marginLeft: SPACING.md / 2 }]}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
                activeOpacity={0.92}
            >
                <View style={styles.imageWrapper}>
                    {item.images?.[0]?.url ? (
                        <Image source={{ uri: item.images[0].url }} style={styles.image} />
                    ) : (
                        <LinearGradient colors={['#fce7f3', '#f3e8ff']} style={styles.imagePlaceholder}>
                            <Ionicons name="image-outline" size={32} color={COLORS.gray300} />
                        </LinearGradient>
                    )}

                    <View style={styles.badges}>
                        {discount > 0 && (
                            <View style={styles.discountBadge}>
                                <Text style={styles.discountText}>{discount}%{'\n'}OFF</Text>
                            </View>
                        )}
                    </View>

                    <TouchableOpacity
                        style={[styles.wishBtn, inWishlist && styles.wishBtnActive]}
                        onPress={() => toggleWishlist(item)}
                    >
                        <Ionicons name={inWishlist ? 'heart' : 'heart-outline'} size={16} color={inWishlist ? '#fff' : COLORS.gray500} />
                    </TouchableOpacity>
                </View>

                <View style={styles.cardBody}>
                    <Text style={styles.shopName} numberOfLines={1}>{item.shop?.name}</Text>
                    <Text style={styles.name} numberOfLines={2}>{item.name}</Text>

                    <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map((s) => (
                            <Ionicons key={s} name={(s <= Math.round(item.ratings?.average || 4) ? 'star' : 'star-outline') as any} size={10} color={COLORS.star} />
                        ))}
                    </View>

                    <Text style={styles.price}>₹{(item.basePrice || 0).toLocaleString('en-IN')}</Text>

                    <TouchableOpacity style={styles.cartBtn} onPress={() => handleAddToCart(item)}>
                        <Ionicons name="bag-add-outline" size={13} color="#fff" />
                        <Text style={styles.cartBtnText}>Add to Cart</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchBar}>
                <Ionicons name="search" size={18} color={COLORS.textMuted} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search sarees, shops..."
                    placeholderTextColor={COLORS.textMuted}
                    value={query}
                    onChangeText={setQuery}
                    returnKeyType="search"
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Sort Pills */}
            <View style={styles.sortRow}>
                {SORT_OPTIONS.map((opt) => (
                    <TouchableOpacity
                        key={opt.value}
                        onPress={() => setSort(opt.value)}
                        style={[styles.sortPill, sort === opt.value && styles.sortPillActive]}
                    >
                        <Text style={[styles.sortText, sort === opt.value && styles.sortTextActive]}>
                            {opt.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Results Count */}
            {total > 0 && !loading && (
                <Text style={styles.resultsCount}>{total} products found</Text>
            )}

            {/* List */}
            <FlatList
                data={products}
                renderItem={renderProduct}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={{ paddingHorizontal: SPACING.lg }}
                onEndReached={() => { if (hasMore && !loading) fetchProducts(); }}
                onEndReachedThreshold={0.4}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => (
                    <View style={styles.emptyState}>
                        {loading ? (
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        ) : (
                            <>
                                <Ionicons name="search-outline" size={56} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No products found</Text>
                                <Text style={styles.emptySubtitle}>Try different keywords or filters</Text>
                            </>
                        )}
                    </View>
                )}
                ListFooterComponent={() =>
                    loading && products.length > 0 ? (
                        <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 20 }} />
                    ) : null
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.surface },

    searchBar: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
        backgroundColor: '#fff', marginHorizontal: SPACING.lg, marginVertical: SPACING.md,
        paddingHorizontal: SPACING.md, height: 46, borderRadius: RADIUS.full,
        borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
    },
    searchInput: { flex: 1, fontSize: 14, color: COLORS.text, ...FONTS.regular },

    sortRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
    sortPill: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#fff' },
    sortPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    sortText: { fontSize: 12, color: COLORS.textSecondary, ...FONTS.medium },
    sortTextActive: { color: '#fff', ...FONTS.bold },

    resultsCount: { fontSize: 12, color: COLORS.textMuted, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm, ...FONTS.medium },

    listContent: { paddingBottom: SPACING.xxl, paddingTop: SPACING.sm },

    card: {
        flex: 1, backgroundColor: '#fff', borderRadius: RADIUS.xl, marginBottom: SPACING.md,
        overflow: 'hidden', ...SHADOW.md, borderWidth: 1, borderColor: COLORS.borderLight,
    },
    imageWrapper: { height: CARD_W * 1.35, backgroundColor: COLORS.gray100 },
    image: { width: '100%', height: '100%', resizeMode: 'cover' },
    imagePlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
    badges: { position: 'absolute', top: 8, left: 8 },
    discountBadge: { backgroundColor: COLORS.success, paddingHorizontal: 6, paddingVertical: 4, borderRadius: RADIUS.sm },
    discountText: { color: '#fff', fontSize: 9, ...FONTS.bold, textAlign: 'center' },
    wishBtn: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
    wishBtnActive: { backgroundColor: COLORS.primary },

    cardBody: { padding: SPACING.sm, gap: 3 },
    shopName: { fontSize: 10, color: COLORS.textMuted },
    name: { fontSize: 12, ...FONTS.semibold, color: COLORS.text, lineHeight: 16 },
    starsRow: { flexDirection: 'row', gap: 1 },
    price: { fontSize: 15, ...FONTS.extrabold, color: COLORS.text },
    cartBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 7, marginTop: 2 },
    cartBtnText: { color: '#fff', fontSize: 11, ...FONTS.bold },

    emptyState: { alignItems: 'center', paddingVertical: 80, gap: SPACING.md },
    emptyTitle: { fontSize: 18, ...FONTS.bold, color: COLORS.text },
    emptySubtitle: { fontSize: 13, color: COLORS.textMuted },
});
