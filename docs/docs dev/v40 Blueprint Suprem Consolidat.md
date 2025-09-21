Blueprint Suprem Consolidat: Arhitectura și Roadmap-ul Final
Obiectiv General: Consolidarea tuturor planurilor strategice într-o viziune unificată. Vom construi un ecosistem format dintr-o platformă web premium (**Montessori Studio**) și o aplicație mobilă **MonteStory**, ambele dezvoltate într-un singur workspace și alimentate de un backend comun.
Pilonul 1: Arhitectura Tehnică Unificată
Strategia Centrală: Un singur backend, un singur set de date, două interfețe client (web și mobil). Această abordare maximizează eficiența dezvoltării și asigură o experiență coerentă pentru utilizator.
1.1. Backend-ul Comun (Firebase)
Workspace: Vom folosi un singur workspace, "Montessori Studio WsDev", ca unic punct de adevăr pentru întregul proiect.
Bază de Date (Firestore): O singură bază de date va stoca toate informațiile: conturi de utilizator, proiecte (workshops), pachete generate, și iteme de marketplace (marketplace_items).
Funcții Cloud: Toată logica de business va fi centralizată în funcții Firebase. Aceleași funcții (generateContent, createPackage, syncPerformanceData, generateMarketingContent) vor fi apelate atât de aplicația web, cât și de cea mobilă.
Autentificare: Un singur sistem de autentificare Firebase va gestiona toți utilizatorii, cu un sistem de roluri (free, premium, creator) implementat prin Custom Claims.
1.2. Platforma Web Premium "Montessori Studio" (studio.montessori-workshops.org)
Rol: Produsul nostru principal. Un "Creative IDE" complet pentru creatorii de conținut educațional.
Design: Va fi construit pe o arhitectură "mobile-first", asigurând o experiență perfectă pe desktop, tabletă și browser mobil.
Interfața Cheie: Va implementa designul "Gemini Canvas", cu un panou de chat conversațional pentru interacțiunea cu AI-ul și un panou "Canvas" unde prind viață creațiile.
1.3. Aplicația Mobilă "MonteStory" (Android)
Rol: Principalul nostru motor de marketing și unealta de creație rapidă "on-the-go" (parte din Nivelul 1 - Public).
Tehnologie: Va fi dezvoltată folosind React Native + Expo în același workspace, permițând refolosirea logicii și a componentelor.
Funcționalitate: Va oferi un set limitat de generatoare simple și va acționa ca o pâlnie de conversie (funnel), ghidând utilizatorii către beneficiile complete ale platformei web premium după un număr de generări gratuite.
Pilonul 2: Roadmap-ul de Implementare Consolidat
Acesta este planul de acțiune, fazat, pentru a construi ecosistemul.
Faza 1: Construirea Platformei Web "Montessori Studio"
Scop: Crearea nucleului platformei premium.
Acțiuni Detaliate:
Implementarea Paginilor Publice: Crearea LandingPage cu secțiunile "Hero", "Wow Feature" și "Showcase", a paginilor Docs și Support, și a fluxului de autentificare complet (Login/Register).
Construirea "Hub-ului Creatorului": Implementarea panoului de bord post-login cu "Promptul Magic" și tab-urile "Hub-ul Meu" (cu Proiecte Recente și Pachete Generate), "Showcase" și "Resurse".
Dezvoltarea Interfeței "Gemini Canvas": Construirea layout-ului adaptiv (split-screen pe desktop, tab-uri pe mobil) și a fluxului de creație conversațională, unde cardurile "Open Canvas" din chat activează editorul WorkshopEditor.
Integrarea Primilor Agenți AI: Implementarea agentului "Strateg de Marketing" ca prim exemplu de unealtă inteligentă în panoul de chat.
Faza 2: Lansarea Uneltelor de Publicare și a Marketplace-ului
Scop: Oferirea de unelte pentru monetizare și comunitate.
Acțiuni Detaliate:
Crearea "Publishing Hub": O secțiune în editor care folosește un agent AI pentru a genera conținut de marketing optimizat (titluri, descrieri, tag-uri) pentru Etsy și TPT, cu butoane de "Copy" pentru transfer manual eficient.
Implementarea Marketplace-ului Intern: Integrarea Stripe Connect pentru a permite creatorilor PRO să-și listeze produsele spre vânzare. Include un flux de onboarding pentru conectarea conturilor Stripe și funcții de backend pentru a gestiona plățile cu comision.
Lansarea Funcționalității "Propune pentru Showcase": Crearea unui flux de moderare unde creatorii pot propune ateliere, iar un admin le poate aproba pentru a apărea în galeria publică (marketplace_items cu price: 0).
Faza 3: Dezvoltarea și Lansarea Aplicației Mobile "MonteStory"
Scop: Extinderea ariei de acoperire și atragerea de noi utilizatori.
Acțiuni Detaliate:
Dezvoltarea aplicației mobile **MonteStory** folosind React Native + Expo în același workspace.
Adaptarea componentelor "Lite" (ex: Pagină de Colorat, Joc de Memorie) și conectarea la backend-ul existent, trimițând client: 'mobile' pentru a aplica limitările (watermark, etc.).
Implementarea pâlniei de conversie care, după un număr de generări, direcționează utilizatorul către platforma web.
Publicarea în Google Play Store.
Faza 4: Inteligența Avansată - AI-ul devine Consultant
Scop: Transformarea platformei dintr-o unealtă reactivă într-un partener proactiv.
Acțiuni Detaliate:
Implementarea funcțiilor de backend pentru sincronizarea datelor de performanță (vânzări, vizualizări) de pe Etsy/TPT.
Dezvoltarea agentului "Consultant de Business", care folosește aceste date pentru a oferi creatorilor recomandări strategice personalizate direct în interfața de chat.
Concluzia Finală: Acest blueprint unificat, consolidat pe baza tuturor planurilor, este acum ghidul nostru final. Ne concentrăm pe o singură platformă web puternică (**Montessori Studio**) și o aplicație mobilă complementară (**MonteStory**), ambele construite pe o fundație tehnică solidă și unificată. Viziunea este clară, pașii sunt definiți. Suntem gata de implementare.
