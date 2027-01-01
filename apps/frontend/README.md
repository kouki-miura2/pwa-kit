# PWA Kit - frontend

## Loading screen

Wrap async work in `withLoading` to show the loading screen while it runs:

```ts
import { useLoadingStore } from './stores/loading.ts'

const loading = useLoadingStore()
const items = await loading.withLoading(() => fetchItems())
```

Errors are rethrown, so handle them in the caller.

## PWA installation screen

Link to `/install` to guide users through installing the app. Use the install store to hide the link once the app is installed:

```vue
<script setup lang="ts">
import { useInstallStore } from './stores/install.ts'

const install = useInstallStore()
</script>

<template>
  <v-btn v-if="!install.isInstalled" to="/install">Install app</v-btn>
</template>
```

To use your own app name, colors, and icons:

- Edit `public/manifest.webmanifest`, and the title and `theme-color` in `index.html`.
- Replace `icon.svg`, `icon-192.png`, `icon-512.png`, and `apple-touch-icon.png` (180x180) in `public`. Keep the artwork within the central 80% of `icon-512.png`, because Android may crop the edges.

Installing requires HTTPS, except on `localhost`.
