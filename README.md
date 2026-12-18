# Endless Runner — Isekai Chronicles ⚔️

A 2D Japanese isekai pixel-art endless runner built with **Phaser 4**, **TypeScript**, and **Vite**. Choose from 3 playable heroes, battle across 4 crossfading fantasy realms, unleash combat skills and collect 7 mid-game drops — with 100% original AI-generated art & music, custom Web Audio retro SFX, English/Chinese localization, and a global Firebase leaderboard.

![Phaser 4](https://img.shields.io/badge/Phaser-4-8b5cf6?logo=phaser)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-purple?logo=vite)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-orange?logo=firebase)
![Version](https://img.shields.io/github/package-json/v/Jacksonkao97/endless-runner-phaser)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎮 Play

**[Play it on GitHub Pages →](https://jacksonkao97.github.io/endless-runner-phaser/)**

## ✨ Features

- **3 Playable Isekai Heroes** — **Kaelen** (Isekai Spellblade), **Seraphina** (Valkyrie Mage-Knight), and **Raiden** (Berserker Oni-Ogre), each with 28-frame pixel-art animations (Run, Jump/Fall/Land, Slash, Cast, Hurt, Death)
- **4 Data-Driven Endless Stages** — smooth visual and musical crossfades across *Emerald Kingdom Plains* (0+), *Spirit Elf Forest* (1,000+), *Volcanic Dragon Ridge* (2,500+), and *Demon Lord's Citadel* (4,500+ endless), each with unique ground/mid/high enemies, obstacles, roadside props, parallax layers, and custom stage BGM
- **Combat Skills & Animated VFX** — Melee Mana Slash, piercing Crescent Wave projectile, and screen-clearing Overdrive Nova with 4-frame animated VFX sprites
- **3 Lives System & 7 Mid-Game Drops** — start with 3 hearts (max 5) with post-hit invulnerability frames; collect *Heart Elixir*, *Aegis Barrier* (1-hit shield), *Star Blessing* (6s smash invulnerability), *Mana Crystal*, *Feather of Wind* (8s 2× score & triple jump), *Chrono Hourglass* (6s slow-motion), and *Gold Mana Coin*
- **100% Original Audio & Pixel Art** — Nano Banana 3 pixel art, 4 loudness-normalized Google Lyria 4 stage soundtracks (lazy-loaded after boot), and 13 custom Web Audio 16-bit retro SFX
- **Isekai UI & Splash Screen** — arcane summoning splash screen with live running hero progress bar, animated Hero Select, Hall of Heroes Leaderboard, RPG Quest Summary Game Over screen, Pause overlay, and custom pixel-art favicon
- **Global Leaderboard & Local Best** — submit scores to the top 10 (Firebase Firestore) and track your local best score in-browser
- **Keyboard, Mouse & Touch Support** — full desktop and mobile playability with on-screen skill and pause buttons
- **Localization & Settings** — English and Chinese (中文), plus persisted BGM/SFX volume, screen contrast, language, and selected hero

## 🕹️ Controls

| Action | Keys / Pointer |
|---|---|
| Jump / Double Jump *(Triple Jump with Wind Feather)* | `Space`, `↑`, `W`, or tap / left-click |
| Melee Mana Slash | `J`, `Z`, `F`, right-click, or on-screen `[J]` button |
| Crescent Wave *(Piercing Projectile)* | `K`, `X`, or on-screen `[K]` button |
| Overdrive Nova *(Screen Clear at 100% charge)* | `L`, `C`, or on-screen `[L]` button |
| Pause / Resume | `P`, `Escape`, or top-right `\|\|` button |
| Menu & Hero Select Navigation | `↑` `↓` `←` `→` / `W` `A` `S` `D` |
| Confirm / Select | `Space`, `Enter` |
| Back / Cancel | `Escape` (also `Backspace` on Hero Select, Leaderboard & Credits) |
| Retry (Game Over) | `R` |
| Credits Scroll | `↑` `↓` / `W` `S`, mouse wheel |

## 🛠️ Tech Stack

- **[Phaser 4](https://phaser.io/)** — game framework (Arcade physics, crisp pixel-art rendering)
- **TypeScript** — strict type-safe game logic and data-driven stage/hero registries
- **Vite** — dev server and production bundling
- **Web Audio API** — zero-dependency 16-bit retro SFX synthesizer
- **Firebase** — Firestore for the global leaderboard, Anonymous Auth for writes
- **Google Fonts (WebFontLoader)** — "Black Ops One" display font
- **GitHub Actions + GitHub Pages** — automated build and hosting

## 📁 Project Structure

```
├── .github/workflows/deploy.yml  # Build + deploy to GitHub Pages on push to main
├── public/
│   ├── favicon.svg               # Custom 16x16 pixel-art isekai sword crest favicon
│   └── assets/
│       ├── audio/                # 4 custom Google Lyria 4 stage BGM MP3s
│       └── images/               # Heroes, stages, floors, enemies, props, drops, HUD & VFX
├── src/
│   ├── main.ts                   # Font loading, pixel-art Phaser config & scene registration
│   ├── assets.ts                 # Preload & lazy-load asset manifests
│   ├── settings.ts               # Persisted settings & selected hero (localStorage)
│   ├── firebase.ts               # Firebase app, Firestore, and anonymous sign-in
│   ├── audio/
│   │   ├── bgmManager.ts         # Per-stage BGM crossfade & background lazy-loader
│   │   └── synthSfx.ts           # Web Audio 16-bit retro SFX synthesizer (13 effects)
│   ├── data/
│   │   ├── heroes.ts             # 3-hero registry & 28-frame animation setup
│   │   └── stages.ts             # Data-driven 4-stage biome, enemy, obstacle & prop registry
│   ├── services/
│   │   └── leaderboard.ts        # submitScore / fetchTopScores
│   ├── i18n/
│   │   ├── index.ts              # t() translation helper
│   │   ├── en.ts                 # English strings (defines the translation keys)
│   │   └── zh.ts                 # Chinese strings
│   └── scenes/
│       ├── BaseScene.ts          # Shared footer, RPG confirm dialog, SFX, contrast overlay
│       ├── PreloadScene.ts       # Isekai splash screen with live running hero & RPG mana bar
│       ├── MenuScene.ts          # Main menu with scrolling parallax & Stage 1 BGM
│       ├── HeroSelectScene.ts    # Animated 3-hero selector with slash flourish preview
│       ├── GameScene.ts          # Core runner loop, combat, drops, 3 lives & stage transitions
│       ├── GameOverScene.ts      # RPG quest summary card, hero portrait & score submission
│       ├── LeaderboardScene.ts   # Hall of Heroes global top 10 over Spirit Elf Forest
│       ├── SettingsScene.ts      # Volume and contrast sliders, language selector
│       └── CreditsScene.ts       # Auto-scrolling credits
├── index.html
└── vite.config.ts                # Base path and __APP_VERSION__ injection
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (required by Vite)
- npm

### Installation

```bash
git clone https://github.com/Jacksonkao97/endless-runner-phaser.git
cd endless-runner-phaser
npm install
```

### Development

```bash
npm run dev
```

Starts the Vite dev server with hot reload at **http://localhost:3000/endless-runner-phaser/**. The path matches the `base` in `vite.config.ts`, which GitHub Pages needs.

### Build

```bash
npm run build     # type-check with tsc, then bundle to dist/
npm run preview   # serve the production build locally
```

There is no separate test suite or linter. `npm run build` is the check, and CI runs the same command.

### Versioning

The version shown in the in-game footer comes from `package.json`. Bump it with `npm version patch|minor|major`.

## 🌍 Deployment

Deployment is automatic: every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the game and publishes `dist/` to GitHub Pages.

For a fork, set **Settings → Pages → Source** to **GitHub Actions**. If you rename the repository, update `base` in `vite.config.ts` to match the new name.

## 🔥 Firebase Setup

The leaderboard uses **Cloud Firestore**. Players are signed in with **Anonymous Auth** before every read or write.

To use your own Firebase project:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and add a **Web app**
2. Enable **Firestore Database**
3. Enable **Authentication → Sign-in method → Anonymous**
4. Replace the `firebaseConfig` object in `src/firebase.ts` with your app's config
5. Publish security rules for the `scores` collection (example below)

Firebase web config values are meant to be public. The security rules are what protect the database.

Each score is a document in the `scores` collection:

| Field | Type | Notes |
|---|---|---|
| `name` | string | Player name, up to 20 characters |
| `score` | number | Final score |
| `duration` | number | Run length in seconds |
| `timestamp` | timestamp | Set by the server (`serverTimestamp()`) |

Example rules: anyone can read, signed-in users can only create well-formed scores, and nobody can edit or delete them:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /scores/{scoreId} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.keys().hasOnly(['name', 'score', 'duration', 'timestamp'])
        && request.resource.data.name is string
        && request.resource.data.name.size() > 0
        && request.resource.data.name.size() <= 20
        && request.resource.data.score is number
        && request.resource.data.score >= 0
        && request.resource.data.duration is number
        && request.resource.data.duration >= 0
        && request.resource.data.timestamp == request.time;
      allow update, delete: if false;
    }
  }
}
```

## 🌐 Localization

Strings live in `src/i18n/en.ts` and `src/i18n/zh.ts`, and the `t()` helper looks them up at runtime. `en.ts` defines the set of keys, so every key must exist there. Missing translations fall back to English.

To add a language:

1. Copy `en.ts` to `<lang>.ts` and translate every value
2. Register it in the `locales` map in `src/i18n/index.ts`
3. Add it to the `language` type in `src/settings.ts`
4. Add it to the `langs` list in `SettingsScene.ts`

## 🎨 Credits

**Development**
Jackson Kao

**Art & Assets**
Original 16-bit/32-bit Isekai Pixel Art generated with Nano Banana 3 (custom heroes, 4 endless stages, enemies, obstacles, props, drops, HUD, and animated VFX).

**Sound Effects**
Original 16-bit retro SFX synthesized in-browser via the Web Audio API (`src/audio/synthSfx.ts`).

**Music**
Original 4-stage isekai soundtrack (*Emerald Odyssey*, *Twilight Sprint*, *Dragon Ridge*, *Crimson Moon Citadel*) generated with Google Lyria 4 via Flow Music.

**Built With**
Phaser 4 · TypeScript · Vite · Firebase

## 📄 License

The source code is MIT — see [LICENSE](LICENSE). All game art, music, and sound effects are original assets created for this project (see [Credits](#-credits)).
