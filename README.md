# Sparky Studio

**Blueprint V31:** Un ecosistem unificat format dintr-o platformă web premium ("Sparky Studio") și o aplicație mobilă "Sparkles", ambele alimentate de un backend comun, cu un focus pe experiența utilizatorului și construirea unei comunități active.

## Pilonul 1: Arhitectura Ecosistemului Unificat

**Strategia Centrală:** Un singur backend, un singur set de date, două interfețe client (web și mobil).

*   **Backend Comun (Firebase):** Un singur workspace Firebase va centraliza baza de date (Firestore), logica de business (Cloud Functions), autentificarea (Auth cu Custom Claims), și stocarea versionată a artefactelor (Storage).
*   **Platforma Web Premium (`studio.montessori-workshops.org`):** Produsul principal, un "Creative IDE" complet, cu un design "mobile-first" și o interfață inovatoare "Gemini Canvas".
*   **Aplicația Mobilă "Sparkles" (Android):** O unealtă de creație rapidă "on-the-go" și un motor de marketing (funnel) către platforma web, dezvoltată cu React Native + Expo.

---

## Pilonul 2: Roadmap-ul de Implementare Consolidat

Acesta este planul de acțiune, fazat, pentru a construi și lansa ecosistemul.

### Faza 0: Operațiunea Sparkle (Fundația Web & Mobil)
*   **Acțiune 0.1 (Marea Curățenie):** Standardizarea structurii de fișiere (`/pages`, `/components`), eliminarea componentelor duplicate și clarificarea convențiilor de denumire pentru a debloca dezvoltarea partajată.
*   **Acțiune 0.2 (Fundația "Lite"):** Crearea unei arhitecturi `core` pentru logica de business partajată (`/core/hooks`, `/core/services`).
*   **Acțiune 0.3 (Integrare "Lite"):** Implementarea logicii (hooks) pentru componentele "Lite" în `src/core/` și a interfeței vizuale specifice pentru Web (`.web.tsx`). Crearea structurii de fișiere pentru viitoarea aplicație mobilă "Sparkles".

### Faza 1: Construirea Platformei Web și a Fundației Comunitare
*   **Acțiune 1.1:** Implementarea Paginilor Publice (`LandingPage`, `Docs`, `Support`) și a fluxului de autentificare.
*   **Acțiune 1.2:** Crearea unui onboarding interactiv (mini-tur ghidat) pentru utilizatorii noi.
*   **Acțiune 1.3:** Construirea "Hub-ului Creatorului" cu "Promptul Magic" și stări goale inteligente.
*   **Acțiune 1.4:** Dezvoltarea interfeței "Gemini Canvas" și integrarea primului agent AI ("Strateg de Marketing").

### Faza 2: Lansarea Uneltelor de Monetizare și a Marketplace-ului V1
*   **Acțiune 2.1:** Crearea "Publishing Hub" pentru generarea de conținut de marketing (Etsy, TPT).
*   **Acțiune 2.2:** Implementarea Marketplace-ului intern cu Stripe Connect.
*   **Acțiune 2.3:** Lansarea funcționalității "Propune pentru Showcase" cu flux de moderare.

### Faza 3: Expansiune Mobilă și Angajament pe Termen Lung
*   **Acțiune 3.1:** Dezvoltarea interfeței native și lansarea aplicației mobile "Sparkles".
*   **Acțiune 3.2:** Implementarea unui sistem de gamificare (achievements).
*   **Acțiune 3.3:** Crearea unui Centru Comunitar (forum/discuții).

### Faza 4: Inteligența Proactivă și Consultanță
*   **Acțiune 4.1:** Sincronizarea datelor de performanță de pe platformele externe.
*   **Acțiune 4.2:** Dezvoltarea agentului "Consultant de Business" care oferă recomandări pro-active.
*   **Acțiune 4.3:** Evoluția Hub-ului Creatorului cu sugestii personalizate și provocări creative.
