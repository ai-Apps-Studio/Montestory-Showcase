# Plan de Implementare: Module Terapeutice și de Intervenție

**Obiectiv:** Adaptarea și extinderea platformei AI Play Studio pentru a crea materiale terapeutice personalizate, bazate pe dovezi științifice, pentru diverse nevoi, inclusiv terapia prin reminiscență pentru seniori și strategii de intervenție pentru copii cu ADHD.

## Viziune Strategică

Acest pilon transformă platforma dintr-o unealtă educațională/de divertisment într-un **instrument de asistență terapeutică**. Valoarea socială și emoțională a acestui caz de utilizare este imensă și ne deschide o piață complet nouă: terapeuți, îngrijitori, și familii care caută modalități de a se conecta cu cei dragi.

**Produsul Final:** Un pachet digital "Povestea Vieții", care poate include:
-   **Carte de Povești Personalizată:** O scurtă poveste bazată pe amintiri, fotografii vechi și locuri dragi.
-   **Carduri de Conversație:** Imagini vechi transformate în carduri de înaltă calitate, cu întrebări simple pe spate pentru a stimula memoria ("Cine era în această poză?", "Unde a fost făcută această fotografie?").
-   **Video Animat Terapeutic:** O animație scurtă și blândă, generată cu Veo, care combină fotografiile, o narațiune caldă și muzică din perioada relevantă a vieții persoanei. Acesta este produsul de impact maxim.
-   **Pachet de Intervenție ADHD:** Un set de materiale care include o poveste socială modelând un comportament țintă, carduri cu strategii de coping, un planificator vizual și un ghid pentru părinți/educatori bazat pe cercetare.

## Procesul Tehnic și de Business
 
### Pasul 1: Adaptarea Modulului "Montessori Workshop Creator"

-   **Character Studio:** Va fi adaptat pentru a procesa fotografii vechi, alb-negru sau deteriorate, folosind AI pentru a le restaura și coloriza (opțional). Personajul nu mai este un "erou", ci "protagonistul amintirilor".
-   **Montessori Workshop Creator:** Modulul va avea o nouă opțiune de configurare: **"Persona"** (Copil / Senior). Când "Senior" este selectat, interfața și logica se adaptează:
-   **Montessori Workshop Creator:** Modulul va avea o nouă opțiune de configurare: **"Abordare Pedagogică"** (`Montessori`, `Intervenție ADHD`, `Terapie Reminiscență`). Aceasta va schimba dinamic interfața și logica AI:
    -   Pentru `Intervenție ADHD`, câmpul "Temă" devine **"Obiectiv de Intervenție"** (ex: "Managementul timpului", "Așteptarea rândului").
    -   Pentru `Terapie Reminiscență`, câmpul "Temă" devine **"Temă pentru Amintiri"** (ex: "Anii '70", "Nunta").
    -   Prompturile AI sunt modificate radical pentru a genera conținut specific fiecărei abordări, inclusiv citarea principiilor terapeutice în ghidurile pentru părinți/îngrijitori.

### Pasul 2: Crearea unui Nou Listing pe Etsy

-   **Nume:** "Cadou Personalizat pentru Bunici - Povestea Vieții Tale în Imagini și Video"
-   **Descriere:** Se va axa pe beneficiile emoționale și terapeutice, menționând stimularea memoriei și crearea de momente prețioase de conectare.
-   **Input Client:** Clientul va fi ghidat să încarce 5-10 fotografii din diferite perioade ale vieții persoanei și să ofere câteva detalii cheie (nume, locuri, evenimente importante).

### Pasul 3: Dezvoltarea Funcționalităților Specifice (în SaaS)

-   **Integrare Muzică:** Modulul "Video Storyteller" va fi extins pentru a permite adăugarea de muzică de fundal, eventual cu sugestii AI bazate pe decada aleasă (ex: muzică din anii '60).
-   **Generator de Întrebări:** O funcție AI care, pe baza unei fotografii, generează întrebări deschise pentru a facilita discuțiile (ex: "Ce simțeai în acel moment?", "Ce s-a întâmplat după?").