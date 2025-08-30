# Plan de Implementare: Modulul "Video Storyteller"

**Obiectiv:** Integrarea capabilităților Gemini Veo pentru a transforma atelierele Montessori generate în scurte videoclipuri animate, creând un produs final premium.

## Viziune Strategică

Acest modul este vârful de lance al ofertei noastre. El transformă un set de materiale didactice statice (PDF-uri) într-o **experiență de învățare multi-senzorială și captivantă**. Este diferențiatorul cheie față de orice altă unealtă de pe piață și justifică un preț premium, atât pentru serviciile noastre pe Etsy, cât și pentru abonamentul SaaS.

**Cazuri de utilizare:**
-   **Storytelling:** Poveștile sociale devin mult mai captivante pentru copii.
-   **Educație:** Conceptele complexe pot fi explicate vizual și auditiv, crescând retenția.
-   **Training (Leadership/Corporate):** Scenariile de training pot fi transformate în micro-lecții video animate, ușor de digerat.

## Procesul Tehnic (conform "Cookbook")

### Pasul 1: Analiza și Deconstrucția

-   **Input-uri:** Un proiect finalizat de tip `montessoriWorkshopCreator`, care conține un `storyboard` cu text și URL-uri către imaginile finale ale fiecărei scene.
-   **Proces (Backend):**
    1.  **Generare Script Video:** Un model AI (Gemini) analizează storyboard-ul și generează un script detaliat pentru Veo. Acest script descrie fiecare scenă, mișcarea camerei (ex: "pan slowly from left to right"), tranzițiile dintre scene și ritmul general.
    2.  **Generare Narațiune:** API-ul Text-to-Speech generează un singur fișier audio cu narațiunea completă a poveștii.
    3.  **Generare Video:** Scriptul, imaginile de referință și fișierul audio sunt trimise către Gemini Veo.
    4.  **Finalizare:** Videoclipul MP4 rezultat este salvat în Cloud Storage.

### Pasul 2: "Traducerea" într-o Funcție de Backend

-   **Funcție Cloud HTTPS Callable:** `generateAnimatedVideo(projectId)`
-   **Logic:**
    1.  Verifică autentificarea și planul utilizatorului ('creator' sau un plan superior).
    2.  Citește documentul `Project` din Firestore.
    3.  Execută pașii de la "Proces (Backend)" de mai sus.
    4.  Actualizează documentul `Project` cu un nou câmp: `animatedVideoUrl`.

### Pasul 3: Integrarea în Interfață

-   **Componentă:** Un nou buton, **[🎬 Generează Video Animat]**, va fi adăugat în `WorkshopEditorView`.
-   **Logic:** Butonul devine activ după ce toate scenele au fost generate. La click, apelează funcția `generateAnimatedVideo`. Interfața va afișa un player video odată ce `animatedVideoUrl` este disponibil în documentul proiectului.

