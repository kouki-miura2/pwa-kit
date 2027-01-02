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

## Details

- The UI is in Japanese, including Vuetify's built-in texts

### Initial loading screen

- Shows three colorful dots bouncing one after another in the center of the screen
- Switches to the app once loading has finished and the minimum display time has passed
- The minimum display time is set in seconds by `VITE_INITIAL_LOADING_MIN_SECONDS` in `.env` (default: `0`, no minimum)
- If loading fails, immediately shows an error message and a reload button
- Follows the theme setting, so that the background does not flash when the app appears

### Loading screen

- Covers the current screen with a semi-transparent layer and shows the same animation as the initial loading screen
- Blocks user interaction while shown
- Stays until all running loads have finished, whether they succeed or fail

### PWA installation screen

- Shown at `/install`
- Shows one of the following:
  - Already installed: a message saying so
  - The browser can open its install dialog from JavaScript (such as Chrome and Edge): an install button
  - iPhone and iPad, which cannot install apps from JavaScript: the steps for adding the app to the home screen from the Share menu
  - Other browsers, or after the install dialog is dismissed: how to install from the browser menu
- The app name, colors, and icons are set in the web app manifest

### Version updates

- Checks for a new version when the app is opened, when it returns to the foreground, and every hour
- Downloads a new version in the background, then shows a message with "Update" and "Later" buttons
  - "Update" switches to the new version and reloads the app
  - "Later" hides the message until the next new version or the next page load
  - Closing the app completely and opening it again also switches to the new version
  - Never switches on its own while the app is open, so that no input is lost
- If the app is open in several tabs, updating one tab shows the message in the others
- The version screen at `/version` shows the current version and lets users check for updates at any time
- The app also works offline after the first visit, because the service worker caches its files
- Opening URLs under `/api` always goes to the server, so that an API on the same origin can handle login callbacks and downloads

### Settings

- Shown at `/settings`. The settings are kept on the device and apply immediately, also in other open tabs
- Theme: follows the device (default), light, or dark
  - Also changes the color of the browser's address bar or the status bar
  - The splash screen of the installed app is always light, because the web app manifest has only one set of colors
- Usage analytics: allows or stops sending logs to Google Analytics. Shown only when `VITE_GA_MEASUREMENT_ID` is set

### Error handling

- Shows a message at the top of the screen for errors that the app does not handle itself, until the user closes it
- The message does not include the details of the error, which go to the console
- If the files of a screen cannot be loaded, such as when the tab runs a version that was replaced, asks the user to reload the app and shows a reload button
- Ignores canceled requests
- Errors before the app is first shown appear on the initial loading screen instead

### Logging

- Sends logs to Google Analytics 4, where they are analyzed
- Access log: a `page_view` event each time a screen is shown, including the first one
- Event log: events defined by the app, such as starting a mode. These are built in:
  - `app_start`: the app was opened, and whether as an installed app or in a browser (`display_mode`)
  - `pwa_install`: the app was installed (only in browsers that report it, so not on iPhone and iPad)
  - `pwa_update`: the user chose to update to a new version
- Sends the app version (`app_version`) with every event
- Removes the query and hash from page URLs, except for campaign parameters, because they may contain private data
- Sends nothing and loads nothing from Google unless `VITE_GA_MEASUREMENT_ID` is set and the user has allowed it
- Offline logs: logs recorded while offline are saved in IndexedDB and sent once the device is back online
  - Also logs when the device goes offline (`offline_start`) and comes back online (`offline_end`, with the length in `offline_seconds`)
  - If the app is closed before it is back online, sends them the next time it is opened online. In that case, `offline_end` is when the app was opened
  - Google Analytics records when it receives a log, so saved logs also have the original time (`occurred_at`, UTC). Logs recorded while offline have `is_offline`
  - Keeps up to 1,000 logs, deleting the oldest first
  - Logs may still be lost if the connection drops again right after coming back, or if the device has a network connection without internet access

### Analytics consent

- Shows a banner at the bottom of the screen until the user allows or refuses usage analytics. The app can be used without choosing
- Until the user allows it, loads nothing from Google, sets no cookies, and records no logs, including offline logs
- Once allowed, logs the start of the app and the current screen, then everything after that
- The user can change their choice on the settings screen at any time. When they stop allowing it:
  - Nothing more is sent
  - The Google Analytics cookies and the logs not sent yet are deleted
- Not shown unless `VITE_GA_MEASUREMENT_ID` is set

### OSS license display

- The license screen at `/licenses` lists the open source software in the app, with the version, license name, and full license text
- The list is generated when the app is built, so it always matches the packages in the app. It does not include packages used only for development
- Also includes software that is not bundled from packages: the Noto Sans JP font and Workbox, which is part of the service worker
- Shows a note, such as the purpose and source, for software that is not bundled from packages
- Several licenses can be open at the same time, and long license texts scroll within their own area
- Works offline

### Google Analytics wrapper

- Used by the logging feature to send events to Google Analytics 4
- Loads the Google Analytics library (gtag.js) from Google at runtime, and only when a measurement ID is given. Without one, all functions do nothing
- Sends events with a name and parameters, and can add common parameters to every event
- Does not send page views on its own, so that the app controls when they are sent
- Sets the URL sent with events, without the query and hash except for campaign parameters
- Can be stopped and started again while the app is open. Stopping it deletes its cookies
- Keeps events sent before the library has loaded in memory, and sends them once it has loaded
- If the library fails to load, such as when the app is opened offline, loads it again when the device is back online
- Cannot tell whether an event has reached Google Analytics, because the library does not report it

### IndexedDB wrapper

- Provides promise-based functions for reading and writing IndexedDB
- Runs several operations as one transaction, so that either all or none of them take effect
- Supports upgrading the database, without being blocked by other tabs that run an older version of the app
