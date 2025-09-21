Plan de Arhitectură: Structura de Fișiere a Ecosistemului V40
Obiectiv: Crearea unei structuri de directoare scalabile într-un singur workspace (monorepo), care să permită dezvoltarea independentă, dar interconectată, a platformelor **Montessori Studio**, **Sparkles (PWA)**, **MonteStory (Mobil)** și a uneltei interne **Sparky Tuner**.
Structura Rădăcină (Monorepo)
/Sparky-Studio-WsDev
|
|-- 📁 functions/                # Pilonul Backend Comun (Firebase Cloud Functions)
|
|-- 📁 packages/                 # Toate Aplicațiile Frontend
|   |
|   |-- 📦 studio/               # NIVELUL 2: Platforma Web Premium "Montessori Studio"
|   |-- 📦 sparkles-pwa/          # NIVELUL 1: Aplicația "Sparkles (aka PWA)"
|   |-- 📦 sparkles-mobile/       # NIVELUL 1: Aplicația "MonteStory" (Android)
|   |-- 📦 shared/                # Componente și Logică Partajate între toate aplicațiile
|
|-- 📁 sparky-tuner/              # NIVELUL 3: Modulul Separat pentru "Sparky Tuner (aka Sparky)"
|
|-- firestore.rules              # Reguli de Securitate pentru Baza de Date
|-- firebase.json                # Configurare Firebase pentru Hosting și Funcții
|-- package.json                 # Rădăcina proiectului, pentru a gestiona workspace-urile


Detalierea Pachetelor Cheie
📁 packages/shared/
Acesta este cel mai important director pentru a menține coerența. Tot ce poate fi refolosit se va afla aici.
/shared
    |-- components/         # Componente UI (Button.tsx, Modal.tsx, ShowcaseCard.tsx)
    |-- hooks/              # Hook-uri React (useAuth.ts, useFirestoreQuery.ts)
    |-- services/           # Servicii (firebase.ts, api.ts - pentru apeluri la Cloud Functions)
    |-- types/              # Interfețe TypeScript (User, Workshop, MarketplaceItem)


📁 packages/studio/ (Platforma Premium "Montessori Studio")
Aceasta este cea mai complexă aplicație frontend.
/studio
    |-- src/
        |-- components/     # Componente specifice doar pentru Studio (ex: ChatPanel.tsx)
        |-- pages/
            |-- creator/    # Pagini pentru creatori (/app/*) -> CreatorHubPage.tsx, WorkshopEditorPage.tsx
            |-- admin/      # Paginile de admin interne (/admin/*) -> AdminDashboard.tsx, ShowcaseModerationPage.tsx
            |-- public/     # Paginile publice (LandingPage.tsx, LoginPage.tsx)
        |-- App.studio.tsx  # Punctul de intrare și router-ul pentru Montessori Studio


📁 functions/ (Backend-ul Comun)
Aici locuiește toată inteligența.
/functions
    |-- src/
        |-- agents/             # Logica pentru agenții AI specializați (Marketing, Ilustrator, etc.)
        |-- core/               # Funcții de bază (generare conținut, creare pachete, etc.)
        |-- index.ts            # Punctul de intrare care exportă toate funcțiile Cloud


Această structură de fișiere este curată, scalabilă și reflectă perfect arhitectura pe trei niveluri din Blueprint V40. Ea ne permite să dezvoltăm eficient, să partajăm codul unde este necesar și să menținem o separare clară a responsabilităților între diferitele părți ale ecosistemului: **Montessori Studio**, **Sparkles**, **MonteStory** și **Sparky Tuner**.
