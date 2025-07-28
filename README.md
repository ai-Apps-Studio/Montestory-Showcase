# Sparky Studio

Sparky Studio este o aplicație web concepută pentru a ajuta creatorii să genereze, să gestioneze și să publice produse digitale, cu accent pe conținutul educațional. Utilizează AI pentru a asista la crearea de conținut și își propune să automatizeze publicarea pe piețe externe precum Etsy.

---

## Plan Strategic Curent: V20.2 - Sparky Factory Studio
Planul actual este să creăm o nouă interfață unificată, "Sparky Factory Studio", care păstrează structura robustă și funcționalitățile avansate ale "Sparky Studio" (baza), dar o îmbunătățește vizual prin integrarea selectivă a componentelor și a esteticii "mobile-first".

Această abordare inversează planul V20.1, pornind de la o fundație funcțională și adăugând elemente de design, ceea ce reduce riscul și accelerează îmbunătățirea experienței utilizatorului (UX/UI).

---

### Faza 1: Pregătirea Fundației și Crearea Sistemului de Design

**Scop:** Să pregătim proiectul "Sparky Studio" pentru o transformare vizuală și să definim noile "cărămizi" de design.

*   **Pasul 1.1: Auditul Componentelor "Lite"**
    *   **Acțiune:** Analizăm aplicația "Lite" și identificăm elementele de UI cheie care îi conferă aspectul modern și curat: butoane, carduri, input-uri, paleta de culori, fonturi, spațiere și layout-ul general.

*   **Pasul 1.2: Crearea unui Director pentru Componente de UI Reutilizabile (`/src/components/ui`)**
    *   **Acțiune:** Creăm un nou director `src/components/ui`. Aici vom construi versiuni noi, stilizate, ale elementelor de bază (ex: `Button.tsx`, `Card.tsx`, `Input.tsx`), inspirate de "Lite". Acestea vor fi "blocurile de construcție" pentru noul design.

*   **Pasul 1.3: Actualizarea Configurației Tailwind CSS**
    *   **Acțiune:** Actualizăm fișierul `tailwind.config.js` pentru a include noua paletă de culori și fonturile definite la Pasul 1.1, asigurând consistența în întreaga aplicație.

---

### Faza 2: Integrarea Hibridă a Componentelor

**Scop:** Să înlocuim treptat elementele vechi de UI din "Sparky Studio" cu noile componente din `src/components/ui` și să adaptăm layout-urile complexe.

*   **Pasul 2.1: Înlocuirea Componentelor Atomice**
    *   **Acțiune:** Parcurgem componentele existente din "Sparky Studio" (ex: `AdminPanel`, `WorkshopEditor`) și înlocuim elementele HTML standard (`<button>`, `<input>`) cu noile noastre componente React (ex: `<Button>`, `<Input>`). Acest lucru va schimba instantaneu și consistent aspectul aplicației.

*   **Pasul 2.2: Refactorizarea Layout-urilor Principale**
    *   **Acțiune:** Acesta este pasul cheie. Vom lua componentele mari, cum ar fi `AuthenticatedApp` sau `Studio`, și le vom restructura folosind principiile de design "mobile-first" de la "Lite". Vom folosi clase Tailwind CSS (flexbox, grid) pentru a ne asigura că layout-ul se adaptează perfect de la mobil la desktop.

*   **Pasul 2.3: Integrarea "Gemini Canvas" în Noul Layout**
    *   **Acțiune:** Implementăm interfața "Gemini Canvas" (panourile de Chat și Canvas) direct în acest nou layout hibrid, asigurându-ne că funcționează fluid atât în vizualizarea pe tab-uri (mobil), cât și în cea side-by-side (desktop).

Add a "Save Project" button to the `WorkshopEditor` to persist the generated project in Firestore.
Refine the AI prompt in `generateProjectFromPrompt` to also suggest a few components.
continua dezvoltarea si implementarea planurilor in mai multi pasi mici si cu mai multe prompturi si cu cate un singur fisier de modificat per prompt si cu blocuri de cod mici. refactureaza unde consideri necesar. dami comenzile pentru git commit la fiecare modificare
verifica, consolideaza si Refactorizează logica de fetch a proiectelor din src/components/hooks/ incepand cu useGlobalAppSettings, useModalManager, useProjectAssets, useProjectDeepLink, useProjects, useRouteGuard, useRouteGuard, useRouteGuard, useTaxonomies, useTemplates, useUserProfile, useUserProjects, useWorkspaces
