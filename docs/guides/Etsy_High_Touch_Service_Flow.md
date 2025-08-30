# Ghid Tehnic: Fluxul Serviciului Premium "Eroul Poveștii" pe Etsy

**Obiectiv:** Standardizarea procesului tehnic pentru vânzarea și livrarea cărților de povești hiper-personalizate, de la comanda pe Etsy la livrarea digitală.

## Pasul 1: Configurare Listing Etsy

-   **Tip Produs:** `Digital file`.
-   **Personalizare:** Se activează secțiunea de personalizare cu două câmpuri obligatorii: "Numele copilului" și "Tema poveștii".
-   **Instrucțiuni Post-Cumpărare:** În secțiunile "Description" și "Message to buyers", se adaugă un text clar: *"Mulțumim pentru comandă! Pentru a finaliza personalizarea, vă rugăm să încărcați 2-3 fotografii clare ale eroului poveștii folosind link-ul securizat pe care îl veți primi pe email și prin mesageria Etsy în câteva minute."*

## Pasul 2: Preluarea Automată a Comenzii

-   **Componentă:** O funcție Firebase Cloud (`pollEtsyOrders`) rulează la intervale regulate (ex: 15 min).
-   **Acțiuni:**
    1.  Apelează API-ul Etsy pentru a prelua comenzile noi și plătite pentru listing-ul specific.
    2.  Pentru fiecare comandă, creează un document în `etsy_orders_processing/{orderId}` în Firestore.
    3.  Documentul este salvat cu `status: 'new_waiting_for_photos'` și detaliile comenzii.
    4.  Un sistem intern notifică operatorul că o nouă comandă așteaptă materialele de la client.

## Pasul 3: Procesul de Creație (Dashboard Operator)

-   **Interfață:** Operatorii au un dashboard intern care listează comenzile cu statusul `photos_uploaded`.
-   **Flux de Lucru Operator:**
    1.  Selectează o comandă.
    2.  Deschide **StoryBook Studio** cu datele pre-încărcate.
    3.  **Character Studio:** Încarcă fotografiile clientului, generează și rafinează `Character Card`-ul.
    4.  **Storyboard:** Generează textul poveștii pe baza temei.
    5.  **Interactive Canvas:** Parcurge fiecare scenă, generează ilustrația și o editează iterativ până la perfecțiune.
    6.  **Finalizare:** Generează PDF-ul final. Sistemul îl încarcă în Cloud Storage și actualizează documentul comenzii cu URL-ul și statusul `completed`.

## Pasul 4: Livrarea Automată

-   **Componentă:** O funcție Firebase Cloud (`deliverFinalProduct`) este declanșată de actualizarea documentului la statusul `completed`.
-   **Acțiuni:**
    1.  Preia URL-ul securizat al PDF-ului.
    2.  Apelează API-ul Etsy pentru a trimite un mesaj clientului cu link-ul de download.
    3.  Marchează comanda pe Etsy ca fiind "Completed".