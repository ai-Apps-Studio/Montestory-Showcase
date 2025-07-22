# Plan de Implementare: Modulul de Publicare pe Etsy/TPT

Acest document detaliază pașii tehnici pentru implementarea **Fazei 2** din Planul Strategic V21.

**Obiectiv:** Crearea unui flux complet, de la interfața utilizatorului la backend, pentru publicarea automată a produselor pe platforme externe.

---

### Partea 1: Backend - Crearea Funcției `publishProduct`

Vom crea o nouă funcție Firebase în codebase-ul `sparky-tuner`, care este dedicat funcționalităților avansate.

**Pasul 1: Crearea fișierului pentru funcție**

Creați un fișier nou: `sparky-tuner/src/publish.ts`.

**Pasul 2: Scrierea codului pentru funcție**

Adăugați următorul cod în `sparky-tuner/src/publish.ts`. Acesta este un schelet care include validarea datelor, verificarea permisiunilor și locuri dedicate (`// TODO`) pentru logica specifică API-urilor.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// TODO: Importă SDK-urile pentru Etsy și TPT după ce sunt instalate
// import { EtsyClient } from 'etsy-ts';

/**
 * Publică un proiect pe platforme externe precum Etsy sau TPT.
 *
 * @param data - Obiectul conținând detaliile produsului.
 * @param {string} data.projectId - ID-ul proiectului din Firestore.
 * @param {string[]} data.platforms - Array cu platformele selectate (ex: ['etsy', 'tpt']).
 * @param {string} data.title - Titlul produsului.
 * @param {string} data.description - Descrierea produsului.
 * @param {number} data.price - Prețul produsului.
 * @param {string[]} data.imageUrls - URL-urile imaginilor de produs.
 * @param context - Contextul de autentificare al funcției.
 */
export const publishProduct = functions.https.onCall(async (data, context) => {
  // 1. Verificarea autentificării și a permisiunilor (doar adminul poate publica)
  if (!context.auth || context.auth.uid !== process.env.ADMIN_USER_ID) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Doar administratorul poate publica produse.'
    );
  }

  const { projectId, platforms, title, description, price, imageUrls } = data;
  const results: { [key: string]: { success: boolean; listingId?: string; error?: string } } = {};

  // Validare de bază
  if (!projectId || !platforms || !title || !description || price == null || !imageUrls) {
      throw new functions.https.HttpsError('invalid-argument', 'Lipsesc date esențiale pentru publicare.');
  }

  if (platforms.includes('etsy')) {
    try {
      // TODO: Implementează logica pentru API-ul Etsy
      // const etsyApiKey = functions.config().etsy.apikey;
      // const etsyClient = new EtsyClient({ apiKey: etsyApiKey, ... });
      // const listing = await etsyClient.createListing({ title, description, price, images: imageUrls });
      // await admin.firestore().collection('projects').doc(projectId).update({ 'etsyListingId': listing.id });
      
      console.log(`Simulare publicare pe Etsy pentru proiectul ${projectId}`);
      results.etsy = { success: true, listingId: `etsy_placeholder_${Date.now()}` }; // Placeholder

    } catch (error: any) {
      console.error("Eroare la publicarea pe Etsy:", error);
      results.etsy = { success: false, error: error.message };
    }
  }

  if (platforms.includes('tpt')) {
    // TODO: Implementează logica pentru API-ul TPT
    console.log(`Simulare publicare pe TPT pentru proiectul ${projectId}`);
    results.tpt = { success: false, error: 'TPT API not implemented yet.' };
  }

  return { status: 'completat', results };
});
```

**Pasul 3: Exportarea noii funcții**

În fișierul `sparky-tuner/src/index.ts`, asigurați-vă că exportați noua funcție:

```typescript
// În sparky-tuner/src/index.ts
export * from './publish';
// ... restul funcțiilor exportate
```

**Pasul 4: Configurarea cheilor API și a ID-ului de Admin**

Cheile API nu trebuie stocate în cod. Le vom seta ca variabile de mediu securizate folosind terminalul:

```bash
# Setează ID-ul de utilizator al adminului (îl găsiți în Firebase Authentication)
firebase functions:config:set sparky.admin_user_id="ID-UL_DVS_DE_ADMIN"

# Exemplu pentru cheia API Etsy (numele pot varia)
firebase functions:config:set etsy.apikey="CHEIA_DVS_SECRETA_DE_LA_ETSY"

# După setare, publicați configurația
firebase deploy --only functions
```

---

### Partea 2: Frontend - Crearea Interfeței de Publicare

Vom crea o componentă React pentru fereastra modală de publicare.

**Pasul 1: Crearea componentei `PublishModal.tsx`**

Creați un fișier nou: `src/components/modals/PublishModal.tsx`. Acesta va conține formularul de publicare. (Codul complet pentru această componentă poate fi generat la cerere).

**Pasul 2: Integrarea în `WorkshopEditor.tsx`**

În editorul principal, vom adăuga un state pentru a controla vizibilitatea modalului și un buton pentru a-l deschide.

```typescriptreact
// În src/components/WorkshopEditor.tsx

import { useState } from 'react';
import { PublishModal } from './modals/PublishModal'; // Importăm noua componentă

// ... în interiorul componentei WorkshopEditor
const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

// ... în JSX-ul returnat, lângă butoanele existente
<button 
  onClick={() => setIsPublishModalOpen(true)}
  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
>
  🚀 Publică
</button>

{isPublishModalOpen && (
  <PublishModal
    projectId={currentProject.id}
    initialData={{ title: currentProject.title, description: currentProject.description }}
    onClose={() => setIsPublishModalOpen(false)}
  />
)}
```

Acest plan detaliat oferă o cale clară pentru a construi funcționalitatea de monetizare, separând logica de backend de cea de frontend și asigurând o implementare sigură și scalabilă.