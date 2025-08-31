# Plan de Acțiune Imediată (v51): Dezvoltarea "Sparkles PWA"

**Obiectiv:** Transformarea prototipului `index-tsx-lite-montessori-storybook.md` într-o aplicație PWA funcțională, "Sparkles", prin refactorizarea codului într-o structură monorepo și concentrarea pe experiența utilizatorului "Lite".

---

### Faza 1: Deconstrucția Prototipului și Organizarea Monorepo (Operațiunea "Cod Comun")

**Scop:** Crearea unei fundații de cod curate, reutilizabile și scalabile. Începem prin a extrage logica comună din fișierul monolitic.

*   **Acțiunea 1.1: Crearea Structurii de Fișiere.**
    *   Vom crea directoarele `/packages/shared` și `/packages/sparkles-pwa`. Acesta este primul pas în alinierea cu arhitectura finală V40.

*   **Acțiunea 1.2: Extragerea Tipologiilor Comune (`types.ts`).**
    *   Vom muta **toate** interfețele TypeScript (`UserProfile`, `Project`, `MontessoriWorkshopConfig`, `VisualStyle`, etc.) din `index-tsx-lite-montessori-storybook.md` într-un nou fișier: `packages/shared/src/types.ts`.

*   **Acțiunea 1.3: Extragerea Utilitarelor Comune (`utils.ts`).**
    *   Vom muta funcțiile helper pure, precum `parseJsonFromAiResponse`, `addPdfBrandingFooter` și `exportAsZip`, într-un nou fișier: `packages/shared/src/utils.ts`.

*   **Acțiunea 1.4: Centralizarea Configurărilor și Contextului.**
    *   Vom muta fișierele de configurare `firebase.ts` și contextul de autentificare `AuthContext.tsx` în `packages/shared/src/lib/`.

---

### Faza 2: Construirea Nucleului "Sparkles PWA"

**Scop:** Crearea aplicației PWA funcționale, folosind codul comun extras.

*   **Acțiunea 2.1: Crearea Punctului de Intrare al Aplicației.**
    *   Vom crea `packages/sparkles-pwa/src/index.tsx` și vom muta logica componentei principale `AIPlayLearnStudioApp` aici. Toate importurile vor fi actualizate pentru a folosi `packages/shared`.

*   **Acțiunea 2.2: Adaptarea Modulului `MontessoriWorkshopCreator` pentru "Lite".**
    *   În `packages/sparkles-pwa/src/modules/`, vom crea o versiune simplificată a `MontessoriWorkshopCreatorModule`. Pentru PWA, vom ascunde inițial opțiunile `Intervenție ADHD` și `Terapie prin Reminiscență` pentru a menține interfața simplă și focusată pe cazul de utilizare principal.

*   **Acțiunea 2.3: Implementarea Vederilor Esențiale (Mobile-First).**
    *   Vom muta și adapta componentele React pentru `DashboardView`, `CreateProjectView` și `WorkshopEditorView` în `packages/sparkles-pwa/src/views/`, asigurându-ne că sunt optimizate pentru o experiență mobilă impecabilă.

---

### Faza 3: Implementarea Funcționalităților Cheie și Lansare

**Scop:** Pregătirea aplicației pentru utilizatori reali.

*   **Acțiunea 3.1: Activarea Modelului Freemium.**
    *   Vom conecta definitiv funcțiile de generare (`handleGenerateBlueprint`, etc.) la logica `checkAndIncrementAiUsage` din backend, pentru a contoriza și limita corect utilizarea pentru conturile gratuite.

*   **Acțiunea 3.2: Configurarea PWA.**
    *   Vom crea fișierele `public/manifest.json` și un `public/service-worker.js` de bază în pachetul `sparkles-pwa` pentru a face aplicația instalabilă pe ecranul principal al dispozitivelor.

*   **Acțiunea 3.3: Construirea Pâlniei de Conversie.**
    *   Vom adăuga elemente UI (bannere, butoane "Upgrade", funcționalități premium dezactivate) care explică beneficiile platformei complete "Sparky Studio" și ghidează utilizatorii către un viitor upgrade.

