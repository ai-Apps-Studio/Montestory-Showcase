# Plan de Dezvoltare: Integrarea Gemini 2.5 Flash Image în Montessori Studio & Sparkles

Acest document actualizează planurile de dezvoltare pentru proiect, propunând, adaptând și dezvoltând proiectul pentru a integra noile capabilități de generare și editare a imaginilor din Gemini 2.5 Flash.

## Viziune și Propuneri Strategice

Noul model multimodal deschide uși către funcționalități creative care pot diferenția semnificativ **Montessori Studio**. Iată câteva direcții strategice:

1.  **Consistența Personajelor în `StoryBookModule`**: Una dintre cele mai mari provocări în generarea de cărți de povești este menținerea aspectului unui personaj de la o pagină la alta. Acum putem rezolva acest lucru.
    *   **Propunere:** Permitem utilizatorilor să încarce o imagine de referință pentru personajul principal. Vom folosi această imagine, împreună cu prompt-ul text, pentru a genera ilustrații consistente pe parcursul întregii povești.

2.  **Editare Inteligentă a Imaginilor ("Remix Studio")**: Inspirat de aplicația demonstrativă `Pixshop`, putem oferi utilizatorilor un control creativ fără precedent.
    *   **Propunere:** După generarea unui material (o pagină de colorat, o ilustrație de poveste), utilizatorul ar putea folosi un prompt text pentru a edita imaginea. De exemplu: "adaugă o pălărie de pirat personajului" sau "schimbă culoarea dragonului în verde". Aceasta ar folosi capabilitățile de *inpainting* și transformare ale modelului. Această funcționalitate va fi disponibilă în **Montessori Studio**.

3.  **Modul Nou - "Studioul Foto" (inspirat de `GemBooth`)**: Putem crea un modul complet nou, extrem de atractiv pentru personalizare.
    *   **Propunere:** Utilizatorii încarcă o fotografie (de exemplu, a copilului lor), iar aplicația îi plasează în diverse scene tematice: un astronaut pe Lună, un cavaler într-un castel, o zână într-o pădure fermecată. Acest lucru valorifică direct menținerea consistenței subiectului și compoziția de imagini.

## Pași Următori și Recomandări

1.  **Securitate:** Deși exemplul de mai sus funcționează pe client-side pentru prototipare rapidă, este esențial ca în producție apelurile către API-ul Gemini să fie mutate într-o funcție backend (ex. Firebase Callable Function). Acest lucru protejează cheia API.
2.  **Implementare Graduală:** Recomand implementarea și testarea funcționalității de consistență a personajelor în `StoryBookModule` ca un prim pas (Proof of Concept).
3.  **Planificare:** Celelalte idei (Remix Studio, GemBooth) pot fi adăugate în roadmap-ul de dezvoltare pentru sprinturile viitoare, deoarece necesită componente UI noi și o logică mai complexă.