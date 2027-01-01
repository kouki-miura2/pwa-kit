# PWA Kit specs

## Features

- Initial loading screen
  - Shown while initial resources and data are loading
- Loading screen
  - Shown while data is loading
- PWA installation screen
  - Guides users through installing the PWA
- Version updates
  - Lets users check for updates and reload the app
- Logging
  - Records access and event logs
- OSS license display
- Google Analytics wrapper
- IndexedDB wrapper

## Details

### Initial loading screen

- Shows three colorful dots bouncing one after another in the center of the screen
- Switches to the app once loading has finished and the minimum display time has passed
- The minimum display time is set in seconds by `VITE_INITIAL_LOADING_MIN_SECONDS` in `.env` (default: `1`)
- If loading fails, immediately shows an error message and a reload button

### Loading screen

- Covers the current screen with a semi-transparent layer and shows the same animation as the initial loading screen
- Blocks user interaction while shown
- Stays until all running loads have finished, whether they succeed or fail
