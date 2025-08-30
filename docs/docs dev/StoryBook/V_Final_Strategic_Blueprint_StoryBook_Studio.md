# Plan Strategic și Tehnic Final: AI Play Studio - The Iterative Creation Engine

**Versiune:** Finală (Consolidare V35, V40, V50)  
**Status:** Arhitectură Activă

## 1. Viziune Strategică: De la Generator la Partener Creativ

Odată cu lansarea modelului `gemini-2.5-flash-image-preview`, AI Play Studio evoluează de la o colecție de unelte de generare la un **motor de creație iterativă**. Renunțăm la modelul "one-shot" și îmbrățișăm o filozofie de **co-creație conversațională**. Utilizatorul nu mai este un simplu operator, ci un regizor care colaborează cu un partener AI pentru a-și aduce viziunea la viață.

### Pilonii Strategici

1.  **Studioul de Personaje (Character Studio):** Orice creație pornește de la un personaj. Utilizatorii definesc un personaj o singură dată (prin text și/sau imagine de referință), îl perfecționează iterativ ("fă-i ochii mai mari", "adaugă-i o șapcă") și îl salvează ca un "Asset" fundamental, reutilizabil în întregul cont.

2.  **Pânza Interactivă (The Interactive Canvas):** Fiecare imagine generată este un punct de plecare. Pânza interactivă permite utilizatorilor să editeze orice element printr-un dialog natural, folosind capabilități de inpainting, outpainting și transformare bazate pe prompt-uri, direct în contextul scenei.

3.  **Regizorul de Scene (Scene Director):** Utilizatorii acționează ca niște regizori. Ei pot lua personaje și asset-uri salvate și le pot compune în scene noi și complexe, având control total asupra compoziției finale.

### Strategia de Produs (Go-to-Market)

-   **Sparkles Web (PWA Freemium):** Produsul de intrare, o aplicație web "Lite" (PWA), care oferă acces la generatoare simple și la o versiune de bază a **StoryBook Studio**. Modelul este Freemium, cu un număr limitat de generări/editări, având ca scop atragerea unei baze largi de utilizatori.
-   **Sparky Studio (Platforma Premium):** Platforma completă pentru creatori, care deblochează module avansate (Character Studio, Remix Lab, Scene Weaver), generări nelimitate și unelte de monetizare (Marketplace).

## 2. Arhitectura Tehnică Unificată

### Baza de Date (Firestore)

Ne vom baza pe o structură robustă, scalabilă, care susține noua viziune.

-   **Colecția `workspaces/{workspaceId}/characters/{characterId}`:** Stochează "Character Cards" reutilizabile.
    -   `{ userId, name, referenceImageUrl, description, createdAt }`

-   **Colecția `workspaces/{workspaceId}/projects/{projectId}`:**
    -   `productType`: "storyBookStudio" (noua denumire)
    -   `characterId`: string (referință la un document din colecția `characters`)
    -   `storyboard`: `Array<Scene>` (înlocuiește `generatedData` pentru acest modul)

-   **Interfața `Scene`:**
    -   `{ sceneId, sceneText, currentImageUrl, chatHistory: Array<Part> }`
    -   **Rol:** Fiecare scenă este o conversație independentă cu modelul AI. `chatHistory` menține contextul pentru editări iterative.

### Backend (Firebase Cloud Functions)

-   **Funcția Centrală: `generateOrEditSceneImage(workspaceId, projectId, sceneId, userPrompt)`**
    -   **Rol:** Funcția conversațională unică pentru generarea și editarea imaginilor în StoryBook Studio.
    -   **Logic:**
        1.  Citește `Project`, `Scene` și `Character Card` corespunzătoare.
        2.  Construiește un istoric de conversație (`contents`) din `scene.chatHistory`.
        3.  Adaugă noul `userPrompt` la `contents`. La prima generare, adaugă și imaginea de referință a personajului.
        4.  Apelează `gemini-2.5-flash-image-preview` cu întregul istoric.
        5.  Salvează noua imagine în Cloud Storage.
        6.  Actualizează `scene.chatHistory` și `scene.currentImageUrl` în Firestore.
        7.  Returnează noua imagine și textul generat către client.

## 3. Procesul de Implementare (Exemplu: StoryBook Studio)

1.  **Analiză:** Studiem capabilitățile din `Get Started with Gemini 2.5 Flash Image.md` (character consistency, chat mode, inpainting).
2.  **Traducere:** Scriem funcția de backend `generateOrEditSceneImage` în TypeScript, conform logicii de mai sus.
3.  **Integrare:**
    -   Refactorizăm complet modulul `StoryBookModule` în noul `StoryBookStudioModule`.
    -   Creăm o nouă interfață de tip "Storyboard" unde fiecare scenă este un card interactiv.
    -   Fiecare card va avea o zonă pentru imagine, textul scenei și un input de chat pentru a trimite prompt-uri de editare către funcția de backend.
4.  **Documentare:** Actualizăm "Creator's Cookbook" cu un ghid despre cum să folosești noul StoryBook Studio pentru a crea povești cu personaje consistente și editări live.