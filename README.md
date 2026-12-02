# Crystal Palace App

Mobile product catalog app for the **Crystal Palace** glass workshop, built with Expo, React Native, Expo Router, TypeScript, and NativeWind.

## Prerequisites

- **Node.js LTS** (v22 or newer recommended) and `npm`
- **No Android Studio or Xcode required** for day-to-day development
- **Expo Go** installed on a physical Android or iOS phone

## Getting Started (Expo Go)

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Open the app on your phone:
   - Ensure your computer and phone are on the same Wi-Fi network (or press `s` / use `--tunnel` if your network blocks LAN connections).
   - **Android:** Open **Expo Go** and scan the QR code shown in the terminal.
   - **iOS:** Open the system **Camera** app, scan the QR code, and tap the Expo Go prompt.
   - **First-run RTL reload (Expo Go / Android):** On the very first launch on an LTR device, `I18nManager.forceRTL(true)` takes effect only after a full native reload. Close Expo Go completely and reopen the app once (or open the developer shake menu and tap **Reload**) to activate RTL layout direction.

## Project Rules

- **Arabic-only RTL UI:** Every user-visible screen, label, button, placeholder, accessibility label, alert, and navigation header must be in Arabic with forced RTL layout (`I18nManager.allowRTL(true)` and `I18nManager.forceRTL(true)` in `app/_layout.tsx`). Do **not** render English/Latin text anywhere in the UI (including `nameEn`, which remains in the data model for search/internal use only).
- **Single source of strings:** Add or edit all user-visible Arabic copy exclusively in [`src/constants/strings.ts`](src/constants/strings.ts) and render text with [`AppText`](src/components/ui/AppText.tsx) so `writingDirection: 'rtl'` and `textAlign: 'auto'` apply consistently.
- **Logical RTL styles:** Use logical `start`/`end` positioning (`start-*`, `end-*`) and standard `flex-row` (which flips automatically under `I18nManager` RTL) rather than `flex-row-reverse` or physical `left`/`right`.
- **Guard test:** `src/__tests__/arabic-only.test.tsx` verifies that rendered screens, placeholders, accessibility labels, and alerts contain zero `[A-Za-z]` characters.

## UI Polish

- **Theme tokens & persistence:** All light (`#FFFBF2` cream-white / `#FFFFFF` glass / `#101935` navy / `#C9A227` gold) and dark (`#0B1A4A` deep royal blue / `#12276B` surface / `#C8102E` crimson primary / `#DFBC48` gold highlights) tokens live in [`src/constants/theme.ts`](src/constants/theme.ts), managed by `ThemeProvider` and `useTheme()`. User overrides persist in AsyncStorage under `'cp:theme:v1'` and fall back to the system color scheme on first run or invalid stored data.
- **Glass system (`GLASS_USE_BLUR`):** [`GlassView`](src/components/ui/GlassView.tsx) uses `expo-blur`'s `BlurView` on iOS when `GLASS_USE_BLUR` is `true` and falls back to a gradient-bordered translucent surface on Android and inside `FlatList` cells (`disableBlur`). To switch real-time blur off globally, set `GLASS_USE_BLUR = false` in `src/components/ui/GlassView.tsx`.
- **Cairo font:** `Cairo_400Regular`, `Cairo_600SemiBold`, and `Cairo_700Bold` are loaded via `@expo-google-fonts/cairo` in `app/_layout.tsx` while holding the splash screen until ready (with a fallback timeout so font errors never block launch). Use [`AppText`](src/components/ui/AppText.tsx) with `weight="regular" | "semibold" | "bold"` and **never** pair `fontWeight` with custom font families on Android.
- **Press feedback & reduced motion:** All interactive cards, chips, buttons, thumbnails, and toggles use [`PressableScale`](src/components/ui/PressableScale.tsx) (UI-thread Reanimated spring `0.965`, opacity `0.85`, Android `android_ripple`, and optional flash/glow). [`useReducedMotion`](src/lib/hooks/useReducedMotion.ts) disables scale, stagger, heart-pop, and logo shimmer animations when reduced motion is enabled while preserving simple opacity press feedback.

## Available Scripts

| Command                | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `npm start`            | Start the Expo Metro bundler (`expo start`)          |
| `npm run typecheck`    | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run lint`         | Run ESLint via `expo lint`                           |
| `npm run format`       | Format files with Prettier                           |
| `npm run format:check` | Check formatting without modifying files             |
| `npm test`             | Run Jest + React Native Testing Library unit tests   |

## Branch & Pull Request Workflow

1. Create a branch from `main`:

   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/your-topic
   ```

2. Make your changes and run all local checks before committing:

   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   npm test
   ```

3. Push your branch and open a Pull Request against `main`, referencing the issue (e.g. `Closes #2`).
4. GitHub Actions CI automatically runs `npm ci`, `npm run typecheck`, `npm run lint`, and `npm test -- --ci` on every pull request. Wait for all checks to turn green before merging.
