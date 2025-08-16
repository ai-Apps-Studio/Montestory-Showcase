Blueprint Final Consolidat V40: Arhitectura și Viziunea Completă
Obiectiv: Consolidarea tuturor planurilor strategice, a viziunilor tehnice și a ideilor de produs într-un singur document coerent, bazat pe arhitectura pe trei niveluri (Sparky Studio, Sparkles, Sparky Tuner).
Pilonul 1: Viziunea Strategică și de Produs (Sinteza Sumar Executiv, plan strategic workshop factory, etc.)
Concept Central: Construim un "Creative IDE" (Mediu de Dezvoltare Creativ) pentru non-programatori, axat pe crearea de "Ateliere de Creație" (Workshop Kits) complete, nu doar simple printabile.
Model de Afaceri: Un model Freemium care atrage un public larg prin platforma Sparkles și monetizează prin abonamente Premium și Creator pe platforma avansată Sparky Studio.
Strategie de Piață: Un sistem integrat în 3 faze: Validare pe marketplace-uri (Etsy, TPT), Atragere prin marketing de conținut (Blog, Pinterest) și Loializare prin Email Marketing.
Pilonul 2: Arhitectura Ecosistemului pe Trei Niveluri
Aceasta este structura finală, care organizează toate componentele.
Nivelul 1: Sparkles (Platforma Publică / "Lite")
URL-uri: create.montessori-workshops.org (ca PWA) și aplicația nativă Sparkles Android.
Public Țintă: Începători, părinți, educatori.
Funcționalități Cheie (din Prototip Interactiv Final, workshops.txt):
O interfață "aerisită, curată, simplă", care devine un PWA instalabil.
Un set de generatoare "Lite" (Pagină de Colorat, Joc de Memorie, etc.).
O pâlnie de conversie clară către Sparky Studio.
Nivelul 2: Sparky Studio (Platforma pentru Creatori)
URL: studio.montessori-workshops.org
Public Țintă: Creatori de conținut serioși, vânzători Etsy/TPT.
Funcționalități Cheie (din Generatoare Complexe, Multimedia.docx, etc.):
Hub de Creație: Cu "Prompt Magic", "Showcase" și "Proiecte Recente".
Interfața "Gemini Canvas": Cu panou de chat și panou vizual.
Module de Creație Avansate:
"Ilustrator de Cărți": Pentru a genera seturi coerente de ilustrații.
"Analizator Video": Pentru a transforma video-uri în lecții interactive.
"Generator de Secvențe Logice": Pentru exerciții de raționament.
"Scriere Iterativă": Pentru povești lungi și complexe.
Expansiune Multimedia: Integrarea generatoarelor de Voce (Speech), Video (Veo) și Muzică (Lyria).
Marketplace: Cu integrare Stripe Connect și flux de moderare "Propune pentru Showcase".
Nivelul 3: Sparky Tuner (Platforma pentru Dezvoltatori)
URL: dev.montessori-workshops.org (sau panou intern)
Public Țintă: Echipa de dezvoltare.
Rol Strategic: Laboratorul nostru de inovație pentru a integra uneltele gata făcute de pe GitHub (din google-gemini/cookbook, adk-samples, etc.) și a le transforma în agenți și unelte sigure pentru creatori.
Funcționalități Cheie:
Panou de Management al Agenților: Pentru a implementa și monitoriza agenți.
Creator's Cookbook: Locul unde gestionăm "rețetele" și ghidurile pentru Hub-ul de Resurse.
Model Tuning: Interfața pentru a lansa job-uri de fine-tuning pe Vertex AI.
Pilonul 3: Arhitectura de Fișiere a Ecosistemului Unificat
Aceasta este structura finală a workspace-ului nostru, care reflectă arhitectura pe trei niveluri.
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


Concluzia Finală: Am consolidat cu succes toate documentele și ideile într-un singur plan coerent, V40. Viziunea este completă, de la strategia de piață la arhitectura tehnică avansată și structura de fișiere. Acest document este acum singura noastră sursă de adevăr și suntem gata să începem implementarea.
