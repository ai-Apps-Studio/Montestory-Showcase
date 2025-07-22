# Plan de Implementare: Modulul de Publicare Multi-User (Etsy/TPT)

Acest document detaliază pașii tehnici pentru implementarea **Fazei 2** din Planul Strategic V22, cu focus pe funcționalitatea multi-user.

**Obiectiv:** Crearea unui flux complet și securizat care permite utilizatorilor Pro să-și conecteze conturile externe și să publice produse.

---

### Partea 1: Backend - Stocarea Datelor și Fluxul OAuth

**Pasul 1.1: Structura de Date în Firestore**

Vom crea o subcolecție pentru fiecare utilizator pentru a stoca în siguranță token-urile de autentificare pentru fiecare platformă.

*   **Cale:** `users/{userId}/connections/{platformId}`
    *   `userId`: ID-ul utilizatorului din Firebase Authentication.
    *   `platformId`: Un identificator unic pentru platformă (ex: `etsy`, `tpt`).

*   **Structura Documentului (`etsy`):**
    ```json
    {
      "platformName": "Etsy",
      "shopName": "NumeleMagazinuluiUtilizatorului",
      "shopId": "12345678",
      "accessToken": "ENCRYPTED_ACCESS_TOKEN",
      "refreshToken": "ENCRYPTED_REFRESH_TOKEN",
      "expiresAt": "Firebase Timestamp",
      "scopes": ["listings_w", "listings_r"],
      "lastRefreshed": "Firebase Timestamp"
    }
    ```
    *Notă: Token-urile vor fi criptate înainte de a fi stocate pentru un nivel suplimentar de securitate.*

**Pasul 1.2: Crearea Funcțiilor Cloud pentru Fluxul OAuth**

Aceste funcții vor gestiona conectarea contului unui utilizator.

1.  **`initiateOAuth(data)` - Funcție Callable**
    *   **Input:** `{ platform: 'etsy' }`
    *   **Logica:**
        *   Verifică dacă utilizatorul este autentificat.
        *   Generează URL-ul de autorizare OAuth 2.0 pentru platforma specificată, incluzând `client_id`, `redirect_uri`, `scopes` și un parametru `state` unic pentru securitate.
    *   **Output:** `{ authorizationUrl: 'https://www.etsy.com/oauth/connect?...' }`

2.  **`handleEtsyOAuthCallback(req, res)` - Funcție HTTP**
    *   **Logica:**
        *   Aceasta este `redirect_uri` configurată în panoul de dezvoltator Etsy.
        *   Extrage `code` și `state` din parametrii query.
        *   Validează parametrul `state`.
        *   Folosește `code`, `client_id` și `client_secret` pentru a face un apel server-to-server către Etsy și a obține `access_token` și `refresh_token`.
        *   Criptează token-urile.
        *   Salvează token-urile criptate și alte detalii (shopName, expiresAt) în Firestore la calea `users/{userId}/connections/etsy`.
        *   Redirecționează utilizatorul înapoi la pagina de setări din aplicație cu un mesaj de succes.

---

### Partea 2: Backend - Adaptarea Funcției `publishProduct`

Funcția existentă va fi modificată pentru a acționa în numele utilizatorului.

*   **Fișier:** `sparky-tuner/src/publish.ts`
*   **Modificări în `publishProduct = functions.https.onCall(async (data, context) => { ... })`:**
    1.  **Permisiuni:** Se verifică doar dacă utilizatorul este autentificat: `if (!context.auth) { ... }`. Se poate adăuga ulterior o verificare a rolului "Pro".
    2.  **Preluare Token-uri:**
        ```typescript
        const userId = context.auth.uid;
        const connectionRef = admin.firestore().doc(`users/${userId}/connections/etsy`);
        const connectionSnap = await connectionRef.get();

        if (!connectionSnap.exists) {
          throw new functions.https.HttpsError('failed-precondition', 'Contul Etsy nu este conectat.');
        }
        
        let tokens = decrypt(connectionSnap.data()); // Funcție de decriptare
        ```
    3.  **Reîmprospătare Token (dacă e necesar):**
        ```typescript
        if (isTokenExpired(tokens.expiresAt)) {
            tokens = await refreshEtsyToken(tokens.refreshToken);
            await connectionRef.set(encrypt(tokens), { merge: true });
        }
        ```
    4.  **Apel API:** Se folosește `tokens.accessToken` pentru a autentifica apelul către API-ul Etsy.

---

### Partea 3: Frontend - Interfața pentru Utilizator

**Pasul 3.1: Crearea Paginii de Setări "Conexiuni" (`ConnectionsSettings.tsx`)**

*   **Funcționalitate:**
    *   Afișează o listă de platforme disponibile (Etsy, TPT).
    *   Pentru fiecare, afișează statusul: "Neconectat" sau "Conectat ca 'NumeMagazin'".
    *   Butonul "Conectează" va apela funcția `initiateOAuth` și va redirecționa utilizatorul la URL-ul primit.
    *   Butonul "Deconectează" va șterge documentul corespunzător din Firestore.

**Pasul 3.2: Modificarea Componentei `PublishModal.tsx`**

*   **Logica:**
    *   La deschidere, modalul va verifica dacă există conexiuni active pentru utilizatorul curent.
    *   Checkbox-urile pentru platforme (Etsy, TPT) vor fi active doar dacă există o conexiune validă.
    *   Dacă o platformă nu este conectată, se va afișa un mesaj informativ cu un link către pagina de setări: `"Pentru a publica pe Etsy, trebuie mai întâi să vă conectați contul."`

Acest plan asigură o arhitectură robustă și sigură, pregătită pentru a oferi valoare direct creatorilor Pro.