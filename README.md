# Lantern & Loam

A cozy-but-competitive incremental game for phones. Grow glowblooms in Wren Ashdown's old
glasshouse in Wickhaven, collect keepsakes that carry the town's small moments, and enter the
Lantern League.

Built with Expo (SDK 58), React Native, TypeScript, Expo Router and Zustand. Runs on iOS, Android
and web.

## Run it

```bash
npm install
npx expo start          # press w for web, or scan the QR code with Expo Go
npm test                # Jest tests for the game logic in src/core
npm run typecheck
```

## Layout

```
app/              Expo Router screens (tabs: Glasshouse, Windowsill, Post, League, Journal)
src/core/         Pure TypeScript game logic. No React Native imports.
src/content/      Typed game data: plants, upgrades, keepsakes, scenes, rivals, balance.ts
src/state/        Zustand store, the 100 ms game loop, saving
src/ui/           Components and procedural SVG art
```

Work in progress: built milestone by milestone.
