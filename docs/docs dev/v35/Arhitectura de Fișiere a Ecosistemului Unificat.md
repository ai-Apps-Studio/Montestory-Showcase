Arhitectura de Fișiere a Ecosistemului Unificat
Obiectiv: Crearea unei structuri de directoare scalabile într-un singur workspace (monorepo), care să permită dezvoltarea simultană a platformei web "Sparky Studio", a PWA-ului "Sparkles Web" și a aplicației mobile "Sparkles Android", partajând în același timp logica de backend și componentele comune.
/Sparky-Studio-WsDev
|
|-- 📁 functions/                # Backend-ul Comun (Firebase Cloud Functions)
|   |-- src/
|   |   |-- agents/             # Logica pentru agenții AI specializați
|   |   |   |-- marketingStrategist/
|   |   |   |-- businessConsultant/
|   |   |
|   |   |-- core/               # Funcții de bază
|   |   |   |-- userFacing/     # Funcții pentru utilizatori (generateContent, etc.)
|   |   |   |-- adminOnly/      # Funcții pentru admini (moderateShowcase, etc.)
|   |   |
|   |   |-- index.ts            # Punctul de intrare pentru toate funcțiile
|   |
|   |-- package.json
|   |-- tsconfig.json
|
|-- 📁 packages/                 # Proiectele Frontend (Monorepo-style)
|   |
|   |-- 📦 studio/               # Platforma Web Premium "Sparky Studio"
|   |   |-- src/
|   |   |   |-- components/     # Componente specifice doar pentru Studio
|   |   |   |-- pages/
|   |   |   |   |-- creator/    # Pagini pentru creatori (/app/*)
|   |   |   |   |-- admin/      # Pagini pentru admini (/admin/*)
|   |   |   |   |-- public/     # Pagini publice (Landing, Login)
|   |   |   |
|   |   |   |-- App.studio.tsx  # Punctul de intrare principal pentru Studio
|   |   |
|   |   |-- package.json
|   |
|   |-- 📦 sparkles-pwa/          # Aplicația "Sparkles Web" (PWA)
|   |   |-- src/
|   |   |   |-- components/     # Componente specifice doar pentru Sparkles Web
|   |   |   |-- generators/     # Generatoarele "Lite" (ColoringPage, etc.)
|   |   |   |-- App.pwa.tsx     # Punctul de intrare pentru PWA
|   |   |
|   |   |-- public/
|   |   |   |-- manifest.json   # Manifestul pentru PWA
|   |   |   |-- sw.js           # Service Worker-ul
|   |   |
|   |   |-- package.json
|   |
|   |-- 📦 sparkles-mobile/       # Aplicația Mobilă Nativă (viitoare)
|   |   |-- components/
|   |   |-- screens/
|   |   |-- App.mobile.tsx
|   |   |-- app.json            # Configurare Expo
|   |   |-- package.json
|   |
|   |-- 📦 shared/                # Componente și Logică Partajate
|       |-- components/         # Componente UI refolosite (Butoane, Carduri)
|       |-- hooks/              # Hook-uri React (ex: useAuth, useFirestoreQuery)
|       |-- services/           # Servicii (firebase.ts, api.ts)
|       |-- types/              # Interfețe TypeScript (User, Workshop, etc.)
|       |-- package.json
|
|-- 📁 sparky-tuner/              # Modulul Separat pentru Tuning (Admin/Dev)
|   |-- src/
|   |-- functions/
|   |-- package.json
|
|-- firestore.rules
|-- storage.rules
|-- firebase.json                # Configurare Firebase pentru hosting, etc.
|-- package.json                 # Rădăcina proiectului, pentru a gestiona workspace-urile


