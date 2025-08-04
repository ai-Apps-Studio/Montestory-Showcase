Blueprint Suprem V30: Arhitectura și Roadmap-ul Final "Sparky"
Obiectiv General: Consolidarea tuturor planurilor strategice într-o viziune unificată și rafinată. Vom construi un ecosistem format dintr-o platformă web premium ("Sparky Studio") și o aplicație mobilă "Create", ambele dezvoltate într-un singur workspace Firebase Studio și alimentate de un backend comun, cu un focus pe experiența utilizatorului și construirea unei comunități active.
Pilonul 1: Arhitectura Ecosistemului Unificat
Strategia Centrală: Un singur backend, un singur set de date, două interfețe client (web și mobil). Această abordare maximizează eficiența dezvoltării și asigură o experiență coerentă pentru utilizator.
1.1. Backend-ul Comun (Firebase)
Workspace: Un singur workspace, "Sparky Studio WsDev", în Firebase Studio ca unic punct de adevăr.
Bază de Date (Firestore): O singură bază de date va stoca toate informațiile: conturi de utilizator, proiecte (workshops), pachete generate (generated_packages), și iteme de marketplace (marketplace_items).
Funcții Cloud: Toată logica de business va fi centralizată în funcții Firebase.
Autentificare: Un singur sistem de autentificare Firebase va gestiona toți utilizatorii, cu un sistem de roluri (free, premium, creator) implementat prin Custom Claims.
Stocare și Versionare (Refactorizare): Firebase Storage va fi folosit pentru a implementa "Artifact Storage". Fiecare pachet generat va fi salvat ca o versiune distinctă, asigurând că munca nu este niciodată pierdută și permițând un istoric complet al versiunilor.
1.2. Platforma Web Premium (studio.montessori-workshops.org)
Rol: Produsul nostru principal. Un "Creative IDE" complet pentru creatorii de conținut educațional.
Design: Arhitectură "mobile-first".
Interfața Cheie: Designul "Gemini Canvas" (chat conversațional + panou vizual).
1.3. Aplicația Mobilă "Create" (Android)
Rol: Motorul de marketing și unealta de creație rapidă "on-the-go".
Tehnologie: Dezvoltată folosind React Native + Expo în același workspace.
Funcționalitate: Oferă un set limitat de generatoare "Lite" și acționează ca o pâlnie de conversie (funnel) către platforma web premium.
Pilonul 2: Roadmap-ul de Implementare Consolidat și Rafinat
Acesta este planul de acțiune, fazat, pentru a construi și lansa ecosistemul.
Faza 1: Construirea Platformei Web și a Fundației Comunitare
Scop: Crearea nucleului Sparky Studio și a primelor elemente de angajament.
Acțiuni Detaliate:
Implementarea Paginilor Publice: Crearea LandingPage cu secțiunile "Hero", "Wow Feature" și "Showcase", a paginilor Docs și Support, și a fluxului de autentificare complet.
Onboarding Interactiv (Îmbunătățire): Implementarea unui mini-tur ghidat la prima logare, care ajută utilizatorul să creeze un prim produs simplu, oferind o victorie imediată.
Construirea "Hub-ului Creatorului": Implementarea panoului de bord post-login cu "Promptul Magic" și tab-urile "Hub-ul Meu", "Showcase" și "Resurse". Se vor proiecta stări goale (empty states) inteligente, care invită la acțiune.
Dezvoltarea Interfeței "Gemini Canvas": Construirea layout-ului adaptiv și a fluxului de creație conversațională.
Integrarea Primilor Agenți AI: Implementarea agentului "Strateg de Marketing" ca prim exemplu de unealtă inteligentă.
Faza 2: Lansarea Uneltelor de Monetizare și a Marketplace-ului V1
Scop: Oferirea de unelte pentru monetizare și stimularea contribuției comunității.
Acțiuni Detaliate:
Crearea "Publishing Hub": O secțiune în editor pentru a genera conținut de marketing optimizat pentru Etsy și TPT.
Implementarea Marketplace-ului Intern: Integrarea Stripe Connect pentru a permite creatorilor să-și listeze produsele spre vânzare.
Lansarea Funcționalității "Propune pentru Showcase": Crearea fluxului de moderare pentru a alimenta galeria publică cu conținut de la comunitate.
Faza 3: Expansiune Mobilă și Angajament pe Termen Lung
Scop: Extinderea ariei de acoperire și construirea unei comunități loiale.
Acțiuni Detaliate:
Dezvoltarea și Lansarea Aplicației Mobile "Create" (incluzând adaptarea componentelor "Lite", pâlnia de conversie și publicarea în Google Play Store).
Implementarea Gamificării: Introducerea unui sistem de realizări (achievements) pentru a încuraja utilizarea constantă.
Crearea Centrului Comunitar: Dezvoltarea unui forum sau a unei secțiuni de discuții unde creatorii pot interacționa, colabora și oferi feedback.
Faza 4: Inteligența Proactivă și Consultanță
Scop: Transformarea platformei dintr-o unealtă reactivă într-un partener proactiv.
Acțiuni Detaliate:
Implementarea Sincronizării Datelor de Performanță de pe Etsy/TPT.
Dezvoltarea Agentului "Consultant de Business", care folosește aceste date pentru a oferi recomandări.
Evoluția Hub-ului Creatorului (Îmbunătățire): Adăugarea secțiunii "Sugestii pentru Tine", unde Sparky oferă proactiv idei de proiecte noi și lansează provocări creative săptămânale.
Concluzia Finală: Acest blueprint unificat, V31, este acum ghidul nostru final. El consolidează toate planurile anterioare și le îmbogățește cu noi straturi de valoare axate pe experiența utilizatorului și construirea comunității. Ne concentrăm pe o singură platformă web puternică și o aplicație mobilă complementară, ambele construite pe o fundație tehnică solidă și unificată. Viziunea este clară, pașii sunt definiți. Suntem gata de implementare.
