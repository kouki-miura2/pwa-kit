# PWA Kit

A PWA starter kit powered by Vite+.

## Principles

- Frontend only
- No secrets stored
- Japanese UI

## Tech Stack

- Vite+
- pnpm
- Noto Sans JP
- Vue 3
- Vuetify 4
- Vue Router
- Pinia
- vite-plugin-pwa

## Features

- Initial loading screen
  - Shown while initial resources and data are loading
- Loading screen
  - Shown while data is loading
- PWA installation screen
  - Guides users through installing the PWA
- Version updates
  - Lets users check for updates and reload the app
- Settings
  - Lets users choose light or dark mode, and whether to allow usage analytics
- Error handling
  - Shows a message when something goes wrong
- Logging
  - Records access and event logs
- Analytics consent
  - Asks users before sending logs to Google Analytics
- OSS license display
- Google Analytics wrapper
- IndexedDB wrapper

## Development

- Create the environment file, then edit it as needed:

```bash
cp apps/frontend/.env.example apps/frontend/.env
```

| Variable                           | Description                                                                            |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| `VITE_INITIAL_LOADING_MIN_SECONDS` | Minimum time to show the initial loading screen, in seconds (default: `0`, no minimum) |
| `VITE_GA_MEASUREMENT_ID`           | Google Analytics measurement ID. Logs are not sent if it is empty (default)            |

- Run all checks, tests, and builds:

```bash
vp run ready
```

- Run the tests:

```bash
vp run -r test
```

- Type-check all packages (also runs on every commit):

```bash
vp run typecheck
```

> Give every new app and package a `typecheck` script, or it is skipped.

- Build the monorepo:

```bash
vp run -r build
```

> Use this command for deployment builds too. Running `vp build` directly skips type checking, and `vp run frontend#build` does not rebuild `utils`.

- Run the development server:

```bash
vp run dev
```
