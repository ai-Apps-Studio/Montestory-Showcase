# Pachetul Partajat (@/shared)

Acest pachet este inima arhitecturii monorepo V40. El conține toată logica, componentele, tipurile și stilurile care sunt partajate între diferitele aplicații din ecosistemul Sparky (`studio`, `sparkles-pwa`, `sparkles-mobile`).

Scopul său principal este de a centraliza codul reutilizabil, de a asigura consistența vizuală și funcțională și de a reduce duplicarea codului.

## Structura Directorului

Pachetul este organizat în următoarele subdirectoare, fiecare cu un rol specific:

### `📁 components/`
Conține componente React reutilizabile în întregul ecosistem.
- **`ui/`**: Componente de bază pentru interfața utilizatorului, cum ar fi `Spinners.tsx`, `Modal.tsx`, etc.

### `📁 features/`
Conține logică de business reutilizabilă, specifică anumitor funcționalități.
- **`useFeatureFlag.ts`**: Un hook pentru a verifica starea unui feature flag (activat/dezactivat) dintr-o configurație centralizată în Firestore.

### `📁 hooks/`
Conține hook-uri React custom, esențiale pentru funcționalitatea aplicațiilor.
- **`useAuth.tsx`**: Furnizează un context și un hook (`useAuth`) pentru a gestiona starea de autentificare a utilizatorului și pentru a accesa profilul său din Firestore în timp real.

### `📁 services/`
Servicii partajate și configurații de clienți pentru API-uri externe.
- **`firebase.ts`**: Punctul unic de adevăr pentru configurarea și inițializarea Firebase. Include logica pentru a comuta automat între serviciile de producție și emulatorii locali.

### `📁 styles/`
Fișiere de stil globale.
- **`main.css`**: Fișierul CSS principal care include directivele Tailwind CSS și clasele personalizate pentru formulare (`.form-input`, `.form-label`), asigurând un aspect consistent.

### `📁 types/`
Conține toate interfețele și tipurile TypeScript partajate, cum ar fi `UserProfile`, `Project`, `Workshop`, etc. Acest lucru garantează consistența modelelor de date între frontend și backend.

## Cum se Utilizează

Elementele din acest pachet trebuie importate folosind alias-ul de cale `@/shared`, configurat în `vite.config.ts`.

```typescript
import { FullPageSpinner } from '@/shared/components/ui/Spinners';
import { useAuth } from '@/shared/hooks/useAuth';
import { db } from '@/shared/services/firebase';
import type { UserProfile } from '@/shared/types';
```