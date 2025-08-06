# Sparky Studio

**Blueprint V31:** Un ecosistem unificat format dintr-o platformă web premium ("Sparky Studio") și o aplicație mobilă "Sparkles", ambele alimentate de un backend comun, cu un focus pe experiența utilizatorului și construirea unei comunități active.
**Blueprint V31:** Un ecosistem unificat format dintr-o platformă web premium ("Sparky Studio") și o platformă publică de unelte gratuite ("Sparkles"), ambele alimentate de un backend comun, cu un focus pe experiența utilizatorului și construirea unei comunități active.

## Pilonul 1: Arhitectura Ecosistemului Unificat

**Strategia Centrală:** Un singur backend, un singur set de date, două interfețe client (web și mobil).
**Strategia Centrală:** Un singur backend, un singur set de date, două interfețe client web distincte (`studio` și `sparkles`), cu logică de business partajată în `src/core`.

*   **Backend Comun (Firebase):** Un singur workspace Firebase va centraliza baza de date (Firestore), logica de business (Cloud Functions), autentificarea (Auth cu Custom Claims), și stocarea versionată a artefactelor (Storage).
*   **Platforma Web Premium (`studio.montessori-workshops.org`):** Produsul principal, un "Creative IDE" complet, cu un design "mobile-first" și o interfață inovatoare "Gemini Canvas".
*   **Aplicația Mobilă "Sparkles" (Android):** O unealtă de creație rapidă "on-the-go" și un motor de marketing (funnel) către platforma web, dezvoltată cu React Native + Expo.
*   **Platforma Publică "Sparkles" (`create.montessori-workshops.org`):** O colecție de unelte de creație rapide și gratuite, care acționează ca un motor de marketing (funnel) către platforma web premium.

---

## Pilonul 2: Roadmap-ul de Implementare

### Faza 0: Operațiunea Sparkle (Fundația Web & Mobil)
*   **Acțiune 0.1 (Marea Curățenie):** Standardizarea structurii de fișiere (`/pages`, `/components`), eliminarea componentelor duplicate și clarificarea convențiilor de denumire pentru a debloca dezvoltarea partajată.
*   **Acțiune 0.2 (Fundația "Lite"):** Crearea unei arhitecturi `core` pentru logica de business partajată (`/core/hooks`, `/core/services`).
*   **Acțiune 0.3 (Integrare "Lite"):** Implementarea logicii (hooks) pentru componentele "Lite" în `src/core/` și a interfeței vizuale specifice pentru Web (`.web.tsx`). Crearea structurii de fișiere pentru viitoarea aplicație mobilă "Sparkles".
### ✅ Faza 0: Operațiunea Sparkle (Fundația Web) - **Finalizată**
Am stabilit fundația tehnică solidă pentru ambele platforme web.

### Faza 1: Construirea Platformei Web și a Fundației Comunitare
*   **Acțiune 1.1:** Implementarea Paginilor Publice (`LandingPage`, `Docs`, `Support`) și a fluxului de autentificare.
*   **Acțiune 1.2:** Crearea unui onboarding interactiv (mini-tur ghidat) pentru utilizatorii noi.
*   **Acțiune 1.3:** Construirea "Hub-ului Creatorului" cu "Promptul Magic" și stări goale inteligente.
*   **Acțiune 1.4:** Dezvoltarea interfeței "Gemini Canvas" și integrarea primului agent AI ("Strateg de Marketing").
*   **✅ Acțiune 0.1 (Marea Curățenie):** Am standardizat structura de fișiere (`/pages`, `/components`, `/layouts`), am eliminat componentele duplicate și am clarificat convențiile de denumire.
*   **✅ Acțiune 0.2 (Fundația "Lite"):** Am creat arhitectura `src/core` pentru logica de business partajată (`/core/features`, `/core/hooks`).
*   **✅ Acțiune 0.3 (Integrare "Lite"):** Am implementat cu succes platforma "Sparkles" cu propriul router și layout. Am integrat prima unealtă "Lite" (`Coloring Page Generator`), separând logica (`use...` hook) de interfața vizuală (`.web.tsx`).

### ➡️ Faza 1: Construirea Platformei Web și a Fundației Comunitare (În Desfășurare)
Acum ne concentrăm pe construirea funcționalităților cheie ale platformei premium și pe adăugarea de valoare în platforma publică "Sparkles".

