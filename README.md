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
