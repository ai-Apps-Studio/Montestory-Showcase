# Plan de Acțiune: Dezvoltarea "MonteStory" v1

**Obiectiv:** Construirea și lansarea primei versiuni a aplicației Android "MonteStory", implementând un flux de creare a poveștilor **iterativ și conversațional**, inspirat de demo-ul Gemini Storybook.

---

### Faza 1: Fundația Tehnică și Prototipul Inițial (MVP)

**Scop:** Configurarea proiectului React Native și implementarea fluxului de bază pentru generarea unei singure pagini de poveste.

*   **Acțiunea 1.1: Pregătirea Mediului de Dezvoltare Mobil.**
    *   **Proiect:** Vom folosi directorul `packages/sparkles-mobile` ca bază pentru noua aplicație "MonteStory".
    *   **Dependințe:** Verificarea și actualizarea `package.json` pentru a include:
        *   `@react-navigation/native` și dependințele asociate (`native-stack`, `safe-area-context`, `screens`).
        *   SDK-urile Firebase pentru React Native: `@react-native-firebase/app`, `@react-native-firebase/auth`, `@react-native-firebase/firestore`.
        *   Un client HTTP (ex: `axios`) pentru a apela funcția de backend Gemini.
    *   **Configurare:** Confirmarea că proiectul Android (`packages/sparkles-mobile/android`) este corect configurat cu fișierul `google-services.json` pentru a se conecta la Firebase.

*   **Acțiunea 1.2: Implementarea Structurii de Navigare.**
    *   **Arhitectură:** Crearea unei structuri de navigare de tip "stack" folosind React Navigation.
    *   **Ecrane Inițiale:**
        *   `HomeScreen`: Ecranul principal unde utilizatorul poate introduce un prompt pentru a crea o poveste.
        *   `StoryScreen`: Ecranul unde va fi afișată imaginea și textul generate.

*   **Acțiunea 1.3: Crearea Funcției de Backend Securizate.**
    *   **Locație:** În directorul `functions/src/`.
    *   **Funcție:** Crearea unei noi `httpsCallable` Firebase Function numită `generateOrEditStoryScene`.
    *   **Logic:**
        1.  Funcția va primi un `userPrompt` și, opțional, un `chatHistory` (istoricul conversației pentru scena curentă).
        2.  Va verifica dacă utilizatorul este autentificat.
        3.  Va construi un istoric de conversație și va apela API-ul Gemini (ex: `gemini-2.5-flash-image-preview`) pentru a genera sau modifica o imagine și un text.
        4.  Va salva noua imagine în Cloud Storage.
        5.  Va returna noul URL al imaginii, textul actualizat și istoricul conversației.
    *   **Motivație:** Această abordare conversațională este esențială pentru experiența de "regizare" iterativă și protejează cheia API.
*   **Acțiunea 1.4: Construirea Fluxului de Generare.**
   *   **Interfață:**
        *   `HomeScreen`: Un câmp de text și un buton "Începe Aventura".
        *   `StoryScreen`: Afișează imaginea și textul. Dedesubt, conține un câmp de chat și un buton "Trimite" pentru a permite editarea iterativă.
    *   **Flux:**
        1.  Pe `HomeScreen`, utilizatorul introduce promptul inițial.
        2.  Aplicația apelează `generateOrEditStoryScene` și navighează către `StoryScreen` cu primul rezultat.
        3.  Pe `StoryScreen`, fiecare mesaj nou trimis din chat re-apelează funcția de backend cu noul prompt și istoricul conversației, actualizând scena în timp real.
---

### Faza 2: Extinderea Funcționalităților de Bază

**Scop:** Transformarea prototipului într-o aplicație utilizabilă, cu conturi de utilizator și persistența datelor.

*   **Acțiunea 2.1: Autentificare Utilizator.**
    *   Integrarea Firebase Authentication cu fluxuri pentru Înregistrare și Autentificare (Email/Parolă și Google Sign-In).
    *   Crearea ecranelor `LoginScreen`, `RegisterScreen` și protejarea `HomeScreen`.

*   **Acțiunea 2.2: Salvarea și Vizualizarea Poveștilor.**
    *   **Firestore:** Definirea structurii `users/{userId}/stories/{storyId}` pentru a stoca poveștile create.
    *   **Interfață:** Adăugarea unui buton "Salvează" pe `StoryScreen` și crearea unui nou ecran, `MyStoriesScreen`, accesibil dintr-un tab sau meniu, unde utilizatorii își pot vedea creațiile.

---

### Faza 3: Introducerea Conceptului de "Atelier Montessori"

**Scop:** Trecerea de la povești simple la pachete de materiale educaționale complete.

*   **Acțiunea 3.1: Generare de Materiale Multiple.**
    *   Actualizarea funcției de backend `generateStory` pentru a returna, pe lângă poveste, și un set de date structurat pentru:
        *   **Carduri în 3 Părți:** (obiect, descriere).
        *   **Carduri de Secvențiere:** (ordinea scenelor din poveste).

*   **Acțiunea 3.2: Crearea Vederii "Atelier".**
    *   Dezvoltarea unui nou ecran, `WorkshopView`, care prezintă într-un mod organizat și atractiv toate elementele pachetului: povestea, cardurile, etc.

*   **Acțiunea 3.3: Funcționalitate de Export (PDF).**
    *   Integrarea unei biblioteci client-side sau server-side pentru a genera un fișier PDF multi-pagină, gata de tipărit, direct din aplicație.