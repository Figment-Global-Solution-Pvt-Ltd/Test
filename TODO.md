# Drawer Navigator Crash Fix - TODO

## Root Cause
`@react-navigation/drawer` v6.7.2 uses `Reanimated.isConfigured?.()` to detect if Reanimated modern API is available. In Reanimated 4, `isConfigured` returns `false` (because it's Reanimated 4, not 3), causing it to incorrectly use `useLegacyImplementation = true` — but Reanimated 4 dropped legacy v1 API support, so it crashes.

Additionally, even after bypassing that check, the modern drawer in v6 uses `useAnimatedGestureHandler` which was **removed** from Reanimated 4.

**Fix:** Upgrade to React Navigation v7 which uses `react-native-drawer-layout` internally (no Reanimated API dependency).

## Steps

### Step 1: Install missing peer dependency
- [x] Install `@react-native-masked-view/masked-view`

### Step 2: Upgrade all React Navigation packages to v7
- [x] `@react-navigation/native@^7.3.14`
- [x] `@react-navigation/drawer@^7.13.5`
- [x] `@react-navigation/native-stack@^7.18.6`
- [x] `@react-navigation/stack@^7.10.17`
- [x] `@react-navigation/bottom-tabs@^7.18.14`
- [x] `@react-navigation/material-top-tabs@^7.6.13`
- [x] `@react-navigation/elements@^2.9.36`

### Step 3: Clean up
- [x] Remove stale patches directory
- [x] Remove `patch-package` and `postinstall-postinstall` from devDeps
- [x] Remove `postinstall` script from package.json

### Step 4: Clear caches and rebuild
- [x] Delete node_modules, package-lock.json
- [x] npm install
- [x] npx expo start -c
- [x] Test drawer navigation

