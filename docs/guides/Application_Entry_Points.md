# Guide: Multiple Application Entry Points

This project contains several distinct but interconnected applications, managed in a monorepo and configured with Vite to run independently.

1.  **Montessori Studio**: The premium, complex `AI Web App`.
2.  **Sparkles PWA**: The public platform with free tools, in the form of a Progressive Web App.

## 1. Flow for Montessori Studio (The Main Application)

This is the main and more complex application, which includes authentication flows, global contexts, and advanced features.

-   **Fișier HTML**: `index.html`
-   **Punct de Intrare TypeScript**: `packages/studio/src/main.studio.tsx`
-   **Componenta Rădăcină**: `packages/studio/src/App.studio.tsx`

**How it works:**
1.  The server loads `index.html`.
2.  It executes the specified script: `<script type="module" src="/packages/studio/src/main.studio.tsx"></script>`.
3.  `main.studio.tsx` renders the `AppStudio` component, which in turn loads all context providers (authentication, state) and the main router for the Studio platform.

**Development Access**: `http://localhost:5173/`

---

## 2. Flow for Sparkles PWA (Free Tools)

This is the simpler, public platform that offers free tools and acts as a marketing channel towards Montessori Studio. It has been migrated to its own package structure.

-   **Fișier HTML**: `packages/sparkles-pwa/sparkles.html`
-   **Punct de Intrare TypeScript**: `packages/sparkles-pwa/src/main.pwa.tsx`
-   **Componenta Rădăcină**: `packages/sparkles-pwa/src/App.pwa.tsx`

**How it works:**
1.  The server loads `sparkles.html`.
2.  It executes the specified script: `<script type="module" src="/packages/sparkles-pwa/src/main.pwa.tsx"></script>`.
3.  `main.pwa.tsx` renders the `SparklesPwaApp` component, which contains its own router and layout, specialized for the free tools.

**Development Access**: `http://localhost:5173/packages/sparkles-pwa/sparkles.html`

This structure allows sharing business logic and UI components from the `packages/shared` package between the two applications, while maintaining separate entry points and production bundles.