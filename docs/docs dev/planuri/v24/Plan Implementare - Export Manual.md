# Plan de Implementare: Modulul de Export Manual pentru Etsy

Acest document detaliază pașii tehnici pentru implementarea **Fazei 2** din Planul Strategic V24.

**Obiectiv:** Crearea unei interfețe care centralizează și pregătește toate elementele unui produs digital pentru a fi listat manual pe Etsy.

---

### Partea 1: Frontend - Componenta `ExportModal.tsx`

Vom crea o componentă React pentru fereastra modală de export.

**Pasul 1.1: Crearea componentei `ExportModal.tsx`**

*   **Locație:** `src/components/modals/ExportModal.tsx`
*   **Funcționalitate:**
    1.  **Props:** Va primi datele proiectului (titlu, descriere, etc.) și un `onClose` handler.
    2.  **UI - Secțiunea Text:**
        *   Un input `readonly` pentru titlu, cu un buton "Copiază" alături.
        *   Un `textarea` `readonly` pentru descriere, cu un buton "Copiază" alături.
    3.  **UI - Secțiunea Fișiere:**
        *   Un buton **"Descarcă Produsul Final (.pdf)"**. La click, va declanșa descărcarea fișierului principal al proiectului.
        *   O zonă de "drag-and-drop" sau un input de tip `file` pentru a încărca imagini de prezentare (mockups).
        *   O listă a imaginilor încărcate.
        *   Un buton **"Descarcă Imaginile (.zip)"**. Acesta va fi activat doar dacă există imagini încărcate.

**Pasul 1.2: Integrarea în `WorkshopEditor.tsx`**

*   **Acțiune:** În editorul principal, vom adăuga un state pentru a controla vizibilitatea modalului și un buton pentru a-l deschide.

```typescriptreact
// În src/components/WorkshopEditor.tsx

import { useState } from 'react';
import { ExportModal } from './modals/ExportModal'; // Importăm noua componentă

// ... în interiorul componentei WorkshopEditor
const [isExportModalOpen, setIsExportModalOpen] = useState(false);

// ... în JSX-ul returnat, lângă butoanele existente
<button 
  onClick={() => setIsExportModalOpen(true)}
  className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
>
  📤 Exportă pentru Etsy
</button>

{isExportModalOpen && (
  <ExportModal
    project={currentProject}
    onClose={() => setIsExportModalOpen(false)}
  />
)}
```

---

### Partea 2: Backend - Funcția de Arhivare (Opțional, dar recomandat)

Pentru a oferi o experiență mai bună, putem crea o funcție de backend care să arhiveze imaginile la cerere.

**Pasul 2.1: Funcția `packageImagesForExport`**

*   **Tip:** Funcție Firebase Callable.
*   **Input:** O listă de URL-uri către imaginile de prezentare stocate în Firebase Storage.
*   **Logica:**
    1.  Descarcă fiecare imagine din Storage într-un folder temporar al funcției.
    2.  Folosește o librărie precum `archiver` pentru a crea un fișier `.zip` cu toate imaginile.
    3.  Salvează fișierul `.zip` înapoi în Storage, într-o locație temporară.
    4.  Returnează clientului un URL de descărcare semnat (signed URL) pentru fișierul `.zip`, valabil pentru câteva minute.
*   **Frontend:** Butonul "Descarcă Imaginile (.zip)" va apela această funcție și va iniția descărcarea la URL-ul primit.

Acest plan simplifică dramatic procesul de listare, permițându-vă să vă concentrați pe creație, nu pe logistică.