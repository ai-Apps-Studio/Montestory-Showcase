# Plan de Acțiune: Dezvoltarea "MonteStory" v1

**Obiectiv:** Construirea și lansarea primei versiuni a aplicației Android "MonteStory", concentrându-ne pe un flux de creare a poveștilor simplu, rapid și valoros.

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
    *   **Funcție:** Crearea unei noi `httpsCallable` Firebase Function numită `generateStory`.
    *   **Logic:**
        1.  Funcția va primi un `prompt` de la client.
        2.  Va verifica dacă utilizatorul este autentificat.
        3.  Va apela API-ul Gemini pentru a genera o imagine și un text.
        4.  Va returna URL-ul imaginii (după salvarea în Cloud Storage) și textul poveștii.
    *   **Motivație:** Apelarea Gemini din backend protejează cheia API și ne permite să adăugăm logică de business (ex: contorizarea utilizării) în viitor.

*   **Acțiunea 1.4: Construirea Fluxului de Generare.**
    *   **Interfață:** Pe `HomeScreen`, se va adăuga un câmp de text și un buton "Creează Povestea".
    *   **Flux:** La apăsarea butonului, aplicația va apela funcția de backend `generateStory`. În timpul așteptării, se va afișa un indicator de încărcare.
    *   **Rezultat:** La primirea răspunsului, aplicația va naviga către `StoryScreen`, transmițând imaginea și textul pentru a fi afișate.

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