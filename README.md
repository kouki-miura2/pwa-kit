# Vue base

A Vue starter template powered by Vite+.

## How This Template Was Built

### 1. Vite+ and TypeScript base

- Create the project with `vp create`
- Set up formatting and linting in `vite.config.ts`
- Simplify the generated project
- Add the Noto Sans JP font

### 2. Vue

- Install Vue 3 and `@vitejs/plugin-vue`
- Enable the Vue plugin in the frontend Vite config
- Set up type checking for `.vue` files with `@vue/content-mapper`
- Mount the root `App.vue` component

### 3. Vue Router

- Install Vue Router
- Define routes and register the router
- Add `<RouterView>` to `App.vue`

### 4. Pinia

- Install Pinia
- Register Pinia in `main.ts`

### 5. Vuetify

- Install Vuetify and `vite-plugin-vuetify`
- Enable the Vuetify plugin in the frontend Vite config
- Register Vuetify in `main.ts`
- Set Noto Sans JP as the default font
- Install an icon set (`@mdi/font`)

## Development

- Check everything is ready:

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

- Build the monorepo:

```bash
vp run -r build
```

> Use this command for deployments too. Running `vp build` directly skips type checking, and `vp run frontend#build` does not rebuild `utils`.

- Run the development server:

```bash
vp run dev
```
