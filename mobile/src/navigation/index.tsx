import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';

// Screens
import HomeScreen from '../screens/Home/HomeScreen';
import SearchScreen from '../screens/Search/SearchScreen';
import ProductDetailScreen from '../screens/Product/ProductDetailScreen';
import CartScreen from '../screens/Cart/CartScreen';
import WishlistScreen from '../screens/Wishlist/WishlistScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';

// Stores
import { useCartStore, useWishlistStore, useAuthStore } from '../store';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../constants/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ── Custom Tab Bar ─────────────────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }: any) {
    const cartCount = useCartStore((s) => s.totalCount());
    const wishlistCount = useWishlistStore((s) => s.items.length);

    const TABS = [
        { name: 'Home', icon: 'home-outline' as const, activeIcon: 'home' as const },
        { name: 'Search', icon: 'search-outline' as const, activeIcon: 'search' as const },
        { name: 'Cart', icon: 'bag-outline' as const, activeIcon: 'bag' as const },
        { name: 'Wishlist', icon: 'heart-outline' as const, activeIcon: 'heart' as const },
        { name: 'Profile', icon: 'person-outline' as const, activeIcon: 'person' as const },
    ];

    return (
        <View style={tabStyles.container}>
            {state.routes.map((route: any, index: number) => {
                const isFocused = state.index === index;
                const tab = TABS[index];
                const badge = tab.name === 'Cart' ? cartCount : tab.name === 'Wishlist' ? wishlistCount : 0;

                const onPress = () => {
                    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
                };

                return (
                    <TouchableOpacity key={route.key} style={tabStyles.tab} onPress={onPress} activeOpacity={0.7}>
                        {isFocused ? (
                            <LinearGradient colors={COLORS.gradient} style={tabStyles.activeIconWrap}>
                                <Ionicons name={tab.activeIcon} size={22} color="#fff" />
                            </LinearGradient>
                        ) : (
                            <View style={tabStyles.iconWrap}>
                                <Ionicons name={tab.icon} size={22} color={COLORS.textMuted} />
                            </View>
                        )}
                        {badge > 0 && (
                            <View style={tabStyles.badge}>
                                <Text style={tabStyles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
                            </View>
                        )}
                        <Text style={[tabStyles.label, isFocused && tabStyles.labelActive]}>
                            {tab.name}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

// ── Bottom Tabs ────────────────────────────────────────────────────────────────
function BottomTabs() {
    return (
        <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Search" component={SearchScreen} />
            <Tab.Screen name="Cart" component={CartScreen} />
            <Tab.Screen name="Wishlist" component={WishlistScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
}

// ── Custom Header ──────────────────────────────────────────────────────────────
function AppHeader({ title, showBack, navigation }: { title: string; showBack: boolean; navigation: any }) {
    const cartCount = useCartStore((s) => s.totalCount());

    return (
        <View style={headerStyles.container}>
            <View style={headerStyles.left}>
                {showBack && (
                    <TouchableOpacity onPress={() => navigation.goBack()} style={headerStyles.backBtn}>
                        <Ionicons name={'arrow-back' as any} size={22} color={COLORS.text} />
                    </TouchableOpacity>
                )}
                {!showBack && (
                    <View style={headerStyles.brand}>
                        <LinearGradient colors={COLORS.gradient} style={headerStyles.brandIcon}>
                            <Ionicons name={'sparkles' as any} size={16} color="#fff" />
                        </LinearGradient>
                        <View>
                            <Text style={headerStyles.brandName}>SareeMarket</Text>
                            <Text style={headerStyles.brandSub}>PRO</Text>
                        </View>
                    </View>
                )}
                {showBack && <Text style={headerStyles.title}>{title}</Text>}
            </View>

            <View style={headerStyles.right}>
                <TouchableOpacity onPress={() => navigation.navigate('Search')} style={headerStyles.iconBtn}>
                    <Ionicons name={'search-outline' as any} size={22} color={COLORS.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={headerStyles.iconBtn}>
                    <Ionicons name={'bag-outline' as any} size={22} color={COLORS.text} />
                    {cartCount > 0 && (
                        <View style={headerStyles.cartBadge}>
                            <Text style={headerStyles.cartBadgeText}>{cartCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

// ── Root Navigator ─────────────────────────────────────────────────────────────
export default function Navigation() {
    const { loadFromStorage } = useAuthStore();

    useEffect(() => {
        loadFromStorage();
    }, []);

    return (
        <NavigationContainer>
            <StatusBar style="auto" />
            <Stack.Navigator
                screenOptions={({ navigation, route }) => ({
                    header: () => (
                        <AppHeader
                            title={route.name.replace(/([A-Z])/g, ' $1').trim()}
                            showBack={navigation.canGoBack()}
                            navigation={navigation}
                        />
                    ),
                })}
            >
                <Stack.Screen name="Main" component={BottomTabs} options={{ headerShown: false }} />
                <Stack.Screen
                    name="ProductDetail"
                    component={ProductDetailScreen}
                    options={({ navigation }) => ({
                        header: () => <AppHeader title="Product Detail" showBack navigation={navigation} />,
                    })}
                />
            </Stack.Navigator>
            <Toast />
        </NavigationContainer>
    );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const tabStyles = StyleSheet.create({
    container: {
        flexDirection: 'row', backgroundColor: '#fff', paddingBottom: 24, paddingTop: SPACING.sm,
        borderTopWidth: 1, borderTopColor: COLORS.borderLight, ...SHADOW.lg,
    },
    tab: { flex: 1, alignItems: 'center', gap: 3, position: 'relative' },
    iconWrap: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    activeIconWrap: { width: 40, height: 40, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
    badge: { position: 'absolute', top: 0, right: 8, backgroundColor: COLORS.primary, borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
    badgeText: { color: '#fff', fontSize: 9, ...FONTS.bold, paddingHorizontal: 2 },
    label: { fontSize: 10, color: COLORS.textMuted, ...FONTS.medium },
    labelActive: { color: COLORS.primary, ...FONTS.bold },
});

const headerStyles = StyleSheet.create({
    container: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg, paddingTop: 50, paddingBottom: SPACING.md,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
    },
    left: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
    brand: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
    brandIcon: { width: 36, height: 36, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
    brandName: { fontSize: 18, ...FONTS.extrabold, color: COLORS.text },
    brandSub: { fontSize: 9, color: COLORS.textMuted, ...FONTS.bold, letterSpacing: 3, marginTop: -2 },
    backBtn: { width: 36, height: 36, borderRadius: RADIUS.md, backgroundColor: COLORS.gray50, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 17, ...FONTS.bold, color: COLORS.text },
    right: { flexDirection: 'row', gap: SPACING.xs },
    iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', position: 'relative' },
    cartBadge: { position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
    cartBadgeText: { color: '#fff', fontSize: 9, ...FONTS.bold },
});
