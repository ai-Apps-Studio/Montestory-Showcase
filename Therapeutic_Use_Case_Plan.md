# Plan de Implementare: Modulul "Terapie prin Reminiscență"

**Obiectiv:** Adaptarea și extinderea platformei AI Play Studio pentru a crea materiale terapeutice personalizate pentru vârstnici, în special pentru cei cu demență sau Alzheimer.

## Viziune Strategică

Acest pilon transformă platforma dintr-o unealtă educațională/de divertisment într-un **instrument de asistență terapeutică**. Valoarea socială și emoțională a acestui caz de utilizare este imensă și ne deschide o piață complet nouă: terapeuți, îngrijitori, și familii care caută modalități de a se conecta cu cei dragi.

**Produsul Final:** Un pachet digital "Povestea Vieții", care poate include:
-   **Carte de Povești Personalizată:** O scurtă poveste bazată pe amintiri, fotografii vechi și locuri dragi.
-   **Carduri de Conversație:** Imagini vechi transformate în carduri de înaltă calitate, cu întrebări simple pe spate pentru a stimula memoria ("Cine era în această poză?", "Unde a fost făcută această fotografie?").
-   **Video Animat Terapeutic:** O animație scurtă și blândă, generată cu Veo, care combină fotografiile, o narațiune caldă și muzică din perioada relevantă a vieții persoanei. Acesta este produsul de impact maxim.

## Procesul Tehnic și de Business

### Pasul 1: Adaptarea Modulelor Existente

-   **Character Studio:** Va fi adaptat pentru a procesa fotografii vechi, alb-negru sau deteriorate, folosind AI pentru a le restaura și coloriza (opțional). Personajul nu mai este un "erou", ci "protagonistul amintirilor".
-   **Montessori Workshop Creator:** Va fi redenumit în context ca **"Memory Workshop Creator"**. În loc de "learningTheme", input-ul va fi "memoryTheme" (ex: "Anii '70", "Nunta", "Prima mașină").

### Pasul 2: Crearea unui Nou Listing pe Etsy

-   **Nume:** "Cadou Personalizat pentru Bunici - Povestea Vieții Tale în Imagini și Video"
-   **Descriere:** Se va axa pe beneficiile emoționale și terapeutice, menționând stimularea memoriei și crearea de momente prețioase de conectare.
-   **Input Client:** Clientul va fi ghidat să încarce 5-10 fotografii din diferite perioade ale vieții persoanei și să ofere câteva detalii cheie (nume, locuri, evenimente importante).

### Pasul 3: Dezvoltarea Funcționalităților Specifice (în SaaS)

-   **Integrare Muzică:** Modulul "Video Storyteller" va fi extins pentru a permite adăugarea de muzică de fundal, eventual cu sugestii AI bazate pe decada aleasă (ex: muzică din anii '60).
-   **Generator de Întrebări:** O funcție AI care, pe baza unei fotografii, generează întrebări deschise pentru a facilita discuțiile (ex: "Ce simțeai în acel moment?", "Ce s-a întâmplat după?").

