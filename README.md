# Sparky Studio

**Blueprint V40:** Un "Creative IDE" (Mediu de Dezvoltare Creativ) pentru non-programatori, axat pe crearea de "Ateliere de Creație" (Workshop Kits) complete. Ecosistemul este construit pe o arhitectură pe trei niveluri: **Sparkles** (Public), **Sparky Studio** (Creatori), și **Sparky Tuner** (Dezvoltare).

## Pilonul 1: Arhitectura Ecosistemului pe Trei Niveluri

*   **Nivelul 1: Sparkles (Platforma Publică / "Lite"):** Aplicația PWA (`create.montessori-workshops.org`) și aplicația mobilă nativă. Acționează ca produs Freemium pentru a atrage un public larg cu unelte simple și o pâlnie de conversie către Sparky Studio.
*   **Nivelul 2: Sparky Studio (Platforma pentru Creatori):** Platforma web premium (`studio.montessori-workshops.org`) pentru creatorii de conținut serioși. Include unelte avansate precum "Gemini Canvas", module de creație multimedia și un Marketplace integrat.
*   **Nivelul 3: Sparky Tuner (Platforma pentru Dezvoltatori):** Panoul intern (`dev.montessori-workshops.org`) pentru echipa de dezvoltare. Acesta este laboratorul de inovație pentru integrarea și managementul agenților AI, fine-tuning de modele și gestionarea resurselor pentru creatori.

## Pilonul 2: Arhitectura de Fișiere a Ecosistemului Unificat

Structura monorepo a workspace-ului reflectă arhitectura pe trei niveluri.

```
/Sparky-Studio-WsDev
|
|-- 📁 functions/                # Backend-ul Comun (Firebase Cloud Functions)
|
|-- 📁 packages/                 # Proiectele Frontend (Monorepo-style)
|   |
|   |-- 📦 studio/               # NIVELUL 2: Platforma Web Premium "Sparky Studio"
|   |-- 📦 sparkles-pwa/          # NIVELUL 1: Aplicația "Sparkles Web" (PWA)
|   |-- 📦 sparkles-mobile/       # NIVELUL 1: Aplicația Mobilă Nativă
|   |-- 📦 shared/                # Componente și Logică Partajate
|
|-- 📁 sparky-tuner/              # NIVELUL 3: Modulul Separat pentru Tuning
|
|-- firestore.rules
|-- firebase.json
|-- package.json
```

---

## Pilonul 3: Roadmap-ul de Implementare (Actualizat V40)

### Faza 1: Reorganizarea Arhitecturii (Operațiunea "Monorepo V40") - **Prioritate Curentă**
**Obiectiv:** Alinierea structurii de fișiere a proiectului la arhitectura finală V40.
*   **✅ Acțiune 1.1:** Crearea noii structuri de directoare: `/packages` (pentru `studio`, `sparkles-pwa`, `sparkles-mobile`, `shared`) și `/sparky-tuner`.
*   **✅ Acțiune 1.2:** Migrarea codului existent al aplicației "Sparkles" în pachetul dedicat `packages/sparkles-pwa`.
*   **✅ Acțiune 1.5:** Centralizarea logicii comune (hooks, servicii, tipuri) din `src/core` în pachetul `packages/shared`.
*   **✅ Acțiune 1.3:** Migrarea codului existent al platformei "Studio" în `packages/studio`mai putin actualizarea logicii. Mai trebuie parcurse cele de mai jos
*   **➡️ Următorul Pas (Acțiune 1.4):
Refactors all internal import paths within the moved files to use the correct relative paths or the @/shared alias for shared dependencies.

This step finalizes the isolation of the Studio application within its own package, decoupling it completely from the legacy src structure.
** Crearea proiectului placeholder pentru `packages/sparkles-mobile`.

### Faza 2: Construirea Fundației "Sparky Studio"
**Obiectiv:** Implementarea scheletului funcțional pentru platforma de creatori.
*   **Acțiune 2.1:** Implementarea rutării bazate pe roluri (`/login`, `/app/*`, `/admin/*`) și a componentei `AdminRouteGuard`.
*   **Acțiune 2.2:** Construirea interfeței pentru "Hub-ul Creatorului" (`/app/hub`) cu sistemul de tab-uri.
*   **Acțiune 2.3:** Dezvoltarea layout-ului adaptiv "Gemini Canvas" pentru editorul de ateliere (`/app/editor/:workshopId`).

### Faze Ulterioare
*   **Expansiune Multimedia:** Integrarea generatoarelor de Voce, Video și Muzică.
*   **Lansare Marketplace:** Implementarea Stripe Connect și a fluxului de publicare.
*   **Dezvoltare Sparkles:** Construirea PWA-ului și a aplicației mobile native.
*   **Inteligență Avansată:** Implementarea modulelor din Sparky Tuner și a agenților proactivi.
