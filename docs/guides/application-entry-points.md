# Ghid: Puncte de Intrare Multiple în Aplicație

Acest proiect conține două aplicații web distincte, dar interconectate, gestionate într-un singur repository și configurate cu Vite pentru a funcționa independent.

1.  **Sparky Studio**: Platforma web premium, complexă.
2.  **Sparkles**: Platforma publică cu unelte gratuite.

## 1. Fluxul pentru Sparky Studio (Aplicația Principală)

Aceasta este aplicația principală și mai complexă, care include fluxuri de autentificare, contexte globale și funcționalități avansate.

-   **Fișier HTML**: `index.html`
-   **Punct de Intrare TypeScript**: `src/main.tsx`
-   **Componenta Rădăcină**: `src/App.tsx`

**Cum funcționează:**
1.  Serverul încarcă `index.html`.
2.  Acesta execută scriptul specificat: `<script type="module" src="/src/main.tsx"></script>`.
3.  `main.tsx` redă componenta `App`, care la rândul ei încarcă toți providerii de context (autentificare, stare) și router-ul principal al platformei Studio.

**Acces în dezvoltare**: `http://localhost:5173/`

---

## 2. Fluxul pentru Sparkles (Unelte Gratuite)

Aceasta este platforma publică, mai simplă, care oferă unelte gratuite și acționează ca un canal de marketing către Sparky Studio.

-   **Fișier HTML**: `sparkles.html`
-   **Punct de Intrare TypeScript**: `src/sparkles_main.tsx`
-   **Componenta Rădăcină**: `src/SparklesApp.tsx`

**Cum funcționează:**
1.  Serverul încarcă `sparkles.html`.
2.  Acesta execută scriptul specificat: `<script type="module" src="/src/sparkles_main.tsx"></script>`.
3.  `sparkles_main.tsx` redă componenta `SparklesApp`, care conține propriul său router și layout, specializat pentru uneltele gratuite.

**Acces în dezvoltare**: `http://localhost:5173/sparkles.html`

Această structură permite partajarea logicii de business și a componentelor UI din `src/core` și `src/components` între cele două aplicații, menținând în același timp puncte de intrare și pachete de producție separate.