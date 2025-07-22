# Plan Strategic V26: Faze de Dezvoltare - De la Manual la Automat

Acest document consolidează toate planurile anterioare (V20-V25) într-o singură foaie de parcurs coerentă. El clarifică distincția între obiectivele pe termen scurt (monetizare rapidă) și viziunea pe termen lung (platformă automatizată).

**Viziunea pe Termen Lung (Destinația Finală):**
Crearea unei platforme unificate (web și mobil) unde creatorii Pro își pot conecta conturile, genera produse cu ajutorul AI-ului, publica automat pe piețe externe și gestiona întregul ciclu de viață al produselor lor.

---

### Faza 1 (Curentă): Monetizare Manuală și Validare

**Scop:** Obținerea de venituri și validarea conceptului cât mai rapid posibil, fără dependențe externe (aprobări API). Această fază este un pas pragmatic și nu compromite arhitectura pe termen lung.

*   **Pasul 1.1: Optimizare "Mobile-First" a Sparky Studio**
    *   **Acțiune:** Asigurarea că interfața de creație este complet funcțională și intuitivă pe dispozitive mobile, prin design responsiv.

*   **Pasul 1.2: Construirea Modulului de Export Manual (din Planul V24)**
    *   **Acțiune:** Crearea unei interfețe "Pregătire pentru Listare" care centralizează toate elementele (titlu, descriere, imagini, fișier PDF) pentru un proces de "copy-paste" rapid către Etsy.

*   **Pasul 1.3: Crearea unui Portofoliu Public (din Planul V25)**
    *   **Nume Clarificat:** Această funcționalitate se va numi **"Portofoliu Public"** pentru a o distinge de viitorul "Showcase Hub" comunitar.
    *   **Acțiune (Admin):** Implementarea unei funcționalități de administrare pentru a marca anumite proiecte ca "featured" și pentru a adăuga manual URL-ul listării de pe Etsy.
    *   **Acțiune (Public):** Afișarea acestor proiecte pe pagina de prezentare (`LandingPage`) ca dovezi concrete ale capacităților aplicației, cu link-uri către magazinul Etsy.

---

### Faza 2 (Termen Mediu): Automatizare și Integrare API

**Scop:** Eliminarea procesului manual de publicare prin integrarea directă cu API-urile externe, odată ce conceptul a fost validat și avem un caz de utilizare solid pentru a solicita cheile API.

*   **Pasul 2.1: Implementarea Fluxului de Autentificare OAuth (din Planul V22)**
    *   **Acțiune:** Crearea funcționalității care permite utilizatorilor (inițial doar adminul, ulterior și creatorii Pro) să-și conecteze în siguranță conturile Etsy și TPT.

*   **Pasul 2.2: Construirea Modulului de Publicare Automatizată (din Planul V21)**
    *   **Acțiune:** Înlocuirea modalului de export manual cu un modal de publicare automată.
    *   **Backend:** Implementarea funcției `publishProduct` care folosește token-urile obținute la pasul anterior pentru a crea listări direct pe platformele externe.

*   **Pasul 2.3: Construirea Modulului de Gestiune a Produselor (din Planul V23)**
    *   **Acțiune:** Crearea panoului de administrare pentru a vizualiza, sincroniza și gestiona statusul produselor deja publicate prin API.

---

### Faza 3 (Termen Lung): Platformă Multi-User și Ecosistem

**Scop:** Extinderea Sparky Studio într-o platformă completă, cu funcționalități comunitare și personalizare avansată.

*   **Pasul 3.1: Arhitectură Unificată Web & Mobil (din Planul V20)**
    *   **Acțiune:** Refactorizarea componentelor React pentru a putea fi partajate cu o viitoare aplicație mobilă nativă, asigurând o experiență consistentă.

*   **Pasul 3.2: Lansarea Platformei pentru Creatori Pro (din Planul V22)**
    *   **Acțiune:** Deschiderea funcționalităților de conectare și publicare automată pentru utilizatorii cu abonament Pro.

*   **Pasul 3.3: Crearea "Sparky Showcase Hub" (din Planul V19.200)**
    *   **Acțiune:** Implementarea marketplace-ului intern unde creatorii pot partaja și vinde șabloane de proiecte altor utilizatori ai platformei.

*   **Pasul 3.4: Hiper-Personalizare și Fine-Tuning AI (din Planul V13)**
    *   **Acțiune:** Implementarea sistemului automat de colectare a datelor și de fine-tuning continuu al modelului AI pentru a învăța stilul fiecărui creator și a oferi sugestii din ce în ce mai relevante.

Acest plan structurat asigură că fiecare fază aduce valoare imediată, construind în același timp fundația pentru următoarea, fără a crea conflicte tehnice sau strategice.