*   **Platforma "Sparkles" (Actualizată):**
    *   **✅ Acțiune 0.4:** Adăugarea unei noi unelte "Lite": **Memory Game Generator**.
*   **Următorii Pași pentru "Sparky Studio":**
    *   **Acțiune 1.1 (În Progres):** Implementarea Paginilor Publice și a fluxului de autentificare.
        *   **Status:** Structura de routing pentru paginile publice (`/welcome`, `/login`, `/docs`, etc.) este implementată în `AppRouter`. Componenta vizuală `LandingPage` a fost creată. Urmează integrarea și implementarea fluxului de autentificare.
    *   **Acțiune 1.2:** Crearea unui onboarding interactiv (mini-tur ghidat) pentru utilizatorii noi.
    *   **Acțiune 1.3:** Construirea "Hub-ului Creatorului" cu "Promptul Magic" și stări goale inteligente.
    *   **Acțiune 1.4:** Dezvoltarea interfeței "Gemini Canvas" și integrarea primului agent AI ("Strateg de Marketing").

### Faza 2: Lansarea Uneltelor de Monetizare și a Marketplace-ului V1
*   **Acțiune 2.1:** Crearea "Publishing Hub" pentru generarea de conținut de marketing (Etsy, TPT).
*   **Acțiune 2.2:** Implementarea Marketplace-ului intern cu Stripe Connect.
*   **Acțiune 2.3:** Lansarea funcționalității "Propune pentru Showcase" cu flux de moderare.

### Faza 3: Expansiune Mobilă și Angajament pe Termen Lung
*   **Acțiune 3.1:** Dezvoltarea interfeței native și lansarea aplicației mobile "Sparkles".
*   **Acțiune 3.1:** Dezvoltarea interfeței native și lansarea aplicației mobile "Sparkles" pe Android.
*   **Acțiune 3.2:** Implementarea unui sistem de gamificare (achievements).
*   **Acțiune 3.3:** Crearea unui Centru Comunitar (forum/discuții).

### Faza 4: Inteligența Proactivă și Consultanță
*   **Acțiune 4.1:** Sincronizarea datelor de performanță de pe platformele externe.
*   **Acțiune 4.2:** Dezvoltarea agentului "Consultant de Business" care oferă recomandări pro-active.
*   **Acțiune 4.3:** Evoluția Hub-ului Creatorului cu sugestii personalizate și provocări creative.

Faza 0.2: Fundația Componentelor "Lite" (Prioritate Maximă)

Scop: Crearea unui director dedicat pentru componentele și logica partajată între web și mobil.
Acțiuni:
Creare Director Partajat: Crearea unui nou director src/core/. Acesta va conține logica de business și componentele care nu depind de platformă.
Structură src/core/:
src/core/hooks/: Toată logica de business (ex: useEtsyGenerator, useProjectData).
src/core/services/: Comunicarea cu Firebase, API-uri externe.
src/core/types/: Toate interfețele TypeScript (ex: Project, User).
Refactorizarea Componentelor "Lite": Pe baza documentației din docs/lite, vom crea structura pentru fiecare componentă "Lite". De exemplu, pentru un "Coloring Page Generator Lite":
src/core/features/coloring-page/useColoringPageGenerator.ts (hook-ul cu logica).
src/components/features/coloring-page/ColoringPageGenerator.web.tsx (implementarea vizuală pentru Web, care importă și folosește hook-ul de mai sus).
Vom crea un folder placeholder sparkles-app/components/features/coloring-page/ColoringPageGenerator.mobile.tsx pentru implementarea viitoare în React Native.
Faza 0.3: Actualizarea Planului Strategic

Scop: Alinierea documentației la noul plan de acțiune.
Acțiune: Vom actualiza README.md cu actiunile curente dupa fiecare faza incheiata pentru a reflecta urmatori pasi de abordat.
continua dezvoltarea planurilor in mai multi pasi si imi dai comenzile pentru git commit si update la fisierul readme.md la fiecare faza incheiata
Lucram in paralel atat la varianta .web cat si cea .mobile nativa. Pentru Sparkels imi dai codurile si fisierele atat cele .web cat si cele .mobile in acelasi prompt.
Hai să corectăm căile de import în `useUserProjects.ts`.
Now that the build is fixed, help me implement the user management table in the Admin Panel.
Acum că funcțiile de pe server sunt gata, ajută-mă să implementez funcționalitatea de creare a unui nou workspace în interfața client.
