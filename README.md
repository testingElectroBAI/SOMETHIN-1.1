# SOMETHIN 1.1

Minimal dark-mode Android productivity app built with Expo and React Native (`com.somethin.app`).

## Features

- **Home**: Quick task capture, active timers, today's reminders, and today's tasks.
- **Memories**: Notes with search and tag filtering.
- **Tasks**: Task list with All, Today, and Completed filters.
- **Timers**: Countdown presets (`10M`, `25M`, `45M`, `60M`) and a stopwatch with lap tracking.
- **Quick Add**: Bottom sheet to create tasks, notes, or reminders.

## Screenshots

| Home | Quick Add | Tasks | Memories |
| --- | --- | --- | --- |
| ![Home](docs/screenshots/home.jpg) | ![Quick Add](docs/screenshots/quick-add.jpg) | ![Tasks](docs/screenshots/tasks.jpg) | ![Memories](docs/screenshots/memories.jpg) |

| Memory Editor | Countdown Timer | Stopwatch |
| --- | --- | --- |
| ![Memory Editor](docs/screenshots/memory-edit.jpg) | ![Countdown Timer](docs/screenshots/timers-countdown.jpg) | ![Stopwatch](docs/screenshots/timers-stopwatch.jpg) |

## Getting Started

```bash
npm install
npm run android
```

To generate the native Android project and build locally:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

## Scripts

- `npm run start` — Start Expo dev server
- `npm run android` — Launch on Android
- `npm run typecheck` — Run TypeScript type check (`tsc --noEmit`)
- `npm test` — Run unit tests (`tsx --test`)
