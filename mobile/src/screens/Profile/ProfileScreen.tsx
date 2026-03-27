import React, { useState } from 'react';
import {
    View, Text, TouchableOpacity, TextInput, StyleSheet,
    ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW, FONTS } from '../../constants/theme';
import { useAuthStore } from '../../store';
import Toast from 'react-native-toast-message';

export default function ProfileScreen() {
    const navigation = useNavigation<any>();
    const { isAuthenticated, user, login, register, logout, isLoading } = useAuthStore();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);

    const handleAuth = async () => {
        if (!email || !password || (mode === 'register' && !name)) {
            Toast.show({ type: 'error', text1: 'Please fill in all fields' });
            return;
        }
        try {
            if (mode === 'login') {
                await login(email, password);
                Toast.show({ type: 'success', text1: `Welcome back! 👋` });
            } else {
                await register(name, email, password);
                Toast.show({ type: 'success', text1: 'Account created! 🎉' });
            }
        } catch (e: any) {
            Toast.show({ type: 'error', text1: e.message || 'Something went wrong' });
        }
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: () => { logout(); Toast.show({ type: 'info', text1: 'Logged out successfully' }); } },
        ]);
    };

    if (isAuthenticated && user) {
        return (
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <LinearGradient colors={COLORS.gradient} style={styles.profileHeader} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <View style={styles.avatarCircle}>
                        <Text style={styles.avatarText}>{user.name?.charAt(0)?.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userEmail}>{user.email}</Text>
                    <View style={styles.roleBadge}>
                        <Ionicons name="shield-checkmark" size={12} color="#fff" />
                        <Text style={styles.roleText}>{user.role?.toUpperCase()}</Text>
                    </View>
                </LinearGradient>

                {/* Menu Items */}
                <View style={styles.menuSection}>
                    {[
                        { icon: 'bag-outline', label: 'My Orders', screen: null },
                        { icon: 'heart-outline', label: 'Wishlist', screen: 'Wishlist' },
                        { icon: 'location-outline', label: 'Saved Addresses', screen: null },
                        { icon: 'card-outline', label: 'Payment Methods', screen: null },
                        { icon: 'notifications-outline', label: 'Notifications', screen: null },
                        { icon: 'help-circle-outline', label: 'Help & Support', screen: null },
                        { icon: 'star-outline', label: 'Rate the App', screen: null },
                        { icon: 'share-outline', label: 'Share App', screen: null },
                    ].map((item, i) => (
                        <TouchableOpacity
                            key={i}
                            style={styles.menuItem}
                            onPress={() => item.screen ? navigation.navigate(item.screen) : Toast.show({ type: 'info', text1: 'Coming soon!' })}
                        >
                            <View style={styles.menuIconWrap}>
                                <Ionicons name={item.icon as any} size={20} color={COLORS.primary} />
                            </View>
                            <Text style={styles.menuLabel}>{item.label}</Text>
                            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Logout */}
                <View style={styles.logoutSection}>
                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.version}>SareeMarket Pro v1.0.0</Text>
            </ScrollView>
        );
    }

    // ── Auth Form ───────────────────────────────────────────────────────────────
    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.authContainer} keyboardShouldPersistTaps="handled">
            {/* Logo area */}
            <LinearGradient colors={COLORS.gradient} style={styles.authHeader} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <View style={styles.logoCircle}>
                    <Ionicons name="sparkles" size={32} color="#fff" />
                </View>
                <Text style={styles.authBrand}>SareeMarket</Text>
                <Text style={styles.authBrandSub}>PRO</Text>
                <Text style={styles.authTagline}>India's Premier Saree Marketplace</Text>
            </LinearGradient>

            <View style={styles.formCard}>
                {/* Tab Toggle */}
                <View style={styles.authTabs}>
                    {(['login', 'register'] as const).map((m) => (
                        <TouchableOpacity key={m} style={[styles.authTab, mode === m && styles.authTabActive]} onPress={() => setMode(m)}>
                            <Text style={[styles.authTabText, mode === m && styles.authTabTextActive]}>
                                {m === 'login' ? 'Sign In' : 'Sign Up'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.authTitle}>
                    {mode === 'login' ? 'Welcome Back! 👋' : 'Create Account 🎉'}
                </Text>
                <Text style={styles.authSubtitle}>
                    {mode === 'login' ? 'Sign in to your account' : 'Join thousands of saree lovers'}
                </Text>

                {mode === 'register' && (
                    <View style={styles.inputWrap}>
                        <Ionicons name="person-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            placeholderTextColor={COLORS.textMuted}
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                        />
                    </View>
                )}

                <View style={styles.inputWrap}>
                    <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Email Address"
                        placeholderTextColor={COLORS.textMuted}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                </View>

                <View style={styles.inputWrap}>
                    <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Password"
                        placeholderTextColor={COLORS.textMuted}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPw}
                    />
                    <TouchableOpacity onPress={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                        <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.submitBtn} onPress={handleAuth} disabled={isLoading}>
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <LinearGradient colors={COLORS.gradient} style={styles.submitGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                            <Text style={styles.submitText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
                            <Ionicons name="arrow-forward" size={18} color="#fff" />
                        </LinearGradient>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
                    <Text style={styles.switchText}>
                        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                        <Text style={styles.switchLink}>{mode === 'login' ? 'Sign Up' : 'Sign In'}</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.surface },
    authContainer: { flexGrow: 1 },

    // Logged In
    profileHeader: { padding: SPACING.xxl, alignItems: 'center', gap: SPACING.sm, paddingTop: 60 },
    avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
    avatarText: { fontSize: 32, ...FONTS.bold, color: '#fff' },
    userName: { fontSize: 22, ...FONTS.bold, color: '#fff' },
    userEmail: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
    roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.full },
    roleText: { fontSize: 11, color: '#fff', ...FONTS.bold },

    menuSection: { backgroundColor: '#fff', marginHorizontal: SPACING.lg, marginTop: SPACING.lg, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.sm },
    menuItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
    menuIconWrap: { width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: '#ffeef1', alignItems: 'center', justifyContent: 'center' },
    menuLabel: { flex: 1, fontSize: 15, ...FONTS.medium, color: COLORS.text },

    logoutSection: { marginHorizontal: SPACING.lg, marginTop: SPACING.lg },
    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: SPACING.lg, borderWidth: 1, borderColor: '#fecaca' },
    logoutText: { fontSize: 15, ...FONTS.bold, color: COLORS.error },
    version: { textAlign: 'center', fontSize: 12, color: COLORS.textMuted, marginVertical: SPACING.xxl },

    // Auth Form
    authHeader: { padding: SPACING.xxl, alignItems: 'center', paddingTop: 60, paddingBottom: 50 },
    logoCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
    authBrand: { fontSize: 28, ...FONTS.black, color: '#fff' },
    authBrandSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)', ...FONTS.bold, letterSpacing: 4, marginTop: -4 },
    authTagline: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: SPACING.xs },

    formCard: { backgroundColor: '#fff', marginHorizontal: SPACING.lg, marginTop: -30, borderRadius: RADIUS.xxl, padding: SPACING.xxl, gap: SPACING.md, ...SHADOW.lg },
    authTabs: { flexDirection: 'row', backgroundColor: COLORS.gray100, borderRadius: RADIUS.md, padding: 3, marginBottom: SPACING.sm },
    authTab: { flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, alignItems: 'center' },
    authTabActive: { backgroundColor: '#fff', ...SHADOW.sm },
    authTabText: { fontSize: 14, color: COLORS.textMuted, ...FONTS.medium },
    authTabTextActive: { color: COLORS.text, ...FONTS.bold },
    authTitle: { fontSize: 22, ...FONTS.bold, color: COLORS.text },
    authSubtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: -8 },

    inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.gray50, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: SPACING.md, height: 52 },
    inputIcon: { marginRight: SPACING.sm },
    input: { flex: 1, fontSize: 15, color: COLORS.text, ...FONTS.regular },
    eyeBtn: { padding: SPACING.xs },

    submitBtn: { borderRadius: RADIUS.full, overflow: 'hidden', marginTop: SPACING.xs },
    submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.lg },
    submitText: { fontSize: 16, ...FONTS.bold, color: '#fff' },

    switchText: { textAlign: 'center', fontSize: 13, color: COLORS.textMuted },
    switchLink: { color: COLORS.primary, ...FONTS.bold },
});
