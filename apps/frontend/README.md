# PWA Kit - frontend

## Loading screen

Wrap async work in `withLoading` to show the loading screen while it runs:

```ts
import { useLoadingStore } from './stores/loading.ts'

const loading = useLoadingStore()
const items = await loading.withLoading(() => fetchItems())
```

Errors are rethrown, so handle them in the caller.
