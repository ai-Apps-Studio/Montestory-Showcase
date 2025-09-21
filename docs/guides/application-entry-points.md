# Ghid: Puncte de Intrare Multiple în Aplicație

Acest proiect conține mai multe aplicații distincte, dar interconectate, gestionate într-un monorepo și configurate cu Vite pentru a funcționa independent.

1.  **Montessori Studio**: Platforma web premium, complexă.
2.  **Sparkles PWA**: Platforma publică cu unelte gratuite, sub formă de Progressive Web App.

## 1. Fluxul pentru Montessori Studio (Aplicația Principală)

Aceasta este aplicația principală și mai complexă, care include fluxuri de autentificare, contexte globale și funcționalități avansate.

-   **Fișier HTML**: `index.html`
-   **Punct de Intrare TypeScript**: `packages/studio/src/main.studio.tsx`
-   **Componenta Rădăcină**: `packages/studio/src/App.studio.tsx`

**Cum funcționează:**
1.  Serverul încarcă `index.html`.
2.  Acesta execută scriptul specificat: `<script type="module" src="/packages/studio/src/main.studio.tsx"></script>`.
3.  `main.studio.tsx` redă componenta `AppStudio`, care la rândul ei încarcă toți providerii de context (autentificare, stare) și router-ul principal al platformei Studio.

**Acces în dezvoltare**: `http://localhost:5173/`

---

## 2. Fluxul pentru Sparkles PWA (Unelte Gratuite)

Aceasta este platforma publică, mai simplă, care oferă unelte gratuite și acționează ca un canal de marketing către Montessori Studio. A fost migrată în propria sa structură de pachet.

-   **Fișier HTML**: `packages/sparkles-pwa/sparkles.html`
-   **Punct de Intrare TypeScript**: `packages/sparkles-pwa/src/main.pwa.tsx`
-   **Componenta Rădăcină**: `packages/sparkles-pwa/src/App.pwa.tsx`

**Cum funcționează:**
1.  Serverul încarcă `sparkles.html`.
2.  Acesta execută scriptul specificat: `<script type="module" src="/packages/sparkles-pwa/src/main.pwa.tsx"></script>`.
3.  `main.pwa.tsx` redă componenta `SparklesPwaApp`, care conține propriul său router și layout, specializat pentru uneltele gratuite.

**Acces în dezvoltare**: `http://localhost:5173/packages/sparkles-pwa/sparkles.html`

Această structură permite partajarea logicii de business și a componentelor UI din pachetul `packages/shared` între cele două aplicații, menținând în același timp puncte de intrare și pachete de producție separate.