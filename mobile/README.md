# SareeMarket Pro — Mobile App 📱

React Native mobile application for **SareeMarket Pro** — built with Expo for both Android and iOS.

## 🗂️ Folder Structure

```
mobile/
├── App.tsx                    # Root entry point
├── app.json                   # Expo configuration
├── babel.config.js            # Babel + Reanimated plugin
├── package.json
├── tsconfig.json
└── src/
    ├── constants/
    │   └── theme.ts           # Colors, fonts, spacing, shadows
    ├── lib/
    │   └── api.ts             # Axios API client (auto-attaches token)
    ├── navigation/
    │   └── index.tsx          # Stack + Tab navigator, custom tab bar, header
    ├── screens/
    │   ├── Home/
    │   │   └── HomeScreen.tsx         # Hero carousel, categories, products, promo
    │   ├── Search/
    │   │   └── SearchScreen.tsx       # Browse + search + sort + infinite scroll
    │   ├── Product/
    │   │   └── ProductDetailScreen.tsx # Images, details, quantity, seller info
    │   ├── Cart/
    │   │   └── CartScreen.tsx         # Cart items, order summary, checkout
    │   ├── Wishlist/
    │   │   └── WishlistScreen.tsx     # Saved products, move to cart
    │   └── Profile/
    │       └── ProfileScreen.tsx      # Login/Register form + profile menu
    └── store/
        └── index.ts           # Zustand stores: Auth, Cart, Wishlist
```

## 🚀 Getting Started

### Prerequisites
- [Node.js 18+](https://nodejs.org)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Expo Go](https://expo.dev/go) app on your phone (for testing)
- For Android emulator: [Android Studio](https://developer.android.com/studio)
- For iOS simulator: Xcode (macOS only)

### Install & Run

```bash
# Navigate to the mobile folder
cd mobile

# Install dependencies (already done)
npm install

# Start the development server
npm start

# Or target a specific platform
npm run android   # Opens Android emulator
npm run ios       # Opens iOS simulator (macOS only)
```

### 📱 Testing on a Physical Device

1. Install **Expo Go** on your phone from the App Store / Google Play
2. Run `npm start` in the `mobile/` directory
3. Scan the QR code with Expo Go (Android) or Camera app (iOS)

> ⚠️ **Important:** Edit `src/lib/api.ts` and change the `BASE_URL`:
> - **Android emulator**: `http://10.0.2.2:5000/api`
> - **iOS simulator**: `http://localhost:5000/api`
> - **Physical device**: `http://<your-computer-IP>:5000/api`

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `expo` | Build framework for cross-platform apps |
| `@react-navigation` | Stack + bottom tab navigation |
| `expo-linear-gradient` | Gradient backgrounds |
| `@expo/vector-icons` (Ionicons) | Icon library |
| `axios` | HTTP API client |
| `zustand` | Lightweight state management |
| `@react-native-async-storage` | Persistent token storage |
| `react-native-toast-message` | Toast notifications |

## 🏗️ Building for Production

### EAS Build (Recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure

# Build for Android (.apk or .aab)
eas build --platform android

# Build for iOS (.ipa)
eas build --platform ios
```

## 🎨 Design System

The app uses a consistent design system defined in `src/constants/theme.ts`:
- **Primary**: Rose-500 (`#f43f5e`) 
- **Secondary**: Violet-600 (`#7c3aed`)
- **Gradient**: Rose → Violet (matches the web app)
- Custom shadows, border radii, and spacing scale

## 🔗 Backend Integration

The app connects to the same backend as the web app:
- **API Base**: `http://localhost:5000/api`
- **Auth**: JWT tokens stored in AsyncStorage
- **Auto-refresh**: Token is attached to every request

## 📋 Features

- ✅ Hero banner with auto-rotating slides
- ✅ Category browsing
- ✅ Product grid with search, sort, infinite scroll
- ✅ Product detail with image gallery, quantity selector
- ✅ Add to cart / wishlist
- ✅ Cart management with order summary
- ✅ JWT-based authentication (login + register)
- ✅ Profile page with user menu
- ✅ Custom tab bar with gradient active indicator
- ✅ Toast notifications
- ✅ Loading & empty states
