Arhitectura de Fișiere V35 a Ecosistemului Consolidat (cu Sparky-Tuner)
Obiectiv: Crearea unei structuri de directoare care izolează uneltele de dezvoltare (sparky-tuner) de codul de producție (functions, packages), asigurând o organizare curată și profesională.
/Sparky-Studio-WsDev
|
|-- 📁 functions/                # Backend-ul Comun (Firebase Cloud Functions)
|   |-- src/
|   |   |-- agents/
|   |   |-- core/
|   |   |-- index.ts
|   |
|   |-- package.json
|
|-- 📁 packages/                 # Proiectele Frontend (Monorepo-style)
|   |
|   |-- 📦 studio/               # Platforma Web Premium "Sparky Studio"
|   |-- 📦 sparkles-pwa/          # Aplicația "Sparkles Web" (PWA)
|   |-- 📦 sparkles-mobile/       # Aplicația Mobilă Nativă
|   |-- 📦 shared/                # Componente și Logică Partajate
|
|-- 📁 sparky-tuner/              # (NOU) Modul Separat pentru Tuning (Admin/Dev)
|   |-- src/                    # Codul sursă pentru interfața de tuning
|   |-- functions/              # Funcții Cloud specifice pentru job-uri de tuning
|   |-- datasets/               # Director pentru stocarea seturilor de date de antrenament
|   |-- package.json
|
|-- firestore.rules
|-- storage.rules
|-- firebase.json
|-- package.json


