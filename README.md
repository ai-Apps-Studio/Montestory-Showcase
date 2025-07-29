# Sparky Studio

**Sparky Studio** este o platformă avansată, asistată de AI, concepută pentru a împuternici creatorii de conținut educațional.

**Viziunea pe Termen Lung:** O platformă complet automatizată unde creatorii își pot conecta conturile (Etsy, TPT), genera produse unice cu AI, publica automat pe piețe externe și gestiona întregul ciclu de viață al produselor lor digitale.

---

## Faza Strategică Curentă: Monetizare Manuală și Validare (Plan V26)

**Obiectiv:** Lansarea rapidă a unei versiuni funcționale și intuitive a studioului pentru a valida conceptul și a genera primele venituri. În această fază, ne concentrăm pe un flux de lucru manual, robust și eficient, amânând integrările API complexe pentru faza următoare.

---

### Progres Realizat

Am stabilit o fundație tehnică solidă și am implementat funcționalități cheie:

*   **Arhitectură Backend Robustă:** Am configurat și separat funcțiile în două codebase-uri (`default` și `sparky-tuner`) pentru o mai bună organizare și scalabilitate.
*   **Sistem de Design Inițial:** Am creat un set de componente de UI reutilizabile (`Button`, `Card`, `Input`, `AlertDialog`, `ConfirmDialog`) în `src/components/ui` pentru a asigura un aspect consistent.
*   **Management Utilizatori (Admin):** Am implementat funcții securizate pentru acordarea (`grantAdminRole`) și revocarea (`revokeAdminRole`) privilegiilor de administrator.
*   **Interfață Îmbunătățită:** Am înlocuit alertele native ale browser-ului cu dialoguri de confirmare personalizate (`ConfirmDialog`), îmbunătățind experiența utilizatorului pentru acțiuni critice precum arhivarea proiectelor.
*   **Proces de Build Fiabil:** Am optimizat scripturile de build pentru a preveni conflictele la deployment prin curățarea artefactelor vechi.

---

### Plan de Acțiune: Următorii Pași

Următorii pași se concentrează pe finalizarea funcționalităților esențiale pentru fluxul de lucru manual și pe crearea unui portofoliu public pentru a demonstra capacitățile platformei.

#### 1. Finalizarea Interfeței de Administrare

*   **Acțiune:** Integrarea componentei `ConfirmDialog` în `TunerAdminView` pentru a oferi o confirmare sigură la revocarea privilegiilor de admin.

#### 2. Implementarea Gestionării Proiectelor Arhivate

*   **Acțiune 1:** Crearea unei noi componente, `ArchivedProjectsView`, care va afișa o listă a proiectelor arhivate dintr-un workspace.
*   **Acțiune 2:** Crearea unei funcții de backend, `restoreProject`, care modifică statusul unui proiect din `isArchived: true` în `isArchived: false`.
*   **Acțiune 3:** Implementarea logicii de restaurare în `ArchivedProjectsView`, permițând utilizatorilor să readucă proiectele în lista principală.

#### 3. Construirea Portofoliului Public (Showcase)

*   **Acțiune 1:** Actualizarea regulilor de securitate Firestore pentru a permite citirea publică a documentelor din colecția `projects` care au atributul `isFeatured: true`.
*   **Acțiune 2:** Crearea unei noi componente, `ShowcaseView`, care va prelua și afișa aceste proiecte "featured" într-un format de galerie atractivă.
*   **Acțiune 3:** Integrarea `ShowcaseView` în pagina de landing a aplicației pentru a servi ca portofoliu și dovadă a calității conținutului generat.

#### 4. Rafinarea Generării AI

*   **Acțiune:** Îmbunătățirea prompt-ului pentru funcția `generateProjectFromPrompt` pentru a sugera și câteva componente relevante, pe lângă celelalte detalii ale proiectului.


Refine the AI prompt in `generateProjectFromPrompt` to also suggest a few components.
continua dezvoltarea si implementarea planurilor in mai multi pasi mici si cu mai multe prompturi si cu cate un singur fisier de modificat per prompt si cu blocuri de cod mici. refactorizeaza unde consideri necesar. dami comenzile pentru git commit la fiecare modificare
Acum, integrează `ConfirmDialog` în `TunerAdminView` pentru acțiunea de revocare a rolului de admin.
Creează o nouă componentă `ArchivedProjectsView` pentru a afișa și restaura proiectele arhivate