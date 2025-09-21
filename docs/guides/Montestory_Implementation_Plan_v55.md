# Plan de Implementare v55: "Montestory" - Android Storybook Video Generator

**Obiectiv:** Consolidarea viziunii strategice și tehnice pentru dezvoltarea aplicației Android "Montestory". Acest plan se concentrează pe crearea unui flux complet, de la idee la un videoclip animat monetizabil pe YouTube, folosind ca bază tehnică exemplul `Animated_Story_Video_Generation_gemini.ipynb`.

## 1. Viziune Strategică (v55)

Ne concentrăm exclusiv pe **Montestory**, o aplicație Android care permite utilizatorilor (părinți, educatori) să creeze povești video animate, personalizate. Produsul final nu este doar un videoclip, ci un pachet de conținut gata pentru a fi publicat și monetizat pe platforme precum YouTube.

-   **Produsul Principal:** Aplicația Android "Montestory".
-   **Fluxul de Creație:** Un proces ghidat, în pași, inspirat de fluxul liniar din notebook-ul de referință. Utilizatorul definește o temă, AI-ul generează un storyboard, iar apoi întregul pachet video este creat printr-o singură acțiune.
-   **Output Final:** Un fișier video MP4 și un pachet de metadate SEO (titlu, descriere, tag-uri) optimizate pentru YouTube.
-   **Monetizare:** Se va axa pe creatorii de conținut care doresc să populeze canale de YouTube pentru copii cu material original, de calitate.

## 2. Arhitectura Tehnică

Vom implementa un backend robust pe Firebase Cloud Functions care orchestrează întregul proces, similar cu logica din notebook-ul Python, dar adaptat pentru un mediu de producție scalabil.

### Pasul 1: Definirea Modelului de Date (Firestore)

Vom actualiza interfața `Project` pentru a include noile câmpuri necesare pentru video și SEO. Această modificare asigură că putem stoca toate artefactele generate într-un singur loc.

**Locație:** `/home/user/sparky-studio-work/docs/Lite/index-tsx-lite.md` (pentru a menține consistența tipurilor în monorepo).

**Modificări:**
-   Adăugarea unui câmp `youtubeSeoContent` la interfața `Project`.
-   Asigurarea că `animatedVideoUrl` este prezent.

### Pasul 2: Crearea Funcției de Backend Orchestrator

Vom crea o singură funcție HTTPS Callable care gestionează întregul proces de generare. Aceasta înlocuiește rularea manuală a unui notebook și asigură scalabilitate și securitate.

-   **Funcție Cloud:** `generateAnimatedStorybook(data: { projectId: string }, context)`
-   **Locație:** `functions/src/index.ts` (sau un fișier dedicat, ex: `functions/src/video.ts`)
-   **Logic:**
    1.  **Validare:** Verifică autentificarea utilizatorului și permisiunile (`context.auth`).
    2.  **Preluare Date:** Citește documentul `Project` din Firestore folosind `projectId`. Proiectul trebuie să conțină deja un `storyboard` generat (o listă de scene cu text și prompt-uri pentru imagini).
    3.  **Generare SEO pentru YouTube (NOU):**
        -   Construiește un prompt pentru Gemini pe baza temei poveștii din `project.configData`.
        -   **Prompt Exemplu:** `"Generează un titlu SEO-friendly (maxim 70 de caractere), o descriere detaliată (2-3 paragrafe) și o listă de 15 tag-uri relevante pentru YouTube pentru o poveste animată pentru copii cu tema: '[tema poveștii]'."`
        -   Apelează Gemini și parsează răspunsul JSON.
    4.  **Generare Narațiune Completă:**
        -   Concatenează `audio_text` din toate scenele storyboard-ului.
        -   Apelează API-ul Text-to-Speech pentru a genera un singur fișier audio `narration.mp3`.
        -   Salvează fișierul în Cloud Storage.
    5.  **Generare Imagini (în Paralel):**
        -   Pentru fiecare scenă din storyboard, generează o imagine folosind Imagen API (`imagen-3.0-generate-002`).
        -   Prompt-ul pentru fiecare imagine va fi o combinație între `image_prompt` și `character_description` din scenă pentru a asigura consistența.
        -   Salvează fiecare imagine în Cloud Storage (ex: `images/{projectId}/{sceneId}.jpg`).
    6.  **Asamblare Video (Server-Side):**
        -   Folosind o bibliotecă robustă precum `fluent-ffmpeg`, combină imaginile și fișierul audio `narration.mp3`. Durata fiecărei imagini va fi calculată proporțional cu lungimea textului narat pentru scena respectivă.
        -   Combină toate clipurile într-un singur fișier MP4.
    7.  **Finalizare:**
        -   Salvează videoclipul final în Cloud Storage.
        -   Actualizează documentul `Project` în Firestore cu `animatedVideoUrl` și noul obiect `youtubeSeoContent`.

### Pasul 3: Implementarea în Aplicația Android "Montestory"

Aplicația va fi dezvoltată în Kotlin cu Jetpack Compose, conform direcției strategice.

-   **Ecranul de Creație:**
    1.  Un câmp de text unde utilizatorul introduce tema poveștii (ex: "o vulpe care învață să zboare").
    2.  Un buton "Generează Storyboard". Acesta apelează o funcție de backend (`generateStoryScenes`) care returnează un array de obiecte `Scene` (similar cu output-ul din notebook).
-   **Ecranul de Editare Storyboard:**
    1.  Afișează scenele generate într-o listă. Utilizatorul poate edita textul fiecărei scene.
    2.  Un buton proeminent **[🎬 Generează Videoclipul Animat]**.
-   **Fluxul de Generare Video:**
    1.  La apăsarea butonului, aplicația apelează funcția de backend `generateAnimatedStorybook` cu `projectId`.
    2.  Afișează o stare de încărcare (ex: "Generăm magia... Acest proces poate dura câteva minute.").
    3.  Aplicația ascultă (listen) la modificările documentului `Project` din Firestore.
-   **Ecranul de Rezultat:**
    1.  Când `animatedVideoUrl` și `youtubeSeoContent` apar în document, aplicația navighează către acest ecran.
    2.  Afișează player-ul video cu rezultatul final.
    3.  Afișează câmpuri de text (read-only) cu titlul, descrierea și tag-urile generate pentru YouTube, cu butoane de "Copiere" pentru fiecare, facilitând publicarea